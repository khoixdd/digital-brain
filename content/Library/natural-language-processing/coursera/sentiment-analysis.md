---
title: Coursera 3.2 — Sentiment Analysis
note_id: natural-language-processing-coursera-sentiment-analysis
lang: en
type: article
order: 32
sources:
  - slides 03-02-What Is Sentiment (local teaching source) (L1, slides 1–16)
  - slides 03-02-baseline SA (local teaching source) (L2, slides 1–18)
  - slides 03-02-Sentiment Lexicons (local teaching source) (L3, slides 1–12)
  - slides 03-02-Learning SALexicons (local teaching source) (L4, slides 1–22)
  - slides 03-02-Other Sentiment Tasks (local teaching source) (L5, slides 1–13)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - natural-language-processing
  - coursera
  - sentiment-analysis
  - naive-bayes
  - lexicons
  - lecture
publish: true
subject: natural-language-processing
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** Five Coursera NLP sub-lessons by Dan Jurafsky on Sentiment Analysis (`L1`: *What is Sentiment Analysis?*, `L2`: *A Baseline Algorithm*, `L3`: *Sentiment Lexicons*, `L4`: *Learning Sentiment Lexicons*, `L5`: *Other Sentiment Tasks*) together with their accompanying lecture transcripts (note: L3 has no transcript text, so L3 relies on the slide deck). Inline citations such as **(L2 S7)** refer to Lesson 2, Slide 7 (1-based PDF page index).
> **Original vs. supplementary.** Normal paragraphs restate the lecture content with inline slide citations. Blocks titled **Supplementary** contain derivations, worked numerical examples, and executable Python code added for study; they are not part of the original slides.
> **Review status.** Generated from the course materials and not yet reviewed by the note owner.

## Overview

Sentiment analysis extends text classification from topical categorization to detecting **attitudes**, opinions, and polarity in text **(L1 S2, S13)**. Across the five sub-lessons in Week 3.2, Dan Jurafsky frames what sentiment analysis is within affective computing **(L1)**, builds a baseline supervised polarity classifier using tokenization, negation tagging, and Binarized (Boolean) Multinomial Naïve Bayes **(L2)**, surveys existing hand-built polarity lexicons and empirical word-polarity distributions **(L3)**, presents semi-supervised algorithms for inducing domain-specific sentiment lexicons (Hatzivassiloglou & McKeown 1997, Turney 2002 PMI, and WordNet propagation) **(L4)**, and broadens the scope to aspect-based sentiment summarization, class imbalance, ordinal rating scales, and other affective states such as friendliness **(L5)**.

**Learning objectives.** After studying these five sub-lessons, you should be able to:

- Define sentiment analysis in terms of Scherer's typology of affective states and its four components (holder, target, attitude type/polarity, text) **(L1 S11–S13)**.
- Implement the baseline sentiment classification pipeline: sentiment-aware tokenization, `NOT_` negation-scope prefixing, and Binarized (Boolean) Multinomial Naïve Bayes with Laplace smoothing **(L2 S4–S13)**.
- Compare standard polarity lexicons (General Inquirer, LIWC, MPQA, Bing Liu Opinion Lexicon, SentiWordNet) and interpret scaled likelihood $P(w \mid c) / P(w)$ across star ratings **(L3 S2–S11)**.
- Derive and apply semi-supervised lexicon induction algorithms: Hatzivassiloglou & McKeown's conjunction-graph clustering, Turney's POS-pattern + PMI polarity scoring, and WordNet synonym/antonym expansion **(L4 S3–S20)**.
- Design aspect-based sentiment summarizers (Blair-Goldensohn et al. pipeline) and handle imbalanced classes, multi-star ordinal scales, and related affective-state tasks **(L5 S2–S12)**.

## 1. What Is Sentiment Analysis? (L1)

### 1.1 Applications and Terminology

At its simplest, sentiment analysis decides whether a piece of text—such as a movie review containing *"unbelievably disappointing"*, *"richly applied satire"*, *"greatest screwball comedy ever filmed"*, or *"It was pathetic. The worst part about it was the boxing scenes."*—expresses positive or negative opinion **(L1 S2)**. Beyond movie reviews, real-world applications include:

- **Product aspect summarization:** Google Product Search and Bing Shopping aggregate customer reviews per product attribute (e.g., *ease of use*, *value*, *setup*, *customer service*, *print speed*, *connectivity*) and show positive/negative ratios alongside representative quotes **(L1 S3–S4)**.
- **Public opinion and consumer confidence:** O'Connor et al. (2010) showed that daily Twitter sentiment correlates strongly ($r = 0.804$, window = 15 days) with the Gallup Poll of Consumer Confidence across 2008–2010 economic events **(L1 S5)**.
- **Financial market prediction:** Bollen, Mao, and Zeng (2011) extracted multi-dimensional mood time series (*OpinionFinder*, *CALM*, *ALERT*, *SURE*, *VITAL*, *KIND*, *HAPPY*) from Twitter and showed that the **CALM** z-score predicts movements in the Dow Jones Industrial Average (DJIA) 3 days later—a signal adopted by at least one hedge fund **(L1 S6–S7)**.
- **Brand sentiment monitoring:** Tools such as the Stanford Twitter Sentiment App (Go, Bhayani, & Huang 2009, using distant supervision) classify tweets mentioning a target query (e.g., `"united airlines"`) as positive, negative, or neutral and summarize the distribution **(L1 S8)**.

In the literature, sentiment analysis is also called **opinion extraction**, **opinion mining**, **sentiment mining**, or **subjectivity analysis** **(L1 S9)**. Across domains, it answers whether reviews are positive or negative, what consumers think of products (such as a new iPhone), whether public confidence or despair is shifting, how voters view political candidates or issues, and how sentiment predicts elections or market trends **(L1 S10)**.

### 1.2 Scherer's Typology and Problem Formulation

Psychologist Klaus Scherer distinguishes five categories of **affective states** **(L1 S11)**:

| Affective state | Definition | Examples |
| :--- | :--- | :--- |
| **Emotion** | Brief, organically synchronized evaluation of a major event | *angry, sad, joyful, fearful, ashamed, proud, elated* |
| **Mood** | Diffuse, non-caused, low-intensity, long-duration change in subjective feeling | *cheerful, gloomy, irritable, listless, depressed, buoyant* |
| **Interpersonal stances** | Affective stance toward another person in a specific interaction | *friendly, flirtatious, distant, cold, warm, supportive, contemptuous* |
| **Attitudes** | Enduring, affectively colored beliefs or dispositions toward objects or persons | *liking, loving, hating, valuing, desiring* |
| **Personality traits** | Stable personality dispositions and typical behavior tendencies | *nervous, anxious, reckless, morose, hostile, jealous* |

