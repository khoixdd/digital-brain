---
title: Coursera 2.1 — N-gram Language Modeling and Smoothing
note_id: natural-language-processing-coursera-language-modeling
lang: en
type: article
order: 21
sources:
  - slides 02-01-ngram Intro (local teaching source) (slides 1–13) & 4 - 1 - Introduction to N-grams (8_41).txt
  - slides 02-01-estim Ngram Probs (local teaching source) (slides 1–14) & 4 - 2 - Estimating N-gram Probabilities (9_38).txt
  - slides 02-01-Evaland Perplex (local teaching source) (slides 1–10) & 4 - 3 - Evaluation and Perplexity (11_09).txt
  - slides 02-01-generalization (local teaching source) (slides 1–9) & 4 - 4 - Generalization and Zeros (5_15).txt
  - slides 02-01-smoothing Addone (local teaching source) (slides 1–10) & 4 - 5 - Smoothing_ Add-One (6_30).txt
  - slides 02-01-interp Backoff (local teaching source) (slides 1–10) & 4 - 6 - Interpolation (10_25).txt
  - slides 02-01-adv Good Turing Smooth (local teaching source) (slides 1–13) & 4 - 7 - Good-Turing Smoothing (15_35).txt
  - slides 02-01-adv Knes Ney Smooth (local teaching source) (slides 1–9) & 4 - 8 - Kneser-Ney Smoothing (8_59).txt
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - natural-language-processing
  - coursera
  - language-modeling
  - n-grams
  - smoothing
  - lecture
publish: true
subject: natural-language-processing
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** Eight sub-lesson decks and transcripts from Coursera Week 2 (`[2-1]Week 2 - Language Modeling`, Dan Jurafsky). References such as **(L2 S5)** point to Lesson 2, Slide 5; transcript clarifications are cited alongside their corresponding slides.
> **Original vs. supplementary.** Normal paragraphs restate the lecture content and formulas faithfully with slide citations. Sections or callouts titled **Supplementary** contain extra derivations, clarifications, diagrams, and runnable Python code added for study.
> **Review status.** Generated from the source decks and transcripts, not yet reviewed by the note owner.

## Overview

This unit introduces **probabilistic language modeling** with $N$-grams: how to assign probabilities to word sequences using the chain rule and the Markov assumption, how to estimate parameters via Maximum Likelihood Estimation (MLE), how to evaluate models with **perplexity**, why **zero counts** break generalization and perplexity, and how **smoothing**, **interpolation**, **backoff**, **Good-Turing**, and **Kneser-Ney** address data sparsity.

**Learning objectives.** After this module you should be able to:

- Formulate the probability of a sentence using the chain rule and approximate it with $N$-gram Markov assumptions.
- Compute MLE bigram probabilities from corpus counts and score sentences in log-probability space.
- Distinguish extrinsic (in-vivo) evaluation from intrinsic evaluation via perplexity, and interpret perplexity as a weighted equivalent branching factor.
- Explain why unseen $N$-grams cause zero probabilities and why Laplace (add-1) smoothing severely distorts $N$-gram counts.
- Formulate linear interpolation, `<UNK>` handling for open vocabularies, Stupid Backoff for web-scale corpora, Good-Turing discounting, and recursive interpolated Kneser-Ney smoothing.

## 1. Introduction to N-grams (L1)

### 1.1 Probabilistic Language Models and Applications

The core goal of a probabilistic **language model (LM)** is to assign a probability to a sentence or word sequence $W = (w_1, w_2, \dots, w_n)$ **(L1 S2–S3)**. This capability is central across NLP tasks **(L1 S2)**:

- **Machine Translation:** Preferring fluent word choices, e.g., $P(\text{high winds tonite}) > P(\text{large winds tonite})$.
- **Spell Correction:** Resolving real-word or near-miss errors from context, e.g., correcting *"The office is about fifteen minuets from my house"* because $P(\text{about fifteen minutes from}) > P(\text{about fifteen minuets from})$.
- **Speech Recognition:** Disambiguating homophonic or acoustically similar sequences, e.g., $P(\text{I saw a van}) \gg P(\text{eyes awe of an})$.
- **Other applications:** Summarization, question answering, and many other tasks **(L1 S2)**.

Formally, a language model computes either the joint probability of a sequence $P(W) = P(w_1, w_2, \dots, w_n)$ or the related conditional probability of an upcoming word given its prefix, $P(w_n \mid w_1, w_2, \dots, w_{n-1})$ **(L1 S3)**. While "grammar" might seem an intuitive name for measuring how well words fit together, "language model" (LM) is the standard term **(L1 S3)**.

### 1.2 The Chain Rule of Probability

To compute a joint probability such as $P(\text{its, water, is, so, transparent, that})$, we apply the **Chain Rule of Probability** **(L1 S4–S5)**. Starting from the definition of conditional probability $P(A \mid B) = P(A, B) / P(B)$, rewritten as $P(A, B) = P(A \mid B)P(B)$ (or $P(B)P(A \mid B)$), and generalizing to $n$ variables gives **(L1 S5)**:

$$
P(x_1, x_2, \dots, x_n) = P(x_1) P(x_2 \mid x_1) P(x_3 \mid x_1, x_2) \cdots P(x_n \mid x_1, \dots, x_{n-1})
$$

Applied to the words of a sentence **(L1 S6)**:

$$
P(w_1 w_2 \dots w_n) = \prod_{i} P(w_i \mid w_1 w_2 \dots w_{i-1})
$$

For example, $P(\text{"its water is so transparent"}) = P(\text{its}) \times P(\text{water} \mid \text{its}) \times P(\text{is} \mid \text{its water}) \times P(\text{so} \mid \text{its water is}) \times P(\text{transparent} \mid \text{its water is so})$ **(L1 S6)**.

Can we estimate $P(\text{the} \mid \text{its water is so transparent that})$ directly by counting and dividing? **(L1 S7)**

$$
P(\text{the} \mid \text{its water is so transparent that}) = \frac{\text{Count}(\text{its water is so transparent that the})}{\text{Count}(\text{its water is so transparent that})}
$$

No—there are far too many possible sentences in natural language, so we will never observe enough data to reliably estimate probabilities conditioned on arbitrarily long histories **(L1 S7)**.

### 1.3 The Markov Assumption and Unigram/Bigram/N-gram Models

To overcome sparse full-history counts, we introduce the **Markov assumption** (named after Andrei Markov): approximate the probability of the next word given the full history by conditioning only on the last $k$ words **(L1 S8–S9)**:

