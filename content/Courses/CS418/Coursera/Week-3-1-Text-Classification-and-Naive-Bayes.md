---
title: "Coursera 3.1 — Text Classification and Naive Bayes"
note_id: cs418-coursera-3-1
lang: en
type: lecture
course: CS418
semester: 2026-2027-HK1
lecture: "C3.1"
order: 31
sources:
  - "coursera/[3-1]Week 3 -Text Classification and Naive Bayes/1. What is Text Classification/slides_03-01-taskTextClass.pdf (slides 1–12) & transcript"
  - "coursera/[3-1]Week 3 -Text Classification and Naive Bayes/2. Naive Bayes/slides_03-01-NaiveBayes.pdf (slides 1–8) & transcript"
  - "coursera/[3-1]Week 3 -Text Classification and Naive Bayes/3. Formalizing the Naive Bayes Classifier/slides_03-01-FormalizingNB.pdf (slides 1–9) & transcript"
  - "coursera/[3-1]Week 3 -Text Classification and Naive Bayes/4. Naive Bayes - Learning/slides_03-01-NBLearning.pdf (slides 1–8)"
  - "coursera/[3-1]Week 3 -Text Classification and Naive Bayes/5. Naive Bayes - Relationship to Language Modeling/slides_03-01-NBRelationLM.pdf (slides 1–6) & transcript"
  - "coursera/[3-1]Week 3 -Text Classification and Naive Bayes/6. Multinomial Naive Bayes - A Worked Example/slides_03-01-MultinomNBexample.pdf (slides 1–5)"
  - "coursera/[3-1]Week 3 -Text Classification and Naive Bayes/7. Precision, Recall, and the F measure/slides_03-01-precisionRecallFmeasure.pdf (slides 1–5) & transcript"
  - "coursera/[3-1]Week 3 -Text Classification and Naive Bayes/8. Text Classification - Evaluation/slides_03-01-textClassEval.pdf (slides 1–11) & transcript"
  - "coursera/[3-1]Week 3 -Text Classification and Naive Bayes/9. Practical Issues in Text Classification/slides_03-01-textClassPractical.pdf (slides 1–11)"
reading: "Manning, Raghavan, & Schütze, Introduction to Information Retrieval, Chapters 13–15 (§8.3, §13.2.1, §13.3, §14.5, §15.2.4, §15.3)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs418, coursera, nlp, text-classification, naive-bayes, evaluation, lecture]
publish: true
---

> [!info] How to read this note
> **Source.** Stanford Coursera NLP Week 3, Module 3.1 (*Text Classification and Naïve Bayes*, taught by Dan Jurafsky), spanning nine sub-lessons (`L1`–`L9`) and their slide decks (`slides_03-01-*.pdf`) plus available transcripts (`L1`–`L3`, `L5`, `L7`, `L8`). Citations such as **(L6 S2)** refer to Lesson 6, Slide 2.
> **Original vs. supplementary.** Normal paragraphs restate the lecture slides and spoken explanations with inline slide references. Blocks titled **Supplementary** contain extra derivations, clarifications, and runnable Python implementations added for study; they are not part of the slides.
> **Review status.** Generated from the slides and transcripts, and not yet reviewed by the note owner.

## Overview

This module introduces **text classification**—assigning documents to predefined categories—and develops **Multinomial Naïve Bayes** as a foundational probabilistic classifier **(L1–L6)**. It connects Naïve Bayes to unigram language modeling **(L5)**, works through parameter estimation with Laplace smoothing **(L4, L6)**, formalizes evaluation via precision, recall, $F$-measure, confusion matrices, and macro/micro-averaging **(L7–L8)**, and concludes with practical engineering choices across data scales and log-space arithmetic **(L9)**.

**Learning objectives.** After studying this module you should be able to:

- Formulate text classification as supervised learning from labeled documents to a fixed class set $C = \{c_1, \dots, c_J\}$, and contrast hand-coded rules with statistical classifiers **(L1)**.
- Derive the Multinomial Naïve Bayes decision rule from Bayes' rule, the bag-of-words representation, and conditional feature independence **(L2–L3)**.
- Estimate class priors and word likelihoods using maximum likelihood and Laplace (add-1 / add-$\alpha$) smoothing, including handling unknown words and preventing underflow in log space **(L4, L6, L9)**.
- Explain why each Multinomial Naïve Bayes class behaves as a class-conditioned unigram language model **(L5)**.
- Evaluate single-label and multi-label classifiers using contingency tables, precision, recall, $F_\beta$ / $F_1$, confusion matrices, macro- vs. micro-averaging, development sets, and cross-validation **(L7–L8)**.
- Choose appropriate modeling and feature-engineering strategies across zero-data, low-data, medium-data, and huge-data regimes **(L9)**.

## 1. The Task of Text Classification (L1)

### 1.1 Motivating Applications

Text classification assigns a categorical label to a piece of text across diverse NLP tasks **(L1 S2–S7)**:

- **Spam detection:** Identifying unsolicited or phishing emails from surface and structural cues—for example, typos (`"Greats News!"`), unusual punctuation in headers (`"Important notice!"`), undisclosed recipient lists (`undisclosed-recipients:;`), non-matching external links (`123contactform.com` rather than a university domain), and generic promotional wording (`"exciting"`) **(L1 S2, transcript)**.
- **Authorship attribution:** Determining who wrote an anonymous or disputed text. Historically, 12 of the 1787–1788 *Federalist Papers* (written by Jay, Madison, and Hamilton to urge New York to ratify the U.S. Constitution) had disputed authorship; Mosteller and Wallace (1963) resolved them between James Madison and Alexander Hamilton using Bayesian methods that helped inspire Naïve Bayes **(L1 S3, transcript)**.
- **Gender and age identification:** Predicting demographic traits from stylistic distributions—for instance, Argamon et al. (2003) showed that female authors tend to use more pronouns (e.g., *she*, *her*) whereas male authors tend to use more determiners, noun phrases, and factual copula constructions, distinguishing passages by Anthony Grey and Margaret Drabble **(L1 S4, transcript)**.
- **Sentiment analysis:** Classifying movie or product reviews as positive or negative based on evaluative phrases such as *"unbelievably disappointing"* or *"pathetic ... worst"* (negative) versus *"Full of zany characters and richly applied satire"* or *"greatest screwball comedy ever filmed"* (positive) **(L1 S5, transcript)**.
- **Subject and topic categorization:** Automatically indexing scientific articles (such as MEDLINE papers) into controlled taxonomies like the **MeSH Subject Category Hierarchy** (*Antagonists and Inhibitors*, *Blood Supply*, *Chemistry*, *Drug Therapy*, *Embryology*, *Epidemiology*, etc.) **(L1 S6)**, as well as **language identification** **(L1 S7)**.

### 1.2 Formal Definition and Approaches

Formally, text classification takes **(L1 S8)**:

- **Input:** a document $d$ and a fixed set of classes $C = \{c_1, c_2, \dots, c_J\}$.
- **Output:** a predicted class $c \in C$.

Two main paradigms exist **(L1 S9–S11)**:

1. **Hand-coded rules:** Boolean combinations of words or metadata features, e.g., `spam: black-list-address OR ("dollars" AND "have been selected")` **(L1 S9)**. Expert-refined rules can achieve high accuracy, but writing and maintaining them is expensive **(L1 S9)**.
2. **Supervised machine learning:** Given $d$, $C$, and a training set of $m$ hand-labeled documents $\langle d_1, c_1 \rangle, \dots, \langle d_m, c_m \rangle$, learn a classifier function $\gamma : d \to c$ **(L1 S10)**. Common classifiers include Naïve Bayes, logistic regression, support-vector machines (SVMs), and $k$-nearest neighbors ($k$NN) **(L1 S11)**.

## 2. Naive Bayes Intuition and Formalization (L2–L3)

### 2.1 The Bag-of-Words Representation

The Naïve Bayes classifier combines Bayes' rule with a simple document representation called **bag of words** **(L2 S2)**. Given a review such as *"I love this movie! It's sweet, but with satirical humor..."*, we may retain all words or a subset of indicative words (e.g., `love`, `sweet`, `satirical`, `great`, `fun`, `whimsical`, `romantic`, `laughing`, `recommend`, `several`, `happy`, `again`) **(L2 S3–S5, transcript)**.

Crucially, the bag-of-words model discards word order, syntax, formatting, and typography, representing the document solely as a map of word types to occurrence counts (e.g., `great: 2`, `love: 2`, `recommend: 1`, `laugh: 1`, `happy: 1`) **(L2 S6, transcript)**. For topic classification, overlapping counts between a test document (`parser`, `language`, `label`, `translation`) and class vocabularies steer $\gamma(d)$ toward `NLP` rather than `Machine Learning`, `Garbage Collection`, `Planning`, or `GUI` **(L2 S7)**.

### 2.2 Bayes' Rule and Maximum A Posteriori (MAP) Classification

For a document $d$ and candidate class $c$, Bayes' rule gives the posterior probability **(L3 S2)**:

$$P(c \mid d) = \frac{P(d \mid c) P(c)}{P(d)}$$

We choose the **maximum a posteriori (MAP)** class $c_{\text{MAP}}$, i.e., the most probable class given $d$ **(L3 S3)**:

$$c_{\text{MAP}} = \arg\max_{c \in C} P(c \mid d) = \arg\max_{c \in C} \frac{P(d \mid c) P(c)}{P(d)} = \arg\max_{c \in C} P(d \mid c) P(c)$$

Dropping the denominator $P(d)$ is valid because $d$ is fixed when comparing across all classes $c \in C$, so $P(d)$ is a constant scaling factor **(L3 S3, transcript)**. Here $P(d \mid c)$ is the **likelihood** and $P(c)$ is the **prior** probability of class $c$ **(L3 S3, transcript)**.

Representing document $d$ as a sequence of features $x_1, x_2, \dots, x_n$ yields **(L3 S4)**:

$$c_{\text{MAP}} = \arg\max_{c \in C} P(x_1, x_2, \dots, x_n \mid c) P(c)$$

While class priors $P(c)$ are easy to estimate from relative class frequencies in a corpus, the joint likelihood $P(x_1, \dots, x_n \mid c)$ requires $O(|X|^n \cdot |C|)$ parameters—far too many to estimate reliably without an astronomically large training set **(L3 S5)**.

### 2.3 Multinomial Naïve Bayes Independence Assumptions

To make likelihood estimation tractable, **Multinomial Naïve Bayes** introduces two simplifying (and strictly speaking, false) assumptions **(L3 S6, transcript)**:

1. **Bag of Words assumption:** Word position in the document does not matter (whether a word occurs at position 1 or position 150).
2. **Conditional Independence:** Feature probabilities $P(x_i \mid c_j)$ are mutually independent given the class $c$:

$$P(x_1, \dots, x_n \mid c) = P(x_1 \mid c) \cdot P(x_2 \mid c) \cdot P(x_3 \mid c) \cdots P(x_n \mid c)$$

Substituting this factorization into the MAP decision rule gives the **Multinomial Naïve Bayes classifier** over all word positions $i \in \text{positions}$ in the test document **(L3 S7–S8)**:

$$c_{\text{NB}} = \arg\max_{c_j \in C} P(c_j) \prod_{i \in \text{positions}} P(x_i \mid c_j)$$