Sentiment analysis is specifically the detection of **attitudes** **(L1 S13)**. A complete sentiment analysis specification identifies four elements **(L1 S13)**:

1. **Holder (source)** of the attitude.
2. **Target (aspect)** of the attitude.
3. **Type of attitude**, either from fine-grained categories (*like, love, hate, value, desire*) or, more commonly, simple weighted **polarity** (*positive, negative, neutral*, plus strength).
4. **Text** containing the attitude (a sentence or an entire document).

Tasks form a hierarchy of complexity: the simplest task asks whether a text's attitude is positive or negative; intermediate tasks rank attitude on a numeric/ordinal scale (e.g., 1 to 5); advanced tasks detect the target, holder, and complex attitude types **(L1 S14–S15)**.

## 2. A Baseline Algorithm for Sentiment Classification (L2)

### 2.1 Task, Dataset, and Pipeline Overview

Following Pang, Lee, and Vaithyanathan (2002) and Pang and Lee (2004), the baseline task is **binary polarity detection** on IMDb movie reviews (Polarity Data 2.0) **(L2 S2)**. Even short excerpts illustrate how cues can be subtle or mixed—for instance, a positive review ending with *"cool."* after describing *Star Wars* visuals versus a negative review of *Snake Eyes* praising Brian De Palma and Nicolas Cage (*"gives a bravura performance"*) before concluding *"this film is hardly worth his talents."* **(L2 S3)**.

The baseline algorithm consists of three stages **(L2 S4)**:

1. **Tokenization**
2. **Feature Extraction**
3. **Classification** using a supervised learner such as Naïve Bayes, Maximum Entropy (MaxEnt / logistic regression), or Support Vector Machines (SVM).

### 2.2 Sentiment-Aware Tokenization

Sentiment text (web reviews, social media) introduces tokenization challenges beyond standard prose **(L2 S5)**:

- Stripping or handling HTML/XML markup and Twitter markup (`@usernames`, `#hashtags`).
- Preserving capitalization selectively—especially **ALL CAPS** words used for shouting/emphasis.
- Normalizing phone numbers and dates.
- Recognizing **emoticons** as sentiment-bearing tokens rather than splitting their punctuation. Slide **(L2 S5)** shows the regular expression pattern from Christopher Potts' sentiment tokenizer (with optional hat/brow, eyes, optional nose, mouth in standard or reverse orientation), and points to both Christopher Potts' sentiment tokenizer and Brendan O'Connor's Twitter tokenizer.

```text
[<>]?                     # optional hat/brow
[:;=8]                    # eyes
[\-o\*\']?                # optional nose
[\)\]\(\[dDpP/\:\}\{@\|\\] # mouth
|                         # reverse orientation
[\)\]\(\[dDpP/\:\}\{@\|\\] # mouth
[\-o\*\']?                # optional nose
[:;=8]                    # eyes
[<>]?                     # optional hat/brow
```

### 2.3 Feature Extraction: All Words and Negation Tagging

Two central feature-design questions arise **(L2 S6)**:

1. **Which words to include?** Restricting features to adjectives alone underperforms using **all words** on the IMDb movie-review dataset, because nouns, verbs, and other parts of speech carry strong sentiment cues **(L2 S6)**.
2. **How to handle negation?** *"I didn't like this movie!"* has opposite polarity to *"I really like this movie!"*, yet shares the positive word *like* **(L2 S6)**. Following Das and Chen (2001) and Pang, Lee, and Vaithyanathan (2002), a simple and widely used heuristic prepends `NOT_` to every word occurring between a negation word and the following punctuation mark **(L2 S7)**:

$$\text{didn't like this movie , but I} \;\longrightarrow\; \text{didn't NOT\_like NOT\_this NOT\_movie but I}$$

This effectively doubles the vocabulary (pairing $w$ with $\text{NOT\_}w$), allowing the classifier to learn negative polarity weights for negated positive tokens such as `NOT_like` **(L2 S7)**.

### 2.4 Binarized (Boolean Feature) Multinomial Naïve Bayes

Standard Multinomial Naïve Bayes (MNB) with Laplace (add-1) smoothing chooses the class $c_{\text{NB}}$ maximizing the prior times the product of word likelihoods across all token positions in a document **(L2 S8)**:

$$c_{\text{NB}} = \underset{c_j \in C}{\operatorname{argmax}} \; P(c_j) \prod_{i \in \text{positions}} P(w_i \mid c_j), \qquad \hat{P}(w \mid c) = \frac{\operatorname{count}(w, c) + 1}{\operatorname{count}(c) + |V|}$$

For sentiment analysis, however, **whether a word occurs** in a document matters more than **how many times** it repeats: seeing *fantastic* once strongly signals positive sentiment, whereas seeing it five times adds little extra evidence **(L2 S9)**. **Binarized (Boolean feature) Multinomial Naïve Bayes** clips word counts in every document at 1 **(L2 S9)**.

**Learning and inference procedure (L2 S10–S11):**