$$
P(w_i \mid w_1 w_2 \dots w_{i-1}) \approx P(w_i \mid w_{i-k} \dots w_{i-1})
$$

$$
P(w_1 w_2 \dots w_n) \approx \prod_{i} P(w_i \mid w_{i-k} \dots w_{i-1})
$$

For instance, $P(\text{the} \mid \text{its water is so transparent that})$ is approximated by $P(\text{the} \mid \text{that})$ (bigram) or $P(\text{the} \mid \text{transparent that})$ (trigram) **(L1 S8)**.

- **Unigram model ($N=1$):** Words are assumed independent, $P(w_1 w_2 \dots w_n) \approx \prod_i P(w_i)$, producing "word salad" when sampled randomly (e.g., *"fifth, an, of, futures, the, an, incorporated..."*) **(L1 S10)**.
- **Bigram model ($N=2$):** Conditions on the single previous word, $P(w_i \mid w_1 \dots w_{i-1}) \approx P(w_i \mid w_{i-1})$. Locally adjacent pairs look plausible (*"new car parking lot"*), though global sentence structure remains broken **(L1 S11)**.
- **Higher-order $N$-grams:** Extending to trigrams (3-grams), 4-grams, or 5-grams improves local coherence **(L1 S12)**. However, $N$-gram models are fundamentally insufficient as a complete model of language because natural language exhibits **long-distance dependencies**—for example, in *"The computer which I had just put into the machine room on the fifth floor crashed"*, predicting *crashed* depends on the distant subject *computer*, not the preceding word *floor* **(L1 S12)**. Even so, local context in trigrams and 4-grams is often constraining enough to work well in practice **(L1 S12)**.

## 2. Estimating N-gram Probabilities (L2)

### 2.1 Maximum Likelihood Estimation (MLE) and Toy Examples

Under **Maximum Likelihood Estimation (MLE)**, we estimate a bigram probability by counting and normalizing **(L2 S2)**:

$$
P(w_i \mid w_{i-1}) = \frac{c(w_{i-1}, w_i)}{c(w_{i-1})}
$$

To model sentence boundaries cleanly, each sentence is padded with start and end tokens `<s>` and `</s>` **(L2 S3)**. On the three-sentence Dr. Seuss toy corpus (`<s> I am Sam </s>`, `<s> Sam I am </s>`, `<s> I do not like green eggs and ham </s>`), we obtain **(L2 S3)**:

- $P(\text{I} \mid \langle \text{s} \rangle) = 2/3 \approx 0.67$, $P(\text{Sam} \mid \langle \text{s} \rangle) = 1/3 \approx 0.33$
- $P(\text{am} \mid \text{I}) = 2/3 \approx 0.67$, $P(\text{do} \mid \text{I}) = 1/3 \approx 0.33$
- $P(\langle /\text{s} \rangle \mid \text{Sam}) = 1/2 = 0.5$, $P(\text{Sam} \mid \text{am}) = 1/2 = 0.5$

### 2.2 Berkeley Restaurant Corpus: Counts, Probabilities, and Sentence Scoring

Turning to a realistic corpus of $9{,}222$ sentences from the **Berkeley Restaurant Project** (dialog queries about restaurants such as *"can you tell me about any good cantonese restaurants close by"* or *"tell me about chez panisse"*) **(L2 S4–S5)**, the raw bigram count matrix for eight selected words (`i`, `want`, `to`, `eat`, `chinese`, `food`, `lunch`, `spend`) is **(L2 S5)**:

| $w_{i-1} \backslash w_i$ | i | want | to | eat | chinese | food | lunch | spend |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **i** | 5 | 827 | 0 | 9 | 0 | 0 | 0 | 2 |
| **want** | 2 | 0 | 608 | 1 | 6 | 6 | 5 | 1 |
| **to** | 2 | 0 | 4 | 686 | 2 | 0 | 6 | 211 |
| **eat** | 0 | 0 | 2 | 0 | 16 | 2 | 42 | 0 |
| **chinese** | 1 | 0 | 0 | 0 | 0 | 82 | 1 | 0 |
| **food** | 15 | 0 | 15 | 0 | 1 | 4 | 0 | 0 |
| **lunch** | 2 | 0 | 0 | 0 | 0 | 1 | 0 | 0 |
| **spend** | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 0 |

Normalizing each row by the corresponding unigram counts (`i`: $2533$, `want`: $927$, `to`: $2417$, `eat`: $746$, `chinese`: $158$, `food`: $1093$, `lunch`: $341$, `spend`: $278$) yields the raw bigram probabilities **(L2 S6)**:

| $w_{i-1} \backslash w_i$ | i | want | to | eat | chinese | food | lunch | spend |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **i** | 0.002 | 0.33 | 0 | 0.0036 | 0 | 0 | 0 | 0.00079 |
| **want** | 0.0022 | 0 | 0.66 | 0.0011 | 0.0065 | 0.0065 | 0.0054 | 0.0011 |
| **to** | 0.00083 | 0 | 0.0017 | 0.28 | 0.00083 | 0 | 0.0025 | 0.087 |
| **eat** | 0 | 0 | 0.0027 | 0 | 0.021 | 0.0027 | 0.056 | 0 |
| **chinese** | 0.0063 | 0 | 0 | 0 | 0 | 0.52 | 0.0063 | 0 |
| **food** | 0.014 | 0 | 0.014 | 0 | 0.00092 | 0.0037 | 0 | 0 |
| **lunch** | 0.0059 | 0 | 0 | 0 | 0 | 0.0029 | 0 | 0 |
| **spend** | 0.0036 | 0 | 0.0036 | 0 | 0 | 0 | 0 | 0 |

Notice the vast number of zeros even among common words **(L2 S5–S6)**. Multiplying bigram probabilities along a sentence yields **(L2 S7)**:

$$
P(\langle \text{s} \rangle\ \text{I want english food}\ \langle /\text{s} \rangle) = P(\text{I} \mid \langle \text{s} \rangle) \times P(\text{want} \mid \text{I}) \times P(\text{english} \mid \text{want}) \times P(\text{food} \mid \text{english}) \times P(\langle /\text{s} \rangle \mid \text{food}) = 0.000031
$$

These probabilities encode both **world knowledge** and **grammatical knowledge** **(L2 S8 + transcript)**:

- $P(\text{chinese} \mid \text{want}) = 0.0065 > P(\text{english} \mid \text{want}) = 0.0011$ reflects real-world cuisine preferences, not English grammar.
- $P(\text{to} \mid \text{want}) = 0.66$ and $P(\text{eat} \mid \text{to}) = 0.28$ reflect English syntax (infinitive complements after *want*).
- $P(\text{want} \mid \text{spend}) = 0$ is a **structural zero** (grammatically impossible two-verb sequence), whereas $P(\text{food} \mid \text{to}) = 0$ is a **contingent zero** (grammatically possible in some contexts, merely absent from training data).

### 2.3 Practical Issues: Log Space, Toolkits, and Web Corpora

In practice, language models store and compute **log probabilities** rather than raw probabilities to **(L2 S9)**:

1. **Avoid arithmetic underflow:** Multiplying many small probabilities ($< 1$) across long sentences quickly underflows floating-point precision.
2. **Speed up computation:** Addition is faster than multiplication:

$$
\log(p_1 \times p_2 \times p_3 \times p_4) = \log p_1 + \log p_2 + \log p_3 + \log p_4
$$

Standard toolkits include **SRILM** (`www.speech.sri.com/projects/srilm/`) **(L2 S10)**. At massive scale, the **Google N-Gram Release (August 2006)** processed $1{,}024{,}908{,}267{,}229$ tokens, publishing counts for $1{,}176{,}470{,}663$ 5-grams appearing at least 40 times across $13{,}588{,}391$ unique words (e.g., *serve as the index*: 223, *serve as the independent*: 794, *serve as the indispensible*: 40) **(L2 S11–S12)**, alongside the **Google Books N-grams** corpus across multiple languages **(L2 S13)**.

## 3. Evaluation and Perplexity (L3)

### 3.1 Extrinsic vs. Intrinsic Evaluation

A good language model assigns higher probability to real, frequent sentences than to ungrammatical or rare ones **(L3 S2)**. Model parameters are trained on a **training set** and evaluated on a completely unseen **test set** **(L3 S2)**.

- **Extrinsic (in-vivo) evaluation:** Embed candidate LMs $A$ and $B$ inside an actual downstream application (e.g., spelling correction, speech recognition, or machine translation) and compare end-task accuracy (words corrected or translated correctly) **(L3 S3)**. This is the gold standard, but running full systems can take days or weeks **(L3 S4)**.
- **Intrinsic evaluation (Perplexity):** Measures LM quality independently of any downstream task **(L3 S4)**. Perplexity is generally a bad approximation to extrinsic performance unless the test distribution closely matches the training distribution, so it is best used in pilot experiments alongside extrinsic evaluation **(L3 S4)**.

### 3.2 Perplexity Definition and the Shannon Game Intuition

Inspired by **Claude Shannon's** word-prediction game (*"I always order pizza with cheese and \_\_\_\_"* $\rightarrow$ mushrooms $0.1$, pepperoni $0.1$, anchovies $0.01$, fried rice $0.0001$, and $10^{-100}$), a better LM assigns higher probability to the word that actually occurs **(L3 S5)**.

**Perplexity ($\text{PP}$)** is the inverse probability of the test set, normalized by the number of words $N$ so test sets of different lengths can be compared **(L3 S6)**:

$$
\text{PP}(W) = P(w_1 w_2 \dots w_N)^{-\frac{1}{N}} = \sqrt[N]{\frac{1}{P(w_1 w_2 \dots w_N)}}
$$

Using the chain rule and the bigram approximation **(L3 S6)**:

$$
\text{PP}(W) = \sqrt[N]{\prod_{i=1}^{N} \frac{1}{P(w_i \mid w_1 \dots w_{i-1})}}, \qquad \text{PP}_{\text{bigram}}(W) = \sqrt[N]{\prod_{i=1}^{N} \frac{1}{P(w_i \mid w_{i-1})}}
$$

Because of the inversion, **minimizing perplexity is equivalent to maximizing test-set probability** **(L3 S6)**.

Perplexity can also be interpreted (following Josh Goodman) as the **weighted equivalent branching factor** **(L3 S7)**:

- Recognizing uniform random digits `0–9` ($P = 1/10$ each) has perplexity $10$, since $\text{PP}(W) = ((1/10)^N)^{-1/N} = 10$ **(L3 S7–S8)**.
- Recognizing $30{,}000$ equally likely names at Microsoft has perplexity $30{,}000$ **(L3 S7)**.
- Recognizing *Operator* ($1/4$), *Sales* ($1/4$), *Technical Support* ($1/4$), and $30{,}000$ names ($1/120{,}000$ each) yields perplexity $53$ **(L3 S7)**.

Empirically, on the Wall Street Journal corpus ($38\text{M}$ training words, $1.5\text{M}$ test words), perplexity drops sharply as $N$-gram order increases: **Unigram: $962$**, **Bigram: $170$**, **Trigram: $109$** **(L3 S9)**.

## 4. Generalization, Overfitting, and Zeros (L4)

### 4.1 The Shannon Visualization Method and Corpus Specificity

To inspect what an $N$-gram model has learned, the **Shannon Visualization Method** generates random sentences by sampling `<s>`, then sampling each next word $w_i$ given the previous context according to $P(w_i \mid \text{context})$ until `</s>` is chosen **(L4 S2)**.

When applied to **Shakespeare** ($N = 884{,}647$ tokens, $V = 29{,}066$ word types) **(L4 S3–S4)**:

- Unigrams produce incoherent word sequences (*"Every enter now severally so, let"*).
- Bigrams sound vaguely Shakespearean (*"Why dost stand forth thy canopy, forsooth..."*).
- Trigrams improve further (*"Sweet prince, Falstaff shall die"*).
- **Quadrigrams** look identical to Shakespeare because they *are* Shakespeare sentences—out of $V^2 \approx 844\text{ million}$ possible bigrams, Shakespeare used only $300{,}000$ bigram types, meaning **$99.96\%$ of possible bigrams never appeared** (zeros), and for quadrigrams almost every seen 4-gram history has only one observed continuation **(L4 S4)**.

Generating from a **Wall Street Journal** trigram model produces financial prose (*"They also point to ninety nine point six billion dollars..."*) with virtually no overlap with Shakespeare **(L4 S5)**. This illustrates the **perils of overfitting**: $N$-gram models only predict well when the test corpus resembles the training corpus **(L4 S6)**.

### 4.2 Zero-Probability N-grams and Perplexity Breakdown