> [!note] Supplementary — Multinomial vs. Bernoulli Naïve Bayes
> The slides specifically formalize **Multinomial Naïve Bayes** (IIR §13.2), where each token position $i$ in the document contributes a factor $P(x_i \mid c_j)$—equivalently, word type $w$ appearing $f_w$ times contributes $P(w \mid c_j)^{f_w}$, and word probabilities $\sum_{w \in V} P(w \mid c_j) = 1$ form a multinomial distribution over the vocabulary. By contrast, *Bernoulli Naïve Bayes* (IIR §13.3) uses binary presence/absence indicators per vocabulary word and explicitly penalizes absent words via $(1 - P(w \mid c_j))$.

## 3. Learning Parameters and Smoothing (L4)

### 3.1 Maximum Likelihood Estimates (MLE) and Mega-Documents

A first attempt at learning parameters uses **maximum likelihood estimation (MLE)** via corpus relative frequencies **(L4 S2–S3)**:

$$\hat{P}(c_j) = \frac{\text{doccount}(C = c_j)}{N_{\text{doc}}}, \qquad \hat{P}(w_i \mid c_j) = \frac{\text{count}(w_i, c_j)}{\sum_{w \in V} \text{count}(w, c_j)}$$

Operationally, for each class $c_j$, we concatenate all training documents of class $c_j$ into a single **mega-document** $\text{Text}_j$ and compute the fraction of tokens in $\text{Text}_j$ equal to $w_i$ **(L4 S3)**.

### 3.2 The Zero-Probability Problem and Laplace Smoothing

If a word such as `"fantastic"` never appears in training documents labeled `positive`, its MLE likelihood is zero **(L4 S4)**:

$$\hat{P}(\text{"fantastic"} \mid \text{positive}) = \frac{\text{count}(\text{"fantastic"}, \text{positive})}{\sum_{w \in V} \text{count}(w, \text{positive})} = 0$$

Because the classifier multiplies conditional probabilities, a single zero wipes out the entire product $\hat{P}(c) \prod_i \hat{P}(x_i \mid c) = 0$—**zero probabilities cannot be conditioned away, regardless of all other evidence** **(L4 S4)**.

**Laplace (add-1) smoothing** solves this by adding $1$ to every vocabulary word's count **(L4 S5)**:

$$\hat{P}(w_i \mid c) = \frac{\text{count}(w_i, c) + 1}{\sum_{w \in V} (\text{count}(w, c) + 1)} = \frac{\text{count}(w_i, c) + 1}{\left(\sum_{w \in V} \text{count}(w, c)\right) + |V|}$$

More generally, with smoothing parameter $\alpha > 0$, the complete **Multinomial Naïve Bayes learning procedure** is **(L4 S6)**:

1. Extract the vocabulary $V$ from the training corpus.
2. For each class $c_j \in C$:
   - Collect $\text{docs}_j \leftarrow$ all training documents with class $c_j$, and estimate $P(c_j) \leftarrow \frac{|\text{docs}_j|}{N_{\text{doc}}}$.
   - Concatenate $\text{docs}_j$ into a single mega-document $\text{Text}_j$ of total token length $n = \sum_{w \in V} \text{count}(w, c_j)$.
   - For each word $w_k \in V$ with count $n_k$ in $\text{Text}_j$, estimate:

$$P(w_k \mid c_j) \leftarrow \frac{n_k + \alpha}{n + \alpha |V|}$$

### 3.3 Handling Unknown Words

To assign a nonzero probability to out-of-vocabulary (unknown) test words, one approach reserves an extra token $w_u$ ("unknown word") in the vocabulary with training count $0$, increasing the vocabulary denominator from $|V|$ to $|V| + 1$ **(L4 S7)**:

$$\hat{P}(w_u \mid c) = \frac{\text{count}(w_u, c) + 1}{\left(\sum_{w \in V} \text{count}(w, c)\right) + |V| + 1} = \frac{1}{\left(\sum_{w \in V} \text{count}(w, c)\right) + |V| + 1}$$

> [!note] Supplementary — Two Conventions for Unknown Words at Test Time
> Slide **(L4 S7)** models an explicit unknown word $w_u$ (written compactly on the slide as $|V+1|$ in the denominator, meaning $|V|+1$). In standard Multinomial Naïve Bayes text classification implementations—such as the worked example in **(L6 S2)** and Manning, Raghavan, & Schütze §13.2—unknown words appearing in the test document that are not in the training vocabulary $V$ are simply **ignored** (dropped from the product), because any constant factor assigned identically to a word absent from all classes cancels in $\arg\max$ unless class total lengths $n_c$ differ. When class mega-document lengths $n_c$ differ, including $w_u$ slightly favors shorter classes (smaller denominator $n_c + |V| + 1$).

## 4. Relationship to Language Modeling and Worked Example (L5–L6)

### 4.1 Each Class as a Unigram Language Model

From a generative perspective, Multinomial Naïve Bayes models a class node (e.g., $c = \text{China}$) that independently emits each word token $X_1 = \text{Shanghai}, X_2 = \text{and}, X_3 = \text{Shenzhen}, X_4 = \text{issue}, X_5 = \text{bonds}$ **(L5 S2)**. While Naïve Bayes classifiers in general can incorporate arbitrary features (URLs, email headers, dictionaries, network features), when they use **only word features** and **all words** in the text, **each class is mathematically identical to a unigram language model** conditioned on the class **(L5 S3–S4)**:

$$P(s \mid c) = \prod_{\text{word} \in s} P(\text{word} \mid c)$$

For the test sentence $s = \text{"I love this fun film"}$, comparing two class-conditioned unigram models **(L5 S4–S5)**:

- Under `pos`: $P(\text{I}|\text{pos})=0.1,\ P(\text{love}|\text{pos})=0.1,\ P(\text{this}|\text{pos})=0.01,\ P(\text{fun}|\text{pos})=0.05,\ P(\text{film}|\text{pos})=0.1 \implies P(s \mid \text{pos}) = 0.0000005$.
- Under `neg`: $P(\text{I}|\text{neg})=0.2,\ P(\text{love}|\text{neg})=0.001,\ P(\text{this}|\text{neg})=0.01,\ P(\text{fun}|\text{neg})=0.005,\ P(\text{film}|\text{neg})=0.1 \implies P(s \mid \text{neg}) = 10^{-9}$.