- **Training:** Extract `Vocabulary` from the training corpus. Compute class priors $P(c_j) \leftarrow |\text{docs}_j| / |\text{total \# documents}|$. For each class $c_j$, **remove duplicate word types within each individual document** (retaining only a single instance of each word $w$ per document $\text{doc}_j$), concatenate the deduplicated documents into $\text{Text}_j$, and compute smoothed likelihoods with smoothing parameter $\alpha$ (where $n = \sum_{w \in V} n_k$ is the total token count in $\text{Text}_j$) **(L2 S10)**:

$$P(w_k \mid c_j) \leftarrow \frac{n_k + \alpha}{n + \alpha |V|}$$

- **Testing:** Remove all duplicate word types from the test document $d$, then apply the same Multinomial NB decision rule over the deduplicated token positions **(L2 S11)**:

$$c_{\text{NB}} = \underset{c_j \in C}{\operatorname{argmax}} \; P(c_j) \prod_{i \in \text{positions}} P(w_i \mid c_j)$$

Slide **(L2 S12)** contrasts Normal vs. Boolean Multinomial NB on a concrete toy corpus:

| Mode | Doc | Words | Class |
| :--- | :---: | :--- | :---: |
| Normal (Train) | 1 | `Chinese Beijing Chinese` | `c` |
| Normal (Train) | 2 | `Chinese Chinese Shanghai` | `c` |
| Normal (Train) | 3 | `Chinese Macao` | `c` |
| Normal (Train) | 4 | `Tokyo Japan Chinese` | `j` |
| Normal (Test) | 5 | `Chinese Chinese Chinese Tokyo Japan` | `?` |
| Boolean (Train) | 1 | `Chinese Beijing` | `c` |
| Boolean (Train) | 2 | `Chinese Shanghai` | `c` |
| Boolean (Train) | 3 | `Chinese Macao` | `c` |
| Boolean (Train) | 4 | `Tokyo Japan Chinese` | `j` |
| Boolean (Test) | 5 | `Chinese Tokyo Japan` | `?` |

Crucially, Jurafsky notes **(L2 S13)**:

- Binarized MNB consistently outperforms full word counts in sentiment classification (Pang et al. 2002; Metsis et al. 2006; Schneider 2004; Rennie et al. 2003).
- Binarized (Boolean) Multinomial NB is **not** the same model as **Multivariate Bernoulli Naïve Bayes (MBNB)**: MBNB models absence of every vocabulary word explicitly and performs poorly on sentiment and many text tasks **(L2 S13)**.
- An intermediate alternative is sublinear term-frequency scaling such as $\log(\operatorname{freq}(w))$ **(L2 S13)**.

> [!example] Supplementary — Worked comparison of Normal vs. Boolean MNB on Slide L2 S12
> Using Laplace smoothing ($\alpha = 1$) over the vocabulary $V = \{\text{Chinese}, \text{Beijing}, \text{Shanghai}, \text{Macao}, \text{Tokyo}, \text{Japan}\}$ ($|V| = 6$), with priors $P(c) = 3/4$ and $P(j) = 1/4$:
>
> 1. **Normal MNB:** Class `c` has 8 total tokens (`Chinese` appears 5 times); class `j` has 3 total tokens (`Chinese`, `Tokyo`, `Japan` once each).
>    - $\hat{P}(\text{Chinese} \mid c) = (5+1)/(8+6) = 6/14 = 3/7$, $\hat{P}(\text{Tokyo} \mid c) = \hat{P}(\text{Japan} \mid c) = 1/14$.
>    - $\hat{P}(\text{Chinese} \mid j) = \hat{P}(\text{Tokyo} \mid j) = \hat{P}(\text{Japan} \mid j) = (1+1)/(3+6) = 2/9$.
>    - On Doc 5 (`Chinese` $\times 3$, `Tokyo`, `Japan`):
>      $$\text{Score}(c) = \frac{3}{4}\left(\frac{3}{7}\right)^3\left(\frac{1}{14}\right)^2 \approx 3.01 \times 10^{-4}, \qquad \text{Score}(j) = \frac{1}{4}\left(\frac{2}{9}\right)^5 \approx 1.35 \times 10^{-4}.$$
>      Normal MNB predicts `c`, driven by the repeated occurrences of `Chinese`.
> 2. **Boolean MNB:** After deduplication within each document, class `c` has 6 tokens (`Chinese` appears 3 times, once per doc); class `j` still has 3 tokens.
>    - $\hat{P}(\text{Chinese} \mid c) = (3+1)/(6+6) = 4/12 = 1/3$, $\hat{P}(\text{Tokyo} \mid c) = \hat{P}(\text{Japan} \mid c) = 1/12$.
>    - Class `j` likelihoods remain $2/9$.
>    - On deduplicated Doc 5 (`Chinese Tokyo Japan`):
>      $$\text{Score}(c) = \frac{3}{4}\left(\frac{1}{3}\right)\left(\frac{1}{12}\right)^2 = \frac{1}{576} \approx 1.74 \times 10^{-3}, \qquad \text{Score}(j) = \frac{1}{4}\left(\frac{2}{9}\right)^3 = \frac{2}{729} \approx 2.74 \times 10^{-3}.$$
>      Boolean MNB flips the prediction to `j`, because `Tokyo` and `Japan` together outweigh a single clipped occurrence of `Chinese`.

### 2.5 Cross-Validation, Discriminative Models, and Failure Modes

To evaluate classifiers reliably, **10-fold cross-validation** partitions the dataset into 10 folds (stratified so each fold has equal positive/negative proportions when balanced), iteratively trains on 9 folds, tests on the held-out fold, and reports the average accuracy across all 10 runs **(L2 S14)**. In practice, discriminative classifiers—**MaxEnt** and **SVM**—often outperform Naïve Bayes on sentiment classification **(L2 S15)**.

Even strong bag-of-words baselines fail on two classic phenomena **(L2 S16–S17)**:

- **Subtlety, sarcasm, and world knowledge:** A perfume review (*"If you are reading this because it is your darling fragrance, please wear it at home exclusively, and tape the windows shut."*) or Dorothy Parker's critique of Katharine Hepburn (*"She runs the gamut of emotions from A to B"*) conveys harsh criticism without obvious negative polarity words **(L2 S16)**.
- **Thwarted expectations and ordering effects:** Reviews that build positive expectations before reversing at the end (*"This film should be brilliant. It sounds like a great plot, the actors are first grade, and the supporting cast is good as well, and Stallone is attempting to deliver a good performance. However, it can't hold up."*; or *"Well as usual Keanu Reeves is nothing special, but surprisingly, the very talented Laurence Fishburne is not so good either, I was surprised."*) contain many more positive words than negative words, tricking unordered bag-of-words models **(L2 S17)**.

## 3. Sentiment Lexicons (L3)

### 3.1 Major Hand-Built and Semi-Automatic Polarity Lexicons

A **sentiment lexicon** maps words (or synsets) to polarity labels or scores. Lesson 3 surveys five widely used resources **(L3 S2–S6)**:

| Lexicon | Reference | Size & Polarity | Additional Dimensions / Notes |
| :--- | :--- | :--- | :--- |
| **The General Inquirer** | Stone et al. (1966) | 1,915 Positiv; 2,291 Negativ | Strong/Weak, Active/Passive, Overstated/Understated, Pleasure, Pain, Virtue, Vice, Cognitive Orientation; free for research **(L3 S2)** |
| **LIWC** (*Linguistic Inquiry and Word Count*) | Pennebaker, Booth, & Francis (2007) | ~2,300 words, $>70$ classes | Affective processes (neg/pos emotion), Cognitive processes (tentative, inhibition), pronouns, negation (*no, never*), quantifiers; commercial license (\$30 or \$90 fee) **(L3 S3)** |
| **MPQA Subjectivity Cues Lexicon** | Wilson, Wiebe, & Hoffmann (2005); Riloff & Wiebe (2003) | 6,885 words (from 8,221 lemmas): 2,718 pos, 4,912 neg | Annotated for intensity (**strong**, **weak**); GNU GPL **(L3 S4)** |
| **Bing Liu Opinion Lexicon** | Hu & Liu (2004) | 6,786 words: 2,006 pos, 4,783 neg | Built for customer review mining and summarization **(L3 S5)** |
| **SentiWordNet 3.0** | Baccianella, Esuli, & Sebastiani (2010) | All WordNet synsets | Automatically annotated per sense with `(Pos, Neg, Obj)` triples; e.g., `[estimable(J,3)]` ("may be computed") has `(0, 0, 1)`, whereas `[estimable(J,1)]` ("deserving of respect") has `(0.75, 0, 0.25)` **(L3 S6)** |

### 3.2 Lexicon Disagreements

Lexicons do not always agree on the polarity of shared words. Christopher Potts (2011) measured pairwise polarity disagreements across the five resources **(L3 S7)**:

| | Opinion Lexicon | General Inquirer | SentiWordNet | LIWC |
| :--- | :---: | :---: | :---: | :---: |
| **MPQA** | 33 / 5,402 (0.6%) | 49 / 2,867 (2%) | 1,127 / 4,214 (27%) | 12 / 363 (3%) |
| **Opinion Lexicon** | — | 32 / 2,411 (1%) | 1,004 / 3,994 (25%) | 9 / 403 (2%) |
| **General Inquirer** | — | — | 520 / 2,306 (23%) | 1 / 204 (0.5%) |
| **SentiWordNet** | — | — | — | 174 / 694 (25%) |

Hand-curated resources (MPQA, Opinion Lexicon, General Inquirer, LIWC) disagree on only $0.5\%$–$3\%$ of overlapping entries, whereas the automatically annotated **SentiWordNet** disagrees with every other lexicon on $23\%$–$27\%$ of shared words **(L3 S7)**.

### 3.3 Word Polarity in Corpora: Scaled Likelihood and Logical Negation

Rather than relying solely on static lexicons, Potts (2011) analyzed how word frequencies vary across 1-to-10-star IMDb reviews **(L3 S8)**. Raw counts of *"bad"* are highest in 1-star reviews ($122,232$) and lower in mid-ratings, yet 10-star reviews also have $51,778$ occurrences simply because some rating categories contain far more tokens overall **(L3 S8)**. To normalize for class size and compare across words of different overall frequencies, Potts computes the **class likelihood** and the **scaled likelihood** **(L3 S8)**:

$$P(w \mid c) = \frac{f(w, c)}{\sum_{w' \in c} f(w', c)}, \qquad \text{Scaled likelihood} = \frac{P(w \mid c)}{P(w)}$$

Plotting scaled likelihood across IMDb ratings (1–10) reveals sharp empirical differences **(L3 S9)**:

- Strongly positive adjectives (**amazing**, **awesome**, **great**) rise monotonically toward 10 stars (with *amazing* and *awesome* spiking steeply at ratings 8–10).
- Strongly negative adjectives (**bad**, **terrible**) decline monotonically from 1 star to 10 stars.
- **POS good** (883,417 tokens) peaks mildly around 6–7 stars (not 10 stars, where stronger words like *amazing* dominate), while **NEG good** (20,447 tokens, i.e., *good* in negative polarity contexts such as *not good*) concentrates heavily in 1–4 stars. **depress(ed/ing)** (18,498 tokens) shows only a mild downward slope across ratings **(L3 S9)**.

Potts (2011) also tested whether **logical negation** words (*not, n't, no, never*) correlate with negative sentiment by regressing negation counts against review ratings **(L3 S10)**. Both on IMDb (4,073,228 tokens, 1–10 stars) and on five-star reviews (846,444 tokens, 1–5 stars), logical negation has higher scaled likelihood in low-rating (negative) reviews and drops below the uniform baseline in high-rating (positive) reviews **(L3 S11)**.

## 4. Learning Sentiment Lexicons (L4)

Static online lexicons miss domain-specific expressions (e.g., *direct deposit* or *virtual monopoly* in banking) and emerging terms **(L4 S19, S21)**. **Semi-supervised lexicon learning** bootstraps a broad, domain-adapted polarity lexicon from a small set of labeled seed words or hand-crafted linguistic patterns **(L4 S2)**.

### 4.1 Hatzivassiloglou & McKeown (1997): Adjective Conjunction Graphs

Hatzivassiloglou and McKeown (1997) exploited a linguistic constraint on coordinated adjectives **(L4 S3)**:

- Adjectives conjoined by **"and"** tend to share the **same polarity**: *fair and legitimate*, *corrupt and brutal* (whereas *\*fair and brutal* or *\*corrupt and legitimate* sound anomalous).
- Adjectives conjoined by **"but"** tend to have **opposite polarity**: *fair but brutal*.

Their four-step algorithm induces a polarity lexicon from corpus conjunctions **(L4 S4–S7)**:

1. **Seed set labeling:** Hand-label a seed set of 1,336 adjectives occurring $>20$ times in a 21-million-word Wall Street Journal (WSJ) corpus—657 positive (*adequate, central, clever, famous, intelligent, remarkable, reputed, sensitive, slender, thriving...*) and 679 negative (*contagious, drunken, ignorant, lanky, listless, primitive, strident, troublesome, unresolved, unsuspecting...*) **(L4 S4)**.
2. **Conjunction expansion:** Extract pairs of adjectives conjoined with the seed set (e.g., querying `"was nice and"` yields *nice and helpful*, *nice and classy*) **(L4 S5)**.
3. **Pairwise polarity similarity graph:** Train a supervised classifier on conjunction counts (`and` vs. `but` between word pairs) to assign a "same-polarity vs. different-polarity" similarity weight to every pair of adjectives, forming a signed/weighted graph (e.g., green same-polarity links among *helpful–nice–fair–classy* and among *brutal–corrupt–irrational*; red dashed opposite-polarity links between *helpful–brutal* and *fair–corrupt*) **(L4 S6)**.
4. **Graph partitioning (clustering):** Partition the graph into two clusters (`+` and `-`), assigning polarity according to which cluster aligns with the positive vs. negative seeds **(L4 S7)**.

```mermaid
flowchart LR
    S["Seed Adjectives (657+, 679-)"] --> E["Extract Conjoined Pairs (and / but)"]
    E --> C["Pairwise Classifier (Polarity Similarity Graph)"]
    C --> P["2-Way Graph Clustering (+ / - Clusters)"]
    P --> L["Induced Adjective Polarity Lexicon"]
```

As shown on **(L4 S8–S9)**, the induced lexicon captures many genuine positive (*bold, decisive, generous, good, honest, mature, patient, peaceful, proud, witty...*) and negative (*ambiguous, cynical, evasive, harmful, hypocritical, inefficient, irrational, selfish, tedious, wasteful...*) adjectives, while inevitably making occasional corpus-induced errors—such as placing *disturbing* and *strange* in the positive list, and *cautious*, *outspoken*, and *pleasant* in the negative list **(L4 S9)**.

### 4.2 Turney (2002): Phrasal Lexicons via Pointwise Mutual Information

While Hatzivassiloglou & McKeown operates on single adjectives, Turney (2002) induces polarity for **two-word phrases** directly from reviews without labeled training reviews **(L4 S10)**:

1. **Extract a phrasal lexicon from each review** using POS-tag patterns.
2. **Learn the semantic orientation (polarity) of each phrase** via web co-occurrence with the anchor words `"excellent"` and `"poor"`.
3. **Rate a review** by the average polarity of its extracted phrases.

**Stage 1 — Two-word phrase extraction patterns (L4 S11):** Using a Penn Treebank POS tagger, extract two-word sequences `(First Word, Second Word)` subject to a third-word context constraint (the third word is checked but not extracted):

| First Word | Second Word | Third Word (not extracted) |
| :--- | :--- | :--- |
| `JJ` | `NN` or `NNS` | anything |
| `RB`, `RBR`, `RBS` | `JJ` | not `NN` nor `NNS` |
| `JJ` | `JJ` | not `NN` or `NNS` |
| `NN` or `NNS` | `JJ` | not `NN` nor `NNS` |
| `RB`, `RBR`, or `RBS` | `VB`, `VBD`, `VBN`, `VBG` | anything |

*(Observation: Notice how the "not `NN` or `NNS`" constraint on the third word in rows 2–4 prevents extracting an adverb+adjective or adjective+adjective pair that merely modifies a following noun, ensuring the phrase itself is the evaluative predicate.)*

**Stage 2 — Pointwise Mutual Information (PMI) and polarity formula (L4 S12–S16):**
Mutual information between two discrete random variables $X$ and $Y$ is **(L4 S13)**:

$$I(X, Y) = \sum_x \sum_y P(x, y) \log_2 \frac{P(x, y)}{P(x) P(y)}$$

**Pointwise Mutual Information (PMI)** evaluates this log-ratio for a specific pair of events $(x, y)$—measuring how much more often two words co-occur than expected under independence **(L4 S13–S14)**:

$$\operatorname{PMI}(\text{word}_1, \text{word}_2) = \log_2 \frac{P(\text{word}_1, \text{word}_2)}{P(\text{word}_1) P(\text{word}_2)}$$

Turney (2002) estimates probabilities from AltaVista search-engine hit counts using the `NEAR` operator **(L4 S15)**:

$$P(\text{word}) \approx \frac{\operatorname{hits}(\text{word})}{N}, \qquad P(\text{word}_1, \text{word}_2) \approx \frac{\operatorname{hits}(\text{word}_1 \text{ NEAR } \text{word}_2)}{N^2}$$

*(Note: Under this slide formulation with $N$ in the single-word denominator and $N^2$ in the joint numerator, the $N^2$ factors cancel directly, yielding:)*

$$\operatorname{PMI}(\text{word}_1, \text{word}_2) = \log_2 \frac{\operatorname{hits}(\text{word}_1 \text{ NEAR } \text{word}_2)}{\operatorname{hits}(\text{word}_1)\,\operatorname{hits}(\text{word}_2)}$$

Defining phrase polarity as the difference between its PMI with `"excellent"` and its PMI with `"poor"`, the $\operatorname{hits}(\text{phrase})$ terms cancel as well **(L4 S16)**:

$$\begin{aligned}
\operatorname{Polarity}(\text{phrase}) &= \operatorname{PMI}(\text{phrase}, \text{"excellent"}) - \operatorname{PMI}(\text{phrase}, \text{"poor"}) \\
&= \log_2 \frac{\operatorname{hits}(\text{phrase NEAR "excellent"})}{\operatorname{hits}(\text{phrase})\,\operatorname{hits}(\text{"excellent"})} - \log_2 \frac{\operatorname{hits}(\text{phrase NEAR "poor"})}{\operatorname{hits}(\text{phrase})\,\operatorname{hits}(\text{"poor"})} \\
&= \log_2 \left( \frac{\operatorname{hits}(\text{phrase NEAR "excellent"})\,\operatorname{hits}(\text{"poor"})}{\operatorname{hits}(\text{phrase NEAR "poor"})\,\operatorname{hits}(\text{"excellent"})} \right)
\end{aligned}$$

**Stage 3 — Review classification and evaluation (L4 S17–S19):**
On bank reviews from Epinions, a thumbs-up review includes phrases like *online service* (`JJ NN`, $+2.8$), *online experience* (`JJ NN`, $+2.3$), *direct deposit* (`JJ NN`, $+1.3$), *local branch* (`JJ NN`, $+0.42$), and *low fees* (`JJ NNS`, $+0.33$) alongside a few negative phrases (*inconveniently located*, $-1.5$), yielding a positive average polarity of **$+0.32$** **(L4 S17)**. A thumbs-down review contains *virtual monopoly* ($-2.0$), *lesser evil* ($-2.3$), *other problems* ($-2.8$), *low funds* ($-6.8$), and *unethical practices* ($-8.5$), yielding a negative average of **$-1.2$** **(L4 S18)**. Across 410 Epinions reviews (240 positive / 59%, 170 negative / 41%), Turney's unsupervised algorithm achieves **74% accuracy** versus the 59% majority-class baseline, while learning domain-specific phrasal polarity **(L4 S19)**.

### 4.3 Using WordNet Synonyms and Antonyms

A third semi-supervised strategy (Kim & Hovy 2004; Hu & Liu 2004) propagates polarity across **WordNet**, an online lexical thesaurus **(L4 S20)**:

1. Initialize small **positive** (e.g., *good*) and **negative** (e.g., *terrible*) seed sets.
2. Expand the **Positive Set** with synonyms of positive words (e.g., *well*) and antonyms of negative words.
3. Expand the **Negative Set** with synonyms of negative words (e.g., *awful*) and antonyms of positive words (e.g., *evil*).
4. Iterate along synonym/antonym chains and apply filtering to remove sense-ambiguity noise **(L4 S20)**.

Across all three methods, the unifying principle is identical: start from a small seed set (*good*, *poor*) and propagate polarity via conjunctions (`and`/`but`), corpus/web co-occurrence (PMI), or thesaurus relations (synonyms/antonyms) **(L4 S21)**.

## 5. Other Sentiment Tasks and Affective States (L5)

### 5.1 Sentence-Level and Aspect-Based Sentiment Analysis

Document-level polarity fails when a single sentence evaluates multiple targets differently, as in *"The food was great but the service was awful!"* **(L5 S2)**. **Aspect-based (target/attribute) sentiment analysis** extracts both the sentiment and the specific target it applies to. Two complementary methods are used to discover aspects **(L5 S3–S4)**:

1. **Unsupervised frequent phrases + rules (Hu & Liu 2004; Blair-Goldensohn et al. 2008):** Find highly frequent noun phrases across reviews (e.g., *fish tacos*) and filter by syntactic/positional rules such as occurring immediately after a sentiment word (*"great fish tacos"*). This automatically discovers domain-specific aspects—such as *buffet, pool, resort, beds* for casinos; *haircut, job, experience, kids* for a children's barber; *food, wine, service, appetizer, lamb* for a Greek restaurant; and *selection, department, sales, shop, clothing* for a department store **(L5 S3)**.
2. **Supervised aspect classification (Blair-Goldensohn et al. 2008):** When aspects are well-known in advance (e.g., *food, décor, service, value, NONE* for restaurants/hotels) and may not be named explicitly in the sentence, hand-label a small corpus of sentences with aspect categories and train a supervised classifier to assign each sentence to its aspect **(L5 S4)**.

Blair-Goldensohn et al. (2008) combine these components into an end-to-end **local service review summarizer** **(L5 S5–S6)**:

```mermaid
flowchart LR
    R["Reviews"] --> TE["Text Extractor"]
    TE --> SP1["Sentences & Phrases"]
    SP1 --> SC["Sentiment Classifier (+ / - / neutral)"]
    SC --> SP2["Labeled Sentences & Phrases"]
    SP2 --> AE["Aspect Extractor"]
    AE --> SP3["Sentiment + Aspect Pairs"]
    SP3 --> AG["Aggregator"]
    AG --> FS["Final Aspect Summary"]
```

The resulting summary groups positive and negative snippets under each aspect (e.g., *Rooms (3/5 stars, 41 comments)*, *Service (3/5 stars, 31 comments)*, *Dining (3/5 stars, 18 comments)*) **(L5 S6)**.

### 5.2 Class Imbalance and Multi-Star Ordinal Scales

The baseline classifier assumed balanced classes and binary labels—two assumptions frequently violated in practice **(L5 S7–S8)**:

- **Imbalanced class frequencies:** Real review corpora are often heavily skewed. Under imbalance, raw **accuracy** is misleading, so evaluation should use **F-scores** **(L5 S7)**. Because severe imbalance also degrades classifier decision boundaries, two common remedies are: (1) **resampling** in training (e.g., random undersampling of the majority class), and (2) **cost-sensitive learning** (e.g., penalizing an SVM more heavily for misclassifying the rare class) **(L5 S7)**.
- **Multi-point rating scales (e.g., 5 or 7 stars):** Following Pang and Lee (2005, *Seeing stars*), multi-star ratings can be handled either by (1) mapping to binary (e.g., thresholding at $3.5$ stars or z-scoring), or (2) directly predicting the scale using **linear regression**, **ordinal regression**, or specialized models such as **metric labeling** **(L5 S8)**.

### 5.3 Beyond Sentiment: Other Affective States and Friendliness Detection

Returning to Scherer's typology **(L5 S10)**, the same lexical and acoustic feature machinery extends from attitudes (sentiment) to other affective states **(L5 S11)**:

- **Emotion:** Detecting annoyed callers in spoken dialogue systems, or confused/frustrated vs. confident students in intelligent tutoring systems.
- **Mood:** Identifying traumatized or depressed writers in blogs or essays.
- **Interpersonal stances:** Detecting flirtation or friendliness in speed-dating conversations.
- **Personality traits:** Detecting extroverts vs. introverts to adapt dialogue system behavior.

As a concrete example, Ranganath, Jurafsky, and McFarland modeled **friendliness detection** in conversation **(L5 S12)**. Friendly speakers adopt a collaborative conversational style characterized by:

- More **laughter**
- Fewer **negative emotional words**
- More expressions of **sympathy** (*"That's too bad"*, *"I'm sorry to hear that!"*)
- More **agreement** (*"I think so too!"*)
- Fewer **hedges** (*kind of, sort of, a little*)

Along with prosodic/pitch features in speech, these lexical cues enable accurate classification across the broader spectrum of affective meaning **(L5 S12)**.

## 6. Supplementary — Executable Python Demonstration

> [!note] Supplementary — Negation-Scope Prefixing, Binarized MNB, and Turney PMI Scoring
> The self-contained Python script below uses only the Python standard library to verify:
> 1. **Negation-scope tagging (`NOT_`)** from `(L2 S7)` and **Binarized (Boolean) Multinomial Naïve Bayes** vs. **Normal Multinomial Naïve Bayes** on both the exact toy corpus from `(L2 S12)` and a miniature negated movie-review example.
> 2. **Turney's PMI phrase polarity formula** from `(L4 S16)` and document-level average polarity classification.

```python
import math
import re
from collections import Counter, defaultdict

NEGATION_WORDS = {"not", "no", "never", "didn't", "don't", "wasn't", "isn't", "can't"}
PUNCTUATION = {",", ".", "!", "?", ";", ":"}


def tokenize_with_negation(text: str) -> list[str]:
    """Tokenize text and prepend NOT_ between negation cue and punctuation (L2 S7)."""
    raw_tokens = re.findall(r"[A-Za-z]+(?:'[A-Za-z]+)?|[.,!?;:]", text)
    out = []
    negating = False
    for tok in raw_tokens:
        if tok in PUNCTUATION:
            negating = False
            continue
        low = tok.lower()
        if negating:
            out.append(f"NOT_{low}")
        else:
            out.append(low)
        if low in NEGATION_WORDS or low.endswith("n't"):
            negating = True
    return out


class MultinomialNBClassifier:
    """Multinomial Naive Bayes supporting normal counts or boolean (binarized) counts."""

    def __init__(self, boolean: bool = False, alpha: float = 1.0):
        self.boolean = boolean
        self.alpha = alpha
        self.priors: dict[str, float] = {}
        self.token_counts: dict[str, Counter] = defaultdict(Counter)
        self.total_tokens: dict[str, int] = defaultdict(int)
        self.vocab: set[str] = set()

    def _prepare(self, tokens: list[str]) -> list[str]:
        if not self.boolean:
            return tokens
        # Retain first occurrence of each word type while preserving deterministic order.
        return list(dict.fromkeys(tokens))

    def fit(self, docs: list[tuple[list[str], str]]) -> None:
        class_doc_counts: Counter = Counter()
        for tokens, label in docs:
            class_doc_counts[label] += 1
            prepared = self._prepare(tokens)
            for w in prepared:
                self.token_counts[label][w] += 1
                self.total_tokens[label] += 1
                self.vocab.add(w)
        n_docs = len(docs)
        for label, count in class_doc_counts.items():
            self.priors[label] = count / n_docs

    def log_posteriors(self, tokens: list[str]) -> dict[str, float]:
        prepared = self._prepare(tokens)
        v_size = len(self.vocab)
        scores = {}
        for label, prior in self.priors.items():
            score = math.log(prior)
            denom = self.total_tokens[label] + self.alpha * v_size
            for w in prepared:
                if w not in self.vocab:
                    continue
                score += math.log((self.token_counts[label][w] + self.alpha) / denom)
            scores[label] = score
        return scores

    def predict(self, tokens: list[str]) -> str:
        scores = self.log_posteriors(tokens)
        return max(scores, key=scores.get)


# 1. Verify negation-scope tagging (L2 S7)
sample = "didn't like this movie , but I"
print("Negation:", " ".join(tokenize_with_negation(sample)))

# 2. Verify Normal vs. Boolean MNB on Slide L2 S12
toy_train = [
    ("Chinese Beijing Chinese".split(), "c"),
    ("Chinese Chinese Shanghai".split(), "c"),
    ("Chinese Macao".split(), "c"),
    ("Tokyo Japan Chinese".split(), "j"),
]
toy_test = "Chinese Chinese Chinese Tokyo Japan".split()

normal_nb = MultinomialNBClassifier(boolean=False, alpha=1.0)
normal_nb.fit(toy_train)
bool_nb = MultinomialNBClassifier(boolean=True, alpha=1.0)
bool_nb.fit(toy_train)

print(f"L2S12 Normal={normal_nb.predict(toy_test)} Boolean={bool_nb.predict(toy_test)}")

# 3. Boolean MNB with negation tagging on miniature sentiment reviews
sent_train = [
    (tokenize_with_negation("I really like this great movie."), "pos"),
    (tokenize_with_negation("Fantastic plot and great acting."), "pos"),
    (tokenize_with_negation("I didn't like this movie, boring."), "neg"),
    (tokenize_with_negation("Not a good film, terrible ending."), "neg"),
]
sent_nb = MultinomialNBClassifier(boolean=True, alpha=1.0)
sent_nb.fit(sent_train)
query = tokenize_with_negation("I didn't like this fantastic plot, boring.")
print("NegatedReviewPred:", sent_nb.predict(query))


# 4. Turney PMI polarity formula (L4 S16)
def turney_polarity(hits_near_exc: float, hits_near_poor: float, hits_exc: float, hits_poor: float) -> float:
    return math.log2((hits_near_exc * hits_poor) / (hits_near_poor * hits_exc))


hits_excellent = 1_000_000
hits_poor = 400_000
phrases = {
    "online service": turney_polarity(7_000, 400, hits_excellent, hits_poor),
    "direct deposit": turney_polarity(2_500, 400, hits_excellent, hits_poor),
    "inconveniently located": turney_polarity(180, 200, hits_excellent, hits_poor),
}
avg_pol = sum(phrases.values()) / len(phrases)
print(
    f"Turney: online_service={phrases['online service']:.2f} "
    f"inconvenient={phrases['inconveniently located']:.2f} avg={avg_pol:.2f}"
)
# Negation: didn't NOT_like NOT_this NOT_movie but i
# L2S12 Normal=c Boolean=j
# NegatedReviewPred: neg
# Turney: online_service=2.81 inconvenient=-1.47 avg=0.89
```

## Common misconceptions and important distinctions

- **Binarized (Boolean) Multinomial NB vs. Multivariate Bernoulli NB (MBNB):** Binarized MNB clips word counts at 1 *inside* the Multinomial NB likelihood model (summing only over words present in the document), whereas MBNB models each vocabulary word as a binary Bernoulli variable whose *absence* $(1 - P(w_k \mid c))$ is multiplied into the likelihood. MBNB performs poorly on sentiment classification, whereas Binarized MNB outperforms standard count-based MNB **(L2 S13)**.
- **Only adjectives vs. all words:** Intuition suggests using only adjectives for sentiment classification, yet Pang et al. (2002) found that using **all words** works better on movie reviews because verbs, nouns, and adverbs also carry strong sentiment **(L2 S6)**.
- **Raw corpus counts vs. scaled likelihood:** High raw word counts in a rating class (such as *bad* appearing 51,778 times in 10-star IMDb reviews) can reflect class size rather than polarity; dividing class likelihood $P(w \mid c)$ by overall word probability $P(w)$ corrects for both class size and overall word frequency **(L3 S8)**.
- **Hand-built vs. automatic lexicons:** Manually curated lexicons (MPQA, Opinion Lexicon, General Inquirer, LIWC) agree closely ($0.5\%$–$3\%$ disagreement), whereas automatically generated SentiWordNet disagrees on $23\%$–$27\%$ of shared words **(L3 S7)**. Moreover, static lexicons often lack domain-specific phrases (e.g., *direct deposit*), motivating semi-supervised lexicon learning **(L4 S19, S21)**.
- **Accuracy vs. F-score under class imbalance:** Baseline evaluations on balanced datasets use accuracy, but real-world sentiment datasets are often heavily imbalanced, making accuracy misleading and requiring F-scores plus resampling or cost-sensitive learning **(L5 S7)**.

## Summary

- Sentiment analysis detects **attitudes** (holder, target/aspect, polarity/type, text) within Scherer's broader taxonomy of affective states **(L1 S11–S15)**.
- The baseline supervised pipeline combines sentiment-aware tokenization (preserving ALL CAPS and emoticons), `NOT_` negation-scope prefixing, and **Binarized Multinomial Naïve Bayes**, evaluated via 10-fold cross-validation; MaxEnt and SVM often improve over NB, yet subtlety and thwarted expectations remain hard **(L2 S4–S17)**.
- Standard lexicons (General Inquirer, LIWC, MPQA, Bing Liu, SentiWordNet) differ in coverage, intensity/sense annotation, and agreement; corpus analysis shows that scaled likelihood $P(w \mid c)/P(w)$ separates strong/weak polar words and confirms higher negation rates in negative reviews **(L3 S2–S11)**.
- Semi-supervised lexicon induction starts from seeds and expands via adjective conjunction graphs (`and`/`but`, Hatzivassiloglou & McKeown 1997), two-word POS patterns scored with web PMI (`excellent` vs. `poor`, Turney 2002), or WordNet synonym/antonym chains **(L4 S2–S21)**.
- Beyond binary document polarity, real systems extract **aspect-level sentiment** (Blair-Goldensohn et al. 2008), correct for class imbalance and multi-star ordinal scales, and generalize to emotion, mood, personality, and conversational stances such as friendliness **(L5 S2–S12)**.

## Review questions

1. Why does Binarized (Boolean) Multinomial Naïve Bayes outperform full-count Multinomial Naïve Bayes on sentiment classification, and how does it differ from Multivariate Bernoulli Naïve Bayes?
2. Trace what happens to the phrase `"didn't like this movie , but I"` under the Das & Chen / Pang et al. negation heuristic, and explain one limitation of this heuristic.
3. Why did Christopher Potts (2011) divide $P(w \mid c)$ by $P(w)$ when plotting IMDb word polarity, and how did the curve for `POS good` differ from `amazing` across 1-to-10-star ratings?
4. In Turney's (2002) algorithm, derive how $\operatorname{Polarity}(\text{phrase}) = \operatorname{PMI}(\text{phrase}, \text{"excellent"}) - \operatorname{PMI}(\text{phrase}, \text{"poor"})$ simplifies to a single $\log_2$ ratio of hit counts. Why do $\operatorname{hits}(\text{phrase})$ and $N$ cancel?
5. Contrast the two aspect-discovery approaches in Lecture 5 (frequent phrases + rules vs. supervised sentence classification) and explain when each is preferred.

> [!question]- Short answers
> 1. In sentiment, whether an evaluative word like *fantastic* appears at all is much more informative than how many times it repeats; clipping per-document counts at 1 prevents repeated words from dominating the likelihood product. Unlike Multivariate Bernoulli NB, Binarized MNB does **not** multiply $(1 - P(w \mid c))$ factors for absent vocabulary words; it only scores words present in the test document **(L2 S9–S13)**.
> 2. Every token between `didn't` and the comma `,` receives the prefix `NOT_`, yielding `didn't NOT_like NOT_this NOT_movie but I` (stopping at punctuation so `but I` is untouched). One limitation is that it doubles the vocabulary and relies purely on punctuation boundaries rather than syntactic scope (e.g., it fails when clauses lack punctuation or when a negation word occurs in a sarcastic/rhetorical construction) **(L2 S7)**.
> 3. Raw counts conflate word polarity with how many total tokens exist in each star-rating bucket, and unscaled likelihood $P(w \mid c)$ cannot be compared across frequent vs. rare words. Dividing by $P(w)$ yields the scaled likelihood $P(w \mid c) / P(w)$. In IMDb, `amazing` rises sharply toward 9–10 stars, whereas `POS good` peaks modestly around 6–7 stars because extreme 10-star reviews favor stronger superlatives **(L3 S8–S9)**.
> 4. Substituting $\operatorname{PMI}(w_1, w_2) = \log_2 \frac{\operatorname{hits}(w_1 \text{ NEAR } w_2)}{\operatorname{hits}(w_1)\operatorname{hits}(w_2)}$ (after $N^2$ cancels between numerator and denominator) into $\operatorname{PMI}(p, \text{"excellent"}) - \operatorname{PMI}(p, \text{"poor"})$ turns the subtraction into division inside $\log_2$, cancelling $\operatorname{hits}(p)$ and leaving $\log_2 \frac{\operatorname{hits}(p \text{ NEAR "excellent"})\operatorname{hits}(\text{"poor"})}{\operatorname{hits}(p \text{ NEAR "poor"})\operatorname{hits}(\text{"excellent"})}$ **(L4 S15–S16)**.
> 5. Frequent phrases + syntactic rules (e.g., noun phrases occurring right after a sentiment word, like *"great fish tacos"*) automatically discover domain-specific aspects without aspect-labeled training data, but miss implicit mentions where the aspect name does not appear in the sentence. Supervised aspect classifiers handle fixed, well-understood aspect taxonomies (e.g., *food, décor, service, value, NONE* in restaurants) even when the aspect noun is omitted, at the cost of hand-labeling training sentences **(L5 S3–S4)**.

## References

- Dan Jurafsky, Stanford / Coursera NLP Week 3.2 slides & transcripts: `slides 03-02-What Is Sentiment (local teaching source)`, `slides 03-02-baseline SA (local teaching source)`, `slides 03-02-Sentiment Lexicons (local teaching source)`, `slides 03-02-Learning SALexicons (local teaching source)`, `slides 03-02-Other Sentiment Tasks (local teaching source)` (private course material, not published).
- Pang, B., Lee, L., & Vaithyanathan, S. (2002). *Thumbs up? Sentiment Classification using Machine Learning Techniques*. EMNLP-2002, 79–86.
- Pang, B., & Lee, L. (2005). *Seeing stars: Exploiting class relationships for sentiment categorization with respect to rating scales*. ACL-2005, 115–124.
- Potts, C. (2011). *On the negativity of negation*. SALT 20, 636–659.
- Hatzivassiloglou, V., & McKeown, K. R. (1997). *Predicting the Semantic Orientation of Adjectives*. ACL-1997, 174–181.
- Turney, P. (2002). *Thumbs Up or Thumbs Down? Semantic Orientation Applied to Unsupervised Classification of Reviews*. ACL-2002.
- Blair-Goldensohn, S., Hannan, K., McDonald, R., Neylon, T., Reis, G., & Reynar, J. (2008). *Building a Sentiment Summarizer for Local Service Reviews*. WWW Workshop.
- O'Connor, B., Balasubramanyan, R., Routledge, B. R., & Smith, N. A. (2010). *From Tweets to Polls: Linking Text Sentiment to Public Opinion Time Series*. ICWSM-2010; Bollen, J., Mao, H., & Zeng, X. (2011). *Twitter mood predicts the stock market*. Journal of Computational Science, 2(1), 1–8.

Back to [[Library/natural-language-processing/coursera/index|Natural Language Processing Coursera]] · [[Library/natural-language-processing/index|Natural Language Processing]].