A central failure of generalization is **zeros**: word sequences that never occurred in training but appear in the test set **(L4 S6–S7)**. For instance, if training contains *denied the allegations*, *denied the reports*, *denied the claims*, and *denied the request*, while test data contains *denied the offer* and *denied the loan*, MLE assigns $P(\text{offer} \mid \text{denied the}) = 0$ **(L4 S7)**.

Zero-probability $N$-grams have two severe consequences **(L4 S8)**:

1. Any test sentence containing a single unseen $N$-gram receives **zero total probability** ($P(\text{test set}) = 0$).
2. **Perplexity cannot be computed**, because dividing by $0$ is undefined.

## 5. Smoothing: Add-One (Laplace) Smoothing (L5)

### 5.1 Stealing Probability Mass and Add-1 Formulation

To eliminate zeros, **smoothing** "steals" a small amount of probability mass from observed events and redistributes it to unseen events **(L5 S2)**. In Dan Klein's illustration for $P(w \mid \text{denied the})$, raw counts (`allegations`: 3, `reports`: 2, `claims`: 1, `request`: 1; total 7) are shaved slightly (`2.5`, `1.5`, `0.5`, `0.5`) so `2` units of mass remain for unseen continuations (*attack*, *man*, *outcome*, ...) while keeping total count at $7$ **(L5 S2)**.

The simplest smoothing method is **Add-One (Laplace) Smoothing**: pretend every bigram occurred once more than it actually did **(L5 S3)**:

$$
P_{\text{Add-1}}(w_i \mid w_{i-1}) = \frac{c(w_{i-1}, w_i) + 1}{c(w_{i-1}) + V}
$$

We add $V$ (vocabulary size) to the denominator because we incremented the count of every possible word $w_i \in V$ following $w_{i-1}$ by $1$, keeping $\sum_{w_i} P_{\text{Add-1}}(w_i \mid w_{i-1}) = 1$ **(L5 S3 + transcript)**.

Note why smoothing departs from MLE **(L5 S4)**: an MLE parameter maximizes the likelihood of the training corpus $T$ given model $M$ (e.g., if *bagel* occurs $400$ times in $1{,}000{,}000$ words, MLE assigns $400/1{,}000{,}000$; note that L5 S4 prints `.004` where $400/1{,}000{,}000 = 0.0004$). Smoothing intentionally lowers training-set likelihood by altering counts so the model generalizes better to unseen text **(L5 S4)**.

### 5.2 Berkeley Restaurant Results, Reconstituted Counts, and Limitations

Applying Laplace smoothing to the Berkeley Restaurant Corpus replaces every $0$ count with $1$ and turns $0$ probabilities into small positive numbers (e.g., $P^*(\text{to} \mid \text{i}) = 0.00025$), while shrinking high-count probabilities such as $P(\text{to} \mid \text{want})$ from $0.66$ down to $0.26$ **(L5 S5–S6)**.

To inspect how severely Add-1 distorts the counts, we compute **reconstituted counts** $c^*(w_{n-1} w_n)$—the effective counts that would produce the smoothed probabilities under MLE **(L5 S7)**:

$$
c^*(w_{n-1} w_n) = \frac{[C(w_{n-1} w_n) + 1] \times C(w_{n-1})}{C(w_{n-1}) + V}
$$

Comparing raw counts against Laplace reconstituted counts reveals massive distortion **(L5 S8)**:

- `want to`: $608 \rightarrow 238$ (almost a $3\times$ drop).
- `chinese food`: $82 \rightarrow 8.2$ (a $10\times$ drop!).
- `i want`: $827 \rightarrow 527$, `to eat`: $686 \rightarrow 430$.

Because $V$ is large relative to individual context counts and the number of unseen bigrams is huge, Add-1 steals far too much mass from observed bigrams. **Add-1 estimation is a blunt instrument and is not used for $N$-gram language modeling**, though it remains useful in other NLP models like text classification where the number of zeros is much smaller **(L5 S9)**.

## 6. Interpolation, Backoff, Unknown Words, and Web-Scale LMs (L6)

### 6.1 Backoff and Linear Interpolation

When we lack reliable evidence for a higher-order $N$-gram (e.g., a trigram seen zero or one times), it helps to condition on less context **(L6 S2)**:

- **Backoff:** Use the trigram if there is sufficient evidence; otherwise fall back to the bigram; otherwise fall back to the unigram **(L6 S2)**.
- **Interpolation:** Always mix unigram, bigram, and trigram probability estimates together **(L6 S2)**. Empirically, **interpolation works better than backoff** **(L6 S2)**.

In **simple linear interpolation**, we take a convex combination of $N$-gram orders with weights $\sum_i \lambda_i = 1$ **(L6 S3)**:

$$
\hat{P}(w_n \mid w_{n-1} w_{n-2}) = \lambda_1 P(w_n \mid w_{n-1} w_{n-2}) + \lambda_2 P(w_n \mid w_{n-1}) + \lambda_3 P(w_n)
$$

In **context-conditional interpolation**, the $\lambda$ weights themselves depend on the context $w_{n-2}^{n-1}$ (so contexts with abundant trigram counts can weight the trigram higher) **(L6 S3)**:

$$
\hat{P}(w_n \mid w_{n-2} w_{n-1}) = \lambda_1(w_{n-2}^{n-1}) P(w_n \mid w_{n-2} w_{n-1}) + \lambda_2(w_{n-2}^{n-1}) P(w_n \mid w_{n-1}) + \lambda_3(w_{n-2}^{n-1}) P(w_n)
$$

To set the $\lambda$ hyperparameters, we partition data into **Training Data**, **Held-Out Data** (development set), and **Test Data**, fix the $N$-gram probabilities from training, and search for $\lambda_1 \dots \lambda_k$ that maximize the log-likelihood of the held-out set **(L6 S4)**:

$$
\log P(w_1 \dots w_n \mid M(\lambda_1 \dots \lambda_k)) = \sum_{i} \log P_{M(\lambda_1 \dots \lambda_k)}(w_i \mid w_{i-1})
$$

### 6.2 Unknown Words: Open vs. Closed Vocabulary (`<UNK>`)

If all possible words are known in advance (a fixed vocabulary $V$), we have a **closed vocabulary task** **(L6 S5)**. More commonly, test text contains **Out-of-Vocabulary (OOV)** words never seen in training—an **open vocabulary task** **(L6 S5)**. To model OOV words with an unknown-word token `<UNK>` **(L6 S5)**:

1. Choose a fixed lexicon $L$ of size $V$ (e.g., keeping frequent words and excluding rare ones).
2. During text normalization of the training corpus, replace every word not in $L$ with `<UNK>`.
3. Train $N$-gram probabilities of `<UNK>` just like any ordinary word.
4. At decoding/test time, replace any unseen word with `<UNK>` and look up its trained probabilities.

### 6.3 Web-Scale Efficiency, Stupid Backoff, and Advanced LMs

Handling web-scale $N$-gram corpora (such as Google's) requires aggressive **pruning** and **engineering efficiency** **(L6 S6)**:

- **Pruning:** Store only $N$-grams with count above a threshold (e.g., dropping singleton higher-order $N$-grams, which dominate by Zipf's law), or use **entropy-based pruning** to drop $N$-grams that minimally change held-out perplexity **(L6 S6)**.
- **Efficiency:** Use tries, approximate **Bloom filters**, integer word indexes with **Huffman coding** (fitting large vocabularies into two bytes), and **probability quantization** (4–8 bits instead of 8-byte floats) **(L6 S6)**.

For smoothing web-scale LMs, **Stupid Backoff** (Brants et al., 2007) drops discounting altogether and uses unnormalized relative frequencies with a fixed backoff factor of $0.4$ **(L6 S7)**:

$$
S(w_i \mid w_{i-k+1}^{i-1}) = \begin{cases} \dfrac{\text{count}(w_{i-k+1}^i)}{\text{count}(w_{i-k+1}^{i-1})} & \text{if } \text{count}(w_{i-k+1}^i) > 0 \\ 0.4\, S(w_i \mid w_{i-k+2}^{i-1}) & \text{otherwise} \end{cases}, \qquad S(w_i) = \frac{\text{count}(w_i)}{N}
$$

Notice the notation $S(\cdot)$ instead of $P(\cdot)$: because no probability mass is discounted from higher orders, the resulting values are **scores** that do not sum to $1$, yet at massive web scale Stupid Backoff matches much more sophisticated smoothers **(L6 S7 + transcript)**.

In summary across smoothing methods so far: Add-1 is suitable for text classification (not LMs), **Extended Interpolated Kneser-Ney** is the standard method for general LMs, and **Stupid Backoff** is standard for web-scale $N$-grams **(L6 S8)**. Beyond standard $N$-grams, advanced directions include **discriminative models** (optimizing $N$-gram weights directly for a downstream task), **parsing-based models**, and **caching models** that boost recently seen words **(L6 S9)**:

$$
P_{\text{CACHE}}(w \mid \text{history}) = \lambda P(w_i \mid w_{i-2} w_{i-1}) + (1 - \lambda) \frac{c(w \in \text{history})}{|\text{history}|}
$$

However, caching models perform very poorly in speech recognition (a question posed in **(L6 S9)**; see the Supplementary note below).

## 7. Advanced Smoothing: Good-Turing Estimation (L7)

### 7.1 Add-k and Unigram Prior Smoothing

A direct generalization of Add-1 is **Add-$k$ smoothing**, replacing $1$ with a smaller constant $k$ (or equivalently $m = kV$, adding $m(1/V)$ to the numerator) **(L7 S3)**:

$$
P_{\text{Add-}k}(w_i \mid w_{i-1}) = \frac{c(w_{i-1}, w_i) + k}{c(w_{i-1}) + kV} = \frac{c(w_{i-1}, w_i) + m(1/V)}{c(w_{i-1}) + m}
$$

Rather than backing off toward a uniform prior $1/V$, **Unigram Prior Smoothing** adds $m P(w_i)$—acting as a simple interpolation with the unigram probability—though it still falls short of state-of-the-art LM smoothers **(L7 S4 + transcript)**:

$$
P_{\text{UnigramPrior}}(w_i \mid w_{i-1}) = \frac{c(w_{i-1}, w_i) + m P(w_i)}{c(w_{i-1}) + m}
$$

### 7.2 Frequency of Frequencies and Good-Turing Intuition

Advanced smoothing methods—**Good-Turing**, **Kneser-Ney**, and **Witten-Bell**—share a core intuition: **use the count of things seen once ($N_1$) to estimate the probability of things never seen ($N_0$)** **(L7 S5)**.

Define $N_c$ as the **frequency of frequency $c$**: the number of distinct word (or $N$-gram) types that occur exactly $c$ times **(L7 S6)**. For example, in *"Sam I am I am Sam I do not eat"*, the counts are `I`: 3, `sam`: 2, `am`: 2, `do`: 1, `not`: 1, `eat`: 1, giving $N_1 = 3$, $N_2 = 2$, $N_3 = 1$ **(L7 S6)**.

In Josh Goodman's **fishing scenario**, suppose you catch $18$ fish: $10$ carp, $3$ perch, $2$ whitefish, $1$ trout, $1$ salmon, and $1$ eel ($N_1 = 3$, $N_2 = 1$) **(L7 S7)**.

- How likely is the next fish to be a **new species** (catfish or bass, $c = 0$)? Good-Turing reserves the mass of singletons: $P^*_{GT}(\text{unseen}) = N_1 / N = 3/18$ **(L7 S7–S8)**.
- Since $3/18$ of probability mass is reserved for unseen species, observed species like **trout** ($c = 1$) must be discounted below $1/18$ **(L7 S7)**.

Good-Turing defines the unseen probability mass and adjusted count $c^*$ as **(L7 S8)**:

$$
P^*_{GT}(\text{things with zero frequency}) = \frac{N_1}{N}, \qquad c^* = \frac{(c + 1) N_{c+1}}{N_c}
$$

For trout ($c=1$), $c^*(\text{trout}) = 2 \cdot N_2 / N_1 = 2 \cdot 1/3 = 2/3$, so $P^*_{GT}(\text{trout}) = (2/3)/18 = 1/27 < 1/18$ **(L7 S8)**.

### 7.3 Leave-One-Out Justification, Complications, and Empirical Counts

**Ney, Essen, and Kneser (1995)** derived Good-Turing via **leave-one-out validation** **(L7 S9–S10)**: given $c$ training tokens, remove each token in turn to create $c$ training sets of size $c-1$ and $c$ held-out sets of size $1$.

- A held-out token is unseen in its reduced training set precisely when it appeared once ($c=1$) in the original set; hence the unseen fraction is $N_1 / c$ **(L7 S10)**.
- A held-out token is seen $k$ times in its reduced training set precisely when it appeared $k+1$ times originally; hence the total fraction of tokens falling in bin $k$ is $(k+1)N_{k+1} / c$ **(L7 S10)**.
- Distributing that probability equally across the $N_k$ word types in bin $k$ yields probability $(k+1)N_{k+1}/(c N_k)$ per type, or expected count $k^* = (k+1)N_{k+1}/N_k$ **(L7 S10)**.

In practice, empirical Good-Turing breaks down for **large $k$** (such as *the* with $c = 4417$): $N_k$ becomes noisy and full of zeros ($N_{k+1} = 0$ wrecks estimates) **(L7 S11)**. **Simple Good-Turing** (Gale and Sampson) keeps empirical $N_k$ for small counts where $N_k > N_{k+1}$ and replaces unreliable high-$k$ counts with a best-fit power law **(L7 S11)**.

On $22\text{ million}$ words of AP Newswire (Church and Gale, 1991), Good-Turing produces **(L7 S12)**:

| Count $c$ | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **Good-Turing $c^*$** | .0000270 | 0.446 | 1.26 | 2.24 | 3.24 | 4.22 | 5.19 | 6.21 | 7.24 | 8.25 |

Notice a striking pattern for $c \ge 2$: **$c^*$ is consistently about $c - 0.75$** **(L7 S12, L8 S2)**!

## 8. Advanced Smoothing: Absolute Discounting and Kneser-Ney (L8)

### 8.1 From Good-Turing to Absolute Discounting

Because Good-Turing discounts almost uniformly by $\approx 0.75$ for $c \ge 2$, **Absolute Discounting Interpolation** avoids computing $N_c$ bins altogether and subtracts a fixed discount $d$ (e.g., $d = 0.75$, optionally using separate discounts for counts $1$ and $2$) **(L8 S2–S3)**:

$$
P_{\text{AbsoluteDiscounting}}(w_i \mid w_{i-1}) = \frac{c(w_{i-1}, w_i) - d}{c(w_{i-1})} + \lambda(w_{i-1}) P(w_i)
$$

However, using the standard unigram MLE $P(w_i)$ here has a subtle flaw **(L8 S3–S4)**.

### 8.2 Continuation Probability and Bigram Kneser-Ney

Consider the Shannon game: *"I can't see without my reading \_\_\_\_\_\_\_\_\_?"* **(L8 S4)**. In a typical corpus, *"Francisco"* may have a higher unigram frequency than *"glasses"*, yet *"Francisco"* is a terrible prediction after *"reading"* because *"Francisco"* almost exclusively follows *"San"* **(L8 S4)**. Because the lower-order unigram term matters *specifically when the bigram has not been seen*, we do not want raw word frequency ("how likely is $w$ overall?"), we want **continuation probability**: *how likely is $w$ to appear as a novel continuation across diverse contexts?* **(L8 S4)**.

Every unique bigram type $(w_{i-1}, w)$ was a novel continuation the first time it appeared. Therefore, **$P_{\text{CONTINUATION}}(w)$** is proportional to the number of distinct preceding word types $w_{i-1}$ that precede $w$, normalized by the total number of bigram types **(L8 S5–S6)**:

$$
P_{\text{CONTINUATION}}(w) = \frac{|\{w_{i-1} : c(w_{i-1}, w) > 0\}|}{|\{(w_{j-1}, w_j) : c(w_{j-1}, w_j) > 0\}|} = \frac{|\{w_{i-1} : c(w_{i-1}, w) > 0\}|}{\sum_{w'} |\{w'_{i-1} : c(w'_{i-1}, w') > 0\}|}
$$

A word like *Francisco* appearing in only one context (*San*) gets a very low continuation probability, whereas *glasses* appearing after many words gets a high one **(L8 S6)**.

Combining absolute discounting with continuation probability yields **Bigram Interpolated Kneser-Ney Smoothing** **(L8 S7)**:

$$
P_{\text{KN}}(w_i \mid w_{i-1}) = \frac{\max(c(w_{i-1}, w_i) - d, 0)}{c(w_{i-1})} + \lambda(w_{i-1}) P_{\text{CONTINUATION}}(w_i)
$$

where $\lambda(w_{i-1})$ is the normalizing constant equal to the total probability mass discounted from context $w_{i-1}$—namely, the normalized discount $d / c(w_{i-1})$ multiplied by the number of distinct word types that follow $w_{i-1}$ **(L8 S7)**:

$$
\lambda(w_{i-1}) = \frac{d}{c(w_{i-1})} |\{w : c(w_{i-1}, w) > 0\}|
$$

### 8.3 Recursive N-gram Formulation of Kneser-Ney

For general $n$-grams, **Interpolated Kneser-Ney** is defined recursively **(L8 S8)**:

$$
P_{\text{KN}}(w_i \mid w_{i-n+1}^{i-1}) = \frac{\max\bigl(c_{\text{KN}}(w_{i-n+1}^{i}) - d, 0\bigr)}{c_{\text{KN}}(w_{i-n+1}^{i-1})} + \lambda(w_{i-n+1}^{i-1}) P_{\text{KN}}(w_i \mid w_{i-n+2}^{i-1})
$$

where $c_{\text{KN}}(\cdot)$ uses raw corpus counts only at the highest $n$-gram order, and **continuation counts** (number of unique single-word contexts preceding $\cdot$) at all lower orders **(L8 S8)**:

$$
c_{\text{KN}}(\bullet) = \begin{cases} \text{count}(\bullet) & \text{for the highest order} \\ \text{continuationcount}(\bullet) & \text{for lower order} \end{cases}
$$

## 9. Supplementary — Python Implementation and Deeper Notes

> [!note] Supplementary — Why caching fails in speech recognition (L6 S9) and Good-Turing/Perplexity details
> - **Why caching fails in Automatic Speech Recognition (ASR) (L6 S9):** In ASR decoding, a hypothesis containing a misrecognized word (recognition error) gets added to the recent history; a cache LM then boosts that erroneous word's probability, causing the decoder to repeat the same mistake ("error propagation / positive feedback loop").
> - **Branching factor identity (L3 S7–S8):** Under information theory, perplexity equals $2^{H(P)}$ where $H(P) = -\sum_x P(x) \log_2 P(x)$ is entropy in bits. For the L3 S7 switchboard example ($3$ commands at $1/4$ each, plus $30{,}000$ names at $1/120{,}000$ each): $H = -3 \cdot \frac{1}{4}\log_2(1/4) - 30{,}000 \cdot \frac{1}{120{,}000}\log_2(1/120{,}000) \approx 1.5 + 4.218 = 5.718\text{ bits}$, giving $2^{5.718} \approx 52.64 \approx 53$.
> - **L5 S4 arithmetic note:** On L5 S4, $400 / 1{,}000{,}000$ is printed as `.004`, whereas exact arithmetic gives $0.0004$.
> - **L5 S6–S7 Berkeley Restaurant vocabulary size:** Dividing $(608+1)/(927+V) \approx 0.2566 \approx 0.26$ matches $V = 1{,}446$ (Jurafsky & Martin Ch. 3), giving reconstituted count $c^*(\text{want, to}) = 609 \times 927 / (927 + 1446) \approx 237.9 \approx 238$ and $c^*(\text{chinese, food}) = 83 \times 158 / (158 + 1446) \approx 8.18 \approx 8.2$.

```mermaid
flowchart TD
    A["Raw N-gram MLE (Zeros break test P and PP)"] --> B["Add-1 / Add-k (Distorts frequent counts)"]
    A --> C["Interpolation & Backoff (Mix/fallback to lower orders)"]
    A --> D["Good-Turing (Use N1 to estimate unseen; c* ≈ c - 0.75)"]
    D --> E["Absolute Discounting (Subtract fixed d)"]
    E --> F["Interpolated Kneser-Ney (Discount d + P_continuation)"]
    C --> F
    C --> G["Stupid Backoff (Unnormalized 0.4 scale for web scale)"]
```

> [!example] Supplementary — Stdlib Python: Bigram MLE, Laplace, Perplexity, and Interpolated Kneser-Ney
> The script below builds bigram MLE, Add-1 (Laplace), and Interpolated Kneser-Ney models on a small toy corpus extending the Dr. Seuss sentences with the *San Francisco* vs. *reading glasses* distinction, verifies probability normalization ($\sum_w P(w \mid w_{i-1}) = 1$), compares `P_continuation`, and computes sentence perplexity.

```python
import math
from collections import Counter, defaultdict

train_sentences = [
    "<s> i am sam </s>",
    "<s> sam i am </s>",
    "<s> i do not like green eggs and ham </s>",
    "<s> we visited san francisco </s>",
    "<s> they love san francisco </s>",
    "<s> she lives in san francisco </s>",
    "<s> i need reading glasses </s>",
    "<s> he bought new glasses </s>",
]

tokens_list = [s.split() for s in train_sentences]
unigram = Counter(w for sent in tokens_list for w in sent)
bigram = Counter((sent[i - 1], sent[i]) for sent in tokens_list for i in range(1, len(sent)))
vocab = sorted(unigram.keys())
V = len(vocab)

def p_mle(prev_w, w):
    return bigram[(prev_w, w)] / unigram[prev_w] if unigram[prev_w] > 0 else 0.0

def p_laplace(prev_w, w):
    return (bigram[(prev_w, w)] + 1) / (unigram[prev_w] + V)

preceding_types = defaultdict(set)
following_types = defaultdict(set)
for w_prev, w in bigram:
    preceding_types[w].add(w_prev)
    following_types[w_prev].add(w)
total_bigram_types = len(bigram)

def p_continuation(w):
    return len(preceding_types[w]) / total_bigram_types

def p_kneser_ney(prev_w, w, d=0.75):
    c_prev = unigram[prev_w]
    if c_prev == 0:
        return p_continuation(w)
    discounted = max(bigram[(prev_w, w)] - d, 0.0) / c_prev
    lam = (d / c_prev) * len(following_types[prev_w])
    return discounted + lam * p_continuation(w)

def perplexity(sentence, prob_fn):
    words = sentence.split()
    log_prob = 0.0
    for i in range(1, len(words)):
        p = prob_fn(words[i - 1], words[i])
        if p == 0.0:
            return float("inf")
        log_prob += math.log(p)
    return math.exp(-log_prob / (len(words) - 1))

test_seen = "<s> i am sam </s>"
test_unseen = "<s> i like new glasses </s>"

print(f"V={V} bigram_types={total_bigram_types}")
print(f"SumCheck Laplace={sum(p_laplace('sam', w) for w in vocab):.4f} KN={sum(p_kneser_ney('sam', w) for w in vocab):.4f}")
print(f"P_MLE(i|<s>)={p_mle('<s>', 'i'):.4f} P_Laplace(i|<s>)={p_laplace('<s>', 'i'):.4f}")
print(f"francisco: c={unigram['francisco']} P_cont={p_continuation('francisco'):.4f}")
print(f"glasses:   c={unigram['glasses']} P_cont={p_continuation('glasses'):.4f}")
print(f"P_KN(francisco|reading)={p_kneser_ney('reading', 'francisco'):.4f} P_KN(glasses|reading)={p_kneser_ney('reading', 'glasses'):.4f}")
print(f"Seen PP:   MLE={perplexity(test_seen, p_mle):.2f} Laplace={perplexity(test_seen, p_laplace):.2f} KN={perplexity(test_seen, p_kneser_ney):.2f}")
print(f"Unseen PP: MLE={perplexity(test_unseen, p_mle)} Laplace={perplexity(test_unseen, p_laplace):.2f} KN={perplexity(test_unseen, p_kneser_ney):.2f}")
# V=27 bigram_types=35
# SumCheck Laplace=1.0000 KN=1.0000
# P_MLE(i|<s>)=0.3750 P_Laplace(i|<s>)=0.1143
# francisco: c=3 P_cont=0.0286
# glasses:   c=2 P_cont=0.0571
# P_KN(francisco|reading)=0.0214 P_KN(glasses|reading)=0.2929
# Seen PP:   MLE=2.15 Laplace=11.74 KN=3.97
# Unseen PP: MLE=inf Laplace=15.94 KN=8.58
```

## Common misconceptions and important distinctions

- **Backoff vs. Interpolation:** Backoff only consults lower-order models when the higher-order $N$-gram count is zero (or below a threshold), whereas interpolation *always* mixes higher- and lower-order models. Interpolation performs better in practice **(L6 S2)**.
- **Stupid Backoff $S(\cdot)$ is not a probability distribution:** Because Stupid Backoff does not discount higher-order relative frequencies before scaling backed-off orders by $0.4$, $\sum_w S(w \mid \text{context}) \neq 1$. It produces relative scores rather than normalized probabilities **(L6 S7)**.
- **Perplexity cannot be compared across different vocabularies or tokenizations:** Perplexity depends directly on the vocabulary and word segmentation (and `<UNK>` handling); furthermore, a low perplexity on an in-domain corpus does not guarantee good extrinsic accuracy if the real deployment domain shifts **(L3 S4, L4 S6)**.
- **Good-Turing $N_1$ vs. Kneser-Ney $P_{\text{CONTINUATION}}$:** Good-Turing uses the *number of types occurring once* ($N_1$) to reserve mass for unseen events, whereas Kneser-Ney replaces the lower-order unigram probability with *how many distinct left contexts* a word completes—preventing high-frequency single-context words like *Francisco* from dominating unseen contexts **(L7 S5, L8 S4–S6)**.
- **Add-1 smoothing for N-grams vs. classification:** While Laplace smoothing works adequately for Naive Bayes text classification (smaller feature spaces or fewer zeros per class), it ruins $N$-gram language models by massively distorting observed counts (e.g., shrinking `chinese food` from $82$ to $8.2$) **(L5 S8–S9)**.

## Summary

- Language models compute $P(W)$ via the chain rule and approximate long histories using $N$-gram Markov assumptions, trading off local accuracy against long-distance dependencies **(L1)**.
- MLE estimates $P(w_i \mid w_{i-1}) = c(w_{i-1}, w_i)/c(w_{i-1})$, computed in log space to prevent underflow and speed up scoring **(L2)**.
- Extrinsic evaluation is ideal but slow; perplexity $\text{PP}(W) = P(W)^{-1/N}$ serves as a fast intrinsic proxy representing the weighted equivalent branching factor **(L3)**.
- Unseen test $N$-grams (zeros) assign $0$ probability to test corpora and make perplexity undefined; smoothing steals mass from seen events to cover zeros **(L4–L5)**.
- Add-1 distorts counts too heavily; practical LMs rely on held-out linear interpolation, `<UNK>` for open vocabularies, Stupid Backoff at web scale, Good-Turing ($c^* \approx c - 0.75$), and recursive **Interpolated Kneser-Ney** using continuation probabilities **(L5–L8)**.

## Review questions

1. Why can we not simply estimate $P(w_n \mid w_1 \dots w_{n-1})$ directly from corpus counts without the Markov assumption?
2. What is the difference between a *structural zero* and a *contingent zero* in a bigram table? Give an example from the Berkeley Restaurant Corpus.
3. Explain why minimizing perplexity on a test set is mathematically identical to maximizing the probability of that test set. Why is perplexity sometimes a misleading metric?
4. Using reconstituted counts, explain why Add-1 (Laplace) smoothing is considered a "blunt instrument" for $N$-gram modeling.
5. In Kneser-Ney smoothing, why does *glasses* receive a higher continuation probability than *Francisco* even when *Francisco* has a higher raw unigram count? How does $\lambda(w_{i-1})$ ensure the bigram distribution sums to $1$?
6. Contrast **Stupid Backoff** with **Interpolated Kneser-Ney** in terms of probability normalization, computational cost, and target corpus scale.

> [!question]- Short answers
> 1. Because language is productive and there are far too many possible long sentences; almost any specific long prefix + word sequence will have count $0$ even in massive corpora **(L1 S7)**.
> 2. A structural zero is grammatically impossible (e.g., $P(\text{want} \mid \text{spend}) = 0$, two consecutive incompatible verbs), whereas a contingent zero is grammatically valid but absent from the finite training sample (e.g., $P(\text{food} \mid \text{to}) = 0$) **(L2 S8 + transcript)**.
> 3. Since $\text{PP}(W) = P(W)^{-1/N}$ with $N > 0$, $\text{PP}(W)$ is strictly decreasing in $P(W)$, so minimizing $\text{PP}(W)$ maximizes $P(W)$. However, perplexity can mislead when test data differs from training data or does not reflect downstream task errors **(L3 S4, S6)**.
> 4. Reconstituted count $c^* = \frac{(c+1)c(w_{i-1})}{c(w_{i-1})+V}$ shrinks high observed counts by $3\times$ to $10\times$ (e.g., `want to` $608 \rightarrow 238$, `chinese food` $82 \rightarrow 8.2$) because adding $1$ to every one of the $V$ possible next words transfers huge mass to unseen bigrams **(L5 S7–S9)**.
> 5. $P_{\text{CONTINUATION}}(w)$ counts distinct preceding word types $|\{w_{i-1} : c(w_{i-1}, w) > 0\}|$ normalized by all bigram types; *Francisco* mostly follows only *San*, while *glasses* follows many words (*reading*, *new*, etc.). Setting $\lambda(w_{i-1}) = \frac{d}{c(w_{i-1})}|\{w : c(w_{i-1}, w) > 0\}|$ equals the exact total probability mass subtracted from all observed continuations of $w_{i-1}$, so multiplying by $\sum_w P_{\text{CONTINUATION}}(w) = 1$ restores the sum to $1$ **(L8 S4–S7)**.
> 6. Kneser-Ney discounts counts and normalizes with $\lambda$ so probabilities sum to $1$, making it ideal for standard LMs and perplexity evaluation, though it requires storing continuation counts and type sets. Stupid Backoff skips discounting and multiplies lower orders by $0.4$, yielding unnormalized scores $S$ that are fast and effective at web scale **(L6 S7–S8, L8 S7)**.

## References

- Coursera NLP (Dan Jurafsky), Week 2 — Language Modeling (`slides 02-01-ngram Intro (local teaching source)` through `slides 02-01-adv Knes Ney Smooth (local teaching source)` and transcripts `4 - 1` through `4 - 8`; private course material, not published).
- Jurafsky, D., & Martin, J. H., *Speech and Language Processing*, Chapter 3 (*N-gram Language Models*).
- Brants, T., Popat, A. C., Xu, P., Och, F. J., & Dean, J. (2007). *Large language models in machine translation* (Stupid Backoff).
- Church, K. W., & Gale, W. A. (1991). *A comparison of the enhanced Good-Turing and deleted estimation methods for estimating probabilities of English bigrams*.
- Ney, H., Essen, U., & Kneser, R. (1995). *On the estimation of 'small' probabilities by leaving-one-out*.

Back to [[Library/natural-language-processing/coursera/index|Natural Language Processing Coursera]] · [[Library/natural-language-processing/index|Natural Language Processing]].