Thus $P(s \mid \text{pos}) > P(s \mid \text{neg})$, so the classifier selects the language model (`pos`) that assigns higher likelihood (combined with prior) to the sentence **(L5 S5, transcript)**.

### 4.2 Worked Example: China (`c`) vs. Japan (`j`)

Consider the 4-document training corpus and test document $d_5$ with add-1 smoothing **(L6 S2)**:

| Split | Doc | Words | Class |
| :--- | :--- | :--- | :--- |
| Training | $d_1$ | `Chinese Beijing Chinese` | `c` |
| Training | $d_2$ | `Chinese Chinese Shanghai` | `c` |
| Training | $d_3$ | `Chinese Macao` | `c` |
| Training | $d_4$ | `Tokyo Japan Chinese` | `j` |
| Test | $d_5$ | `Chinese Chinese Chinese Tokyo Japan` | `?` |

Step-by-step computation **(L6 S2)**:

1. **Vocabulary:** $V = \{\text{Chinese}, \text{Beijing}, \text{Shanghai}, \text{Macao}, \text{Tokyo}, \text{Japan}\}$, so $|V| = 6$.
2. **Priors:** $N = 4$, with $\hat{P}(c) = \frac{3}{4}$ and $\hat{P}(j) = \frac{1}{4}$.
3. **Total tokens per class:** $\text{count}(c) = 3 + 3 + 2 = 8$; $\text{count}(j) = 3$.
4. **Conditional probabilities (for words appearing in $d_5$):**
   - $\hat{P}(\text{Chinese} \mid c) = \frac{5 + 1}{8 + 6} = \frac{6}{14} = \frac{3}{7}$, $\quad \hat{P}(\text{Tokyo} \mid c) = \frac{0 + 1}{8 + 6} = \frac{1}{14}$, $\quad \hat{P}(\text{Japan} \mid c) = \frac{0 + 1}{8 + 6} = \frac{1}{14}$.
   - $\hat{P}(\text{Chinese} \mid j) = \frac{1 + 1}{3 + 6} = \frac{2}{9}$, $\quad \hat{P}(\text{Tokyo} \mid j) = \frac{1 + 1}{3 + 6} = \frac{2}{9}$, $\quad \hat{P}(\text{Japan} \mid j) = \frac{1 + 1}{3 + 6} = \frac{2}{9}$.
5. **Posterior scores for $d_5$:**

$$P(c \mid d_5) \propto \frac{3}{4} \cdot \left(\frac{3}{7}\right)^3 \cdot \frac{1}{14} \cdot \frac{1}{14} \approx 0.000301, \qquad P(j \mid d_5) \propto \frac{1}{4} \cdot \left(\frac{2}{9}\right)^3 \cdot \frac{2}{9} \cdot \frac{2}{9} \approx 0.000135$$

Since $0.000301 > 0.000135$, the classifier predicts class **`c`** (China) **(L6 S2)**.

### 4.3 Spam Filtering and Strengths of Naïve Bayes

In real-world spam filtering (e.g., Apache **SpamAssassin**), Naïve Bayes combines rich engineered features beyond raw unigrams: mentions of `"Generic Viagra"`, `"Online Pharmacy"`, `"millions of (dollar)"` patterns, phrases like `"impress ... girl"`, `From:` addresses starting with many digits, all-caps subjects, HTML with low text-to-image ratio, `"One hundred percent guaranteed"`, unsubscribe claims, and `"Prestigious Non-Accredited Universities"` **(L6 S3)**.

Overall, **Naïve Bayes is "not so naïve"** **(L6 S4)**:

- **Speed and memory:** Very fast training and inference with low storage requirements.
- **Robustness to irrelevant features:** Irrelevant features cancel out across classes without degrading predictions.
- **Many equally important features:** Performs well when evidence is spread across hundreds of weak cues—unlike decision trees, which suffer from data *fragmentation* when data is scarce.
- **Optimality:** Equals the Bayes Optimal Classifier if conditional independence actually holds.
- **Dependable baseline:** Serves as a strong baseline for text classification, though discriminative classifiers often achieve higher accuracy when sufficient data is available.

## 5. Precision, Recall, and the F-Measure (L7)

### 5.1 The 2-by-2 Contingency Table and Limits of Accuracy

Evaluation of a binary decision begins with the 2-by-2 contingency table **(L7 S2)**:

| System \ Truth | Correct (Positive) | Not correct (Negative) |
| :--- | :---: | :---: |
| **Selected (Predicted Positive)** | $tp$ (true positive) | $fp$ (false positive) |
| **Not selected (Predicted Negative)** | $fn$ (false negative) | $tn$ (true negative) |

When positive and negative classes are roughly balanced, **accuracy** $= \frac{tp + tn}{tp + fp + fn + tn}$ is informative **(L7 transcript)**. However, for rare classes it breaks down completely **(L7 transcript)**:

- Suppose we detect shoe-brand mentions in a $100{,}000$-word sample containing only $10$ true shoe-brand tokens and $99{,}990$ non-brand tokens.
- A trivial classifier that outputs `false` for every token yields $tp = 0, fn = 10, fp = 0, tn = 99{,}990$, achieving $\frac{99{,}990}{100{,}000} = 99.99\%$ accuracy while finding **zero** shoe brands.

### 5.2 Precision, Recall, and Their Tradeoff

To focus on detecting the positive items while ignoring $tn$, we use **(L7 S3, transcript)**:

$$\text{Precision} (P) = \frac{tp}{tp + fp} \quad (\text{fraction of selected items that are correct})$$

$$\text{Recall} (R) = \frac{tp}{tp + fn} \quad (\text{fraction of correct items that are selected})$$

In the shoe-brand example, the trivial `return false` baseline has $\text{Recall} = 0$ **(L7 transcript)**. Revising the classifier to return 40 candidate tokens that capture 8 of the 10 true mentions ($tp = 8, fp = 32, fn = 2$) raises Recall to $8/10 = 80\%$ at the cost of lowering Precision to $8/40 = 20\%$ **(L7 transcript)**. Different applications choose different operating points along this tradeoff: legal discovery demands high **recall** to avoid missing relevant evidence, whereas web search snippets shown to users prioritize high **precision** **(L7 transcript)**.

### 5.3 The Combined F-Measure

To compare systems with a single scalar combining precision and recall, we use the **$F$-measure**, defined as the weighted harmonic mean of $P$ and $R$ (IIR §8.3) **(L7 S4)**:

$$F = \frac{1}{\alpha \frac{1}{P} + (1 - \alpha)\frac{1}{R}} = \frac{(\beta^2 + 1) P R}{\beta^2 P + R}$$

Because the harmonic mean is a **conservative average** (lying closer to $\min(P, R)$ than either the arithmetic or geometric mean), a system cannot score high $F$ by excelling at one metric while neglecting the other **(L7 S4, transcript)**. Setting $\beta = 1$ (equivalently $\alpha = \frac{1}{2}$) yields the standard balanced **$F_1$ measure** **(L7 S4)**:

$$F_1 = \frac{2 P R}{P + R}$$

> [!note] Supplementary — Relating $\alpha$ and $\beta$ in the $F$-Measure
> From $F = \frac{1}{\alpha / P + (1 - \alpha)/R} = \frac{PR}{\alpha R + (1 - \alpha)P}$, divide numerator and denominator by $(1 - \alpha)$ and define $\beta^2 = \frac{1 - \alpha}{\alpha}$ (so $\alpha = \frac{1}{\beta^2 + 1}$ and $1 - \alpha = \frac{\beta^2}{\beta^2 + 1}$). Substituting gives $F = \frac{(\beta^2 + 1)PR}{\beta^2 P + R}$: $\beta > 1$ weights recall more heavily, $\beta < 1$ weights precision more heavily, and $\beta = 1 \iff \alpha = \frac{1}{2}$ yields $F_1$.

## 6. Multi-Class Evaluation and Experimental Methodology (L8)

### 6.1 Multi-Label vs. Multi-Class Formulations

Beyond binary classification, problems with $|C| > 2$ classes fall into two paradigms (IIR §14.5) **(L8 S2–S3)**:

- **Any-of (multi-value / multi-label) classification:** A document may belong to $0$, $1$, or $>1$ classes. We train one binary classifier $\gamma_c$ per class $c \in C$ (distinguishing $c$ from all other $c' \in C$) and assign $d$ to every class for which $\gamma_c(d) = \text{true}$ **(L8 S2)**.
- **One-of (multinomial / multi-class) classification:** Classes are mutually exclusive (each document belongs to exactly one class). We evaluate each $\gamma_c$ on $d$ and assign $d$ to the single class with the maximum score **(L8 S3)**.

### 6.2 Reuters-21578 and Confusion Matrices

A classic benchmark is **Reuters-21578** (IIR §15.2.4): $21{,}578$ documents (averaging $\sim 90$ word types and $\sim 200$ tokens), with the ModApte/Lewis split ($9{,}603$ training, $3{,}299$ test articles) across $118$ multi-label categories (averaging $1.24$ classes per labeled document) **(L8 S4–S5)**. Its class distribution is heavily skewed—only ~10 of the 118 categories are large, led by *Earn* ($2877$ train, $1087$ test) and *Acquisitions* ($1650$, $179$), down to *Corn* ($182$, $56$) **(L8 S4)**.

For one-of classification, a **confusion matrix** $c$ records how many documents with true class $i$ were assigned to class $j$ (entry $c_{ij}$), such as $c_{3,2} = 90$ true `wheat` documents misclassified as `poultry` **(L8 S6)**. Per-class measures and overall accuracy follow directly from row sums, column sums, and the diagonal **(L8 S7)**:

$$\text{Recall}_i = \frac{c_{ii}}{\sum_j c_{ij}}, \qquad \text{Precision}_i = \frac{c_{ii}}{\sum_j c_{ji}}, \qquad \text{Accuracy} = \frac{\sum_i c_{ii}}{\sum_j \sum_i c_{ij}}$$

### 6.3 Macro-Averaging vs. Micro-Averaging

When aggregating precision, recall, or $F_1$ across multiple classes into one number **(L8 S8–S9)**:

- **Macroaveraging:** Compute the metric separately for each class, then take the unweighted arithmetic mean across classes. Every class contributes equally, regardless of size.
- **Microaveraging:** Sum $tp$, $fp$, $fn$, and $tn$ across all classes into a single pooled contingency table, then compute the metric once from the pooled counts. Every decision contributes equally, so common classes dominate.

In the two-class lecture example **(L8 S9)**:

| Metric / Counts | Class 1 (rare positive) | Class 2 (common positive) | Micro Ave. Table (summed) |
| :--- | :---: | :---: | :---: |
| Classifier `yes` / Truth `yes` ($tp$) | $10$ | $90$ | $100$ |
| Classifier `yes` / Truth `no` ($fp$) | $10$ | $10$ | $20$ |
| Classifier `no` / Truth `yes` ($fn$) | $10$ | $10$ | $20$ |
| Classifier `no` / Truth `no` ($tn$) | $970$ | $890$ | $1860$ |
| **Precision** | $10 / 20 = 0.50$ | $90 / 100 = 0.90$ | $100 / 120 \approx 0.833$ |

Thus **macroaveraged precision** $= \frac{0.5 + 0.9}{2} = 0.70$, whereas **microaveraged precision** $= \frac{100}{120} \approx 0.83$ (dominated by Class 2) **(L8 S9)**.

### 6.4 Development Sets and Cross-Validation

Proper evaluation partitions data into **(L8 S10)**:

1. **Training set:** used to learn model parameters.
2. **Development test set (dev set):** used iteratively during development to find bugs, engineer features, and tune hyperparameters.
3. **Unseen test set:** held out until development is finished to avoid overfitting ("tuning to the test set") and yield an unbiased, conservative performance estimate.

When datasets are small or potentially unrepresentative, **cross-validation** splits the non-test data into multiple Train / Dev folds, evaluates on each Dev fold, and pools results across folds—while still keeping the final unseen test set isolated **(L8 S10, transcript)**.

## 7. Practical Issues in Text Classification (L9)

### 7.1 Choosing a Classifier by Data Regime

In practice, the right method depends heavily on how much labeled data is available (IIR §15.3.1) **(L9 S2–S8)**:

- **No training data:** Write manual rules (e.g., `If (wheat or grain) and not (whole or bread) then Categorize as grain`) and tune them on development data (~2 days per class) **(L9 S3)**.
- **Very little data:** Use **Naïve Bayes**, which is a **high-bias** algorithm that converges faster with tiny datasets (Ng & Jordan 2002); collect more labeled data; or apply semi-supervised methods such as bootstrapping and Expectation-Maximization (EM) over unlabeled documents **(L9 S4)**.
- **Reasonable amount of data:** Train discriminative classifiers such as **SVMs** or **regularized logistic regression**, or **decision trees** if stakeholders need user-interpretable rules for quick manual edits **(L9 S5)**.
- **Huge amount of data:** SVMs (training time) and $k$NN (test time) can become computationally prohibitive, whereas regularized logistic regression scales better and **Naïve Bayes comes back into its own** due to linear-time training and classification **(L9 S6)**. Moreover, Banko and Brill (2001) showed on confusion-set spelling correction across $0.1$M to $1{,}000$M words that **with enough data, choice of classifier matters far less than corpus size** **(L9 S7)**.
- **Hybrid deployment:** Real-world production pipelines typically combine automatic classification with **manual human review** of uncertain, difficult, or novel cases **(L9 S8)**.

### 7.2 Log-Space Computation and Feature Engineering

Multiplying many small word probabilities $P(x_i \mid c_j)$ causes **floating-point underflow** **(L9 S9)**. Because $\log(xy) = \log(x) + \log(y)$ and $\log$ is strictly monotonic, we sum log probabilities instead **(L9 S9)**:

$$c_{\text{NB}} = \arg\max_{c_j \in C} \left[ \log P(c_j) + \sum_{i \in \text{positions}} \log P(x_i \mid c_j) \right]$$

In log space, Multinomial Naïve Bayes is simply choosing the maximum of a **sum of weights** (a linear model in word counts) **(L9 S9)**.

Finally, domain-specific tuning can noticeably boost real-world accuracy (IIR §15.3.2) **(L9 S10)**:

- Collapse equivalence classes such as part numbers or chemical formulas (whereas **stemming generally does not help**).
- **Upweight** structurally prominent words by counting them as if they occurred multiple times (e.g., twice): title words (Cohen & Singer 1996), first sentences of paragraphs (Murata 1999), and sentences containing title words (Ko et al. 2002) **(L9 S10)**.

## 8. Supplementary — Runnable Multinomial Naïve Bayes & Evaluation Script

The Python standard-library implementation below builds a Multinomial Naïve Bayes classifier with add-$\alpha$ smoothing, evaluates it in both probability space and log space on the worked example from **(L6 S2)**, and computes per-class, macro-averaged, and micro-averaged precision, recall, and $F_1$ on the evaluation tables from **(L8 S9)**.

> [!example] Supplementary — Worked Example and Macro/Micro Metrics in Python
> ```python
> import math
> from collections import Counter, defaultdict
> 
> 
> class MultinomialNB:
>     def __init__(self, alpha: float = 1.0) -> None:
>         self.alpha = alpha
>         self.classes: list[str] = []
>         self.vocab: set[str] = set()
>         self.priors: dict[str, float] = {}
>         self.word_counts: dict[str, Counter[str]] = defaultdict(Counter)
>         self.total_tokens: dict[str, int] = defaultdict(int)
> 
>     def fit(self, docs: list[tuple[list[str], str]]) -> None:
>         doc_counts: Counter[str] = Counter()
>         for tokens, label in docs:
>             doc_counts[label] += 1
>             self.word_counts[label].update(tokens)
>             self.total_tokens[label] += len(tokens)
>             self.vocab.update(tokens)
>         self.classes = sorted(doc_counts)
>         n_docs = len(docs)
>         self.priors = {c: doc_counts[c] / n_docs for c in self.classes}
> 
>     def cond_prob(self, word: str, label: str) -> float:
>         num = self.word_counts[label][word] + self.alpha
>         den = self.total_tokens[label] + self.alpha * len(self.vocab)
>         return num / den
> 
>     def predict_scores(self, tokens: list[str]) -> tuple[dict[str, float], dict[str, float]]:
>         prob_scores: dict[str, float] = {}
>         log_scores: dict[str, float] = {}
>         for c in self.classes:
>             p = self.priors[c]
>             lp = math.log(p)
>             for w in tokens:
>                 if w in self.vocab:
>                     pw = self.cond_prob(w, c)
>                     p *= pw
>                     lp += math.log(pw)
>             prob_scores[c] = p
>             log_scores[c] = lp
>         return prob_scores, log_scores
> 
> 
> def prf1(tp: int, fp: int, fn: int) -> tuple[float, float, float]:
>     p = tp / (tp + fp)
>     r = tp / (tp + fn)
>     f1 = 2 * p * r / (p + r)
>     return p, r, f1
> 
> 
> def macro_micro_metrics(tables: list[tuple[int, int, int, int]]) -> dict[str, float]:
>     per_class = [prf1(tp, fp, fn) for tp, fp, fn, _ in tables]
>     macro_p = sum(x[0] for x in per_class) / len(per_class)
>     macro_r = sum(x[1] for x in per_class) / len(per_class)
>     macro_f1 = sum(x[2] for x in per_class) / len(per_class)
>     tp_sum = sum(t[0] for t in tables)
>     fp_sum = sum(t[1] for t in tables)
>     fn_sum = sum(t[2] for t in tables)
>     micro_p, micro_r, micro_f1 = prf1(tp_sum, fp_sum, fn_sum)
>     return {
>         "macro_p": macro_p,
>         "macro_r": macro_r,
>         "macro_f1": macro_f1,
>         "micro_p": micro_p,
>         "micro_r": micro_r,
>         "micro_f1": micro_f1,
>     }
> 
> 
> train_docs = [
>     (["Chinese", "Beijing", "Chinese"], "c"),
>     (["Chinese", "Chinese", "Shanghai"], "c"),
>     (["Chinese", "Macao"], "c"),
>     (["Tokyo", "Japan", "Chinese"], "j"),
> ]
> test_doc = ["Chinese", "Chinese", "Chinese", "Tokyo", "Japan"]
> 
> nb = MultinomialNB(alpha=1.0)
> nb.fit(train_docs)
> probs, logs = nb.predict_scores(test_doc)
> pred_prob = max(probs, key=probs.get)
> pred_log = max(logs, key=logs.get)
> 
> print(f"|V|={len(nb.vocab)} P(c)={nb.priors['c']:.4f} P(j)={nb.priors['j']:.4f}")
> print(f"P(Chinese|c)={nb.cond_prob('Chinese', 'c'):.4f} P(Tokyo|c)={nb.cond_prob('Tokyo', 'c'):.4f}")
> print(f"P(Chinese|j)={nb.cond_prob('Chinese', 'j'):.4f} P(Tokyo|j)={nb.cond_prob('Tokyo', 'j'):.4f}")
> print(f"Score(c)={probs['c']:.6f} Score(j)={probs['j']:.6f} pred={pred_prob} log_match={pred_prob == pred_log}")
> 
> eval_tables = [(10, 10, 10, 970), (90, 10, 10, 890)]
> m = macro_micro_metrics(eval_tables)
> print(f"Macro P={m['macro_p']:.4f} F1={m['macro_f1']:.4f} | Micro P={m['micro_p']:.4f} F1={m['micro_f1']:.4f}")
> # |V|=6 P(c)=0.7500 P(j)=0.2500
> # P(Chinese|c)=0.4286 P(Tokyo|c)=0.0714
> # P(Chinese|j)=0.2222 P(Tokyo|j)=0.2222
> # Score(c)=0.000301 Score(j)=0.000135 pred=c log_match=True
> # Macro P=0.7000 F1=0.7000 | Micro P=0.8333 F1=0.8333
> ```

## Common misconceptions and important distinctions

- **Naive Bayes assumptions vs. empirical accuracy:** The bag-of-words and conditional-independence assumptions are knowingly false for natural language, yet Multinomial Naïve Bayes remains highly effective for classification because errors in probability calibration often preserve the correct $\arg\max$ ranking **(L3 S6, L6 S4)**.
- **Dropping $P(d)$ yields unnormalized scores, not calibrated posteriors:** Computing $P(c) \prod_i P(x_i \mid c)$ is sufficient to pick $c_{\text{MAP}}$, because $P(d)$ is constant across classes, but the raw product (or log-sum) is only proportional to $P(c \mid d)$ **(L3 S3, L6 S2, L9 S9)**.
- **Repeated test words are counted at every position:** In Multinomial Naïve Bayes, `Chinese` appearing three times in $d_5$ contributes $(3/7)^3$, not $(3/7)^1$; word frequency in the test document directly weights evidence **(L3 S8, L6 S2)**.
- **High accuracy can hide useless classifiers:** On rare-positive tasks (such as 10 targets in 100,000 tokens), predicting `false` everywhere gives $99.99\%$ accuracy with $0\%$ recall; precision, recall, and $F_1$ ignore $tn$ and expose this failure **(L7 S2–S4, transcript)**.
- **Macro- vs. micro-averaging answer different questions:** Macro-averaging weights every class equally (highlighting failure on rare categories like `Class 1` with $P=0.5$), whereas micro-averaging weights every classification decision equally (dominated by frequent categories like `Class 2` with $P=0.9$) **(L8 S9)**.
- **Dev set vs. test set:** Tuning hyperparameters or features on the final test set causes overfitting; only an untouched test set gives a trustworthy generalization estimate **(L8 S10)**.

## Summary

- **Text classification** maps a document $d$ to a class $c \in C$ via hand-crafted rules or supervised learning ($\gamma: d \to c$) **(L1)**.
- **Multinomial Naïve Bayes** models documents as bags of words with conditionally independent word positions given the class, equivalent to assigning each class its own unigram language model **(L2–L3, L5)**.
- **Parameter estimation** uses class document proportions for priors and Laplace-smoothed mega-document token frequencies for likelihoods, preventing zero probabilities from erasing all other evidence and preventing underflow via log-space summation **(L4, L6, L9)**.
- **Evaluation** relies on precision, recall, and the conservative harmonic-mean $F$-measure ($F_1 = \frac{2PR}{P+R}$), confusion matrices, macro/micro aggregation across classes, and strict Train / Dev / Test separation with cross-validation when data is limited **(L7–L8)**.
- **Practical choice of classifier** scales with data size: manual rules (no data), Naïve Bayes (very little data or massive scale), SVMs / regularized logistic regression (moderate data), plus domain-specific feature engineering and title/lead upweighting **(L9)**.

## Review questions

1. Why is it mathematically valid to drop $P(d)$ when finding $c_{\text{MAP}}$, and what happens to the numerical meaning of the remaining product $P(d \mid c) P(c)$?
2. Without independence assumptions, how many parameters does $P(x_1, \dots, x_n \mid c)$ require, and which two assumptions reduce this in Multinomial Naïve Bayes?
3. Why does a single unseen word cause MLE Naïve Bayes to fail, and how does Laplace (add-1) smoothing fix both the numerator and the denominator?
4. In the worked example (`d1`–`d4` training, `d5 = "Chinese Chinese Chinese Tokyo Japan"`), how would the unsmoothed MLE scores behave for class `c`, and why does add-1 smoothing allow class `c` to win despite `Tokyo` and `Japan` never appearing in `c`?
5. Why is the $F$-measure defined as a harmonic mean rather than an arithmetic mean, and when would you prefer $\beta > 1$ versus $\beta < 1$?
6. Suppose a 2-class problem has Class A ($tp=2, fp=2, fn=6, tn=990$) and Class B ($tp=90, fp=10, fn=10, tn=890$). Explain qualitatively why micro-averaged $F_1$ will be much closer to Class B's score than macro-averaged $F_1$.
7. According to Ng & Jordan (2002) and Banko & Brill (2001) as cited in L9, how should a practitioner pick a classifier under very small vs. massive data regimes?

> [!question]- Short answers
> 1. For a fixed test document $d$, $P(d)$ does not depend on $c$, so dividing by $P(d)$ preserves the class ordering under $\arg\max_{c \in C}$. However, dropping $P(d)$ means $P(d \mid c)P(c)$ is an unnormalized joint probability proportional to $P(c \mid d)$, not a true posterior probability summing to $1$ across classes.
> 2. Without assumptions, estimating the joint distribution over $n$ features requires $O(|X|^n \cdot |C|)$ parameters. Multinomial Naïve Bayes applies (i) the bag-of-words assumption (position does not matter) and (ii) conditional independence of features given the class: $P(x_1, \dots, x_n \mid c) = \prod_i P(x_i \mid c)$.
> 3. Under MLE, any word $w$ with $\text{count}(w, c) = 0$ gives $\hat{P}(w \mid c) = 0$, making the entire product $\hat{P}(c)\prod_i \hat{P}(x_i \mid c) = 0$ regardless of all other words in $d$. Add-1 smoothing adds $1$ to every word's count in the numerator and adds $|V|$ (one pseudo-count per vocabulary word) to the denominator $\sum_{w \in V} \text{count}(w, c) + |V|$ so the smoothed likelihoods still sum to $1$.
> 4. Under unsmoothed MLE, $\hat{P}(\text{Tokyo} \mid c) = \hat{P}(\text{Japan} \mid c) = 0$, giving class `c` a score of $0$ and forcing a wrong prediction of `j`. With add-1 smoothing, $\hat{P}(\text{Tokyo} \mid c) = \hat{P}(\text{Japan} \mid c) = 1/14 > 0$, while the three occurrences of `Chinese` ($(3/7)^3$) and the larger prior ($3/4$) outweigh the `Tokyo` and `Japan` evidence for `j` ($0.000301 > 0.000135$).
> 5. The harmonic mean is conservative and stays close to $\min(P, R)$, preventing a trivial classifier (e.g., $100\%$ recall with near-$0\%$ precision) from achieving a respectable $50\%$ score as an arithmetic mean would allow. Use $\beta > 1$ when recall is more critical (e.g., legal discovery) and $\beta < 1$ when precision is more critical (e.g., showing top search snippets).
> 6. Macro-averaging computes $F_1$ per class ($F_{1,A} = \frac{2(0.5)(0.25)}{0.75} = 0.333$, $F_{1,B} = 0.90$) and averages them equally ($0.617$). Micro-averaging sums the contingency tables ($TP=92, FP=12, FN=16$), so Class B's 100 positive instances overwhelm Class A's 8 positive instances, pulling micro-$F_1$ ($0.868$) close to Class B's $0.90$.
> 7. With very little labeled data, Naïve Bayes (a high-bias model) often outperforms low-bias discriminative models and can be paired with semi-supervised learning (bootstrapping/EM). With massive datasets, SVMs or $k$NN become slow at train/test time while Naïve Bayes remains fast; moreover, Banko & Brill (2001) showed that at very large scale, more data outweighs differences among classifier families.

## References

- Lecture slides & transcripts: Stanford Coursera NLP, Week 3, Module 3.1 (`slides_03-01-taskTextClass.pdf`, `slides_03-01-NaiveBayes.pdf`, `slides_03-01-FormalizingNB.pdf`, `slides_03-01-NBLearning.pdf`, `slides_03-01-NBRelationLM.pdf`, `slides_03-01-MultinomNBexample.pdf`, `slides_03-01-precisionRecallFmeasure.pdf`, `slides_03-01-textClassEval.pdf`, `slides_03-01-textClassPractical.pdf`; private course material, not published).
- Christopher D. Manning, Prabhakar Raghavan, and Hinrich Schütze, *Introduction to Information Retrieval*, Cambridge University Press, 2008 — §8.3 (F measure), §13.2–13.3 (Naive Bayes & language modeling), §14.5 (sets of binary classifiers), §15.2.4 (Reuters-21578 & macro/micro evaluation), §15.3 (practical issues).
- Papers cited in the lectures: Mosteller & Wallace (1963) on *The Federalist Papers*; Argamon et al. (2003) on gender and writing style; Ng & Jordan (2002) on discriminative vs. generative classifiers; Banko & Brill (2001) on scaling to very large corpora; Cohen & Singer (1996), Murata (1999), and Ko et al. (2002) on term upweighting.

Back to [[Courses/CS418/Coursera/index|CS418 Coursera]] · [[Courses/CS418/index|CS418]].
