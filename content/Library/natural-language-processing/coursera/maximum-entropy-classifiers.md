---
title: Coursera 4.1 — Discriminative and Maximum Entropy Classifiers
note_id: natural-language-processing-coursera-maximum-entropy-classifiers
lang: en
type: article
order: 41
sources:
  - slides 04-01-Generative vs Distriminative Models (local teaching source) (L1, slides 1–8) & transcript 8 - 1
  - slides 04-01-Discriminative Model Features (local teaching source) (L2, slides 1–12) & transcript 8 - 2
  - slides 04-01-Feature-based Linear Classifiers (local teaching source) (L3, slides 1–9) & transcript 8 - 3
  - slides 04-01-Building a Maxent Model (local teaching source) (L4, slides 1–4) & transcript 8 - 4
  - slides 04-01 (local teaching source) (L5, Naive Bayes vs. Maxent models, slides 1–6) & transcript 8 - 5
  - slides 04-01-Maximizing the Likelihood (local teaching source) (L6, slides 1–11) & transcript 8 - 6
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - natural-language-processing
  - coursera
  - maxent
  - logistic-regression
  - discriminative-models
  - lecture
publish: true
subject: natural-language-processing
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** The six lessons of the Coursera folder `[4-1]Week 4 - Discriminative classifiers_Maximum Entropy classifiers` (Christopher Manning): slide decks and transcripts. **(L3 S5)** = lesson 3, slide 5.
> **Original vs. supplementary.** Normal paragraphs restate the slides and the spoken explanation. Blocks titled **Supplementary** add derivations, recomputed numbers and runnable Python that are not in the lessons.
> **Review status.** Generated from the slides and transcripts, not yet reviewed by the note owner.

## Overview

The earlier weeks built **generative** models: $N$-gram language models and Naive Bayes. This folder introduces **discriminative** (conditional) models, in particular **maximum entropy (maxent)** models, which are multiclass logistic regression in NLP dress. The lessons run in a straight line:

1. joint versus conditional models, and why conditional estimation pays off (L1);
2. what a *feature* is in maxent work (L2);
3. how weighted features become a linear classifier and then a probability through the softmax (L3);
4. the practical recipe for building a maxent model (L4);
5. why Naive Bayes over-counts correlated evidence while maxent does not (L5);
6. how the weights are fit: the gradient of the conditional log-likelihood is *empirical count minus predicted count* (L6).

**Learning objectives.** After this folder you should be able to:

- distinguish joint (generative) models $P(c, d)$ from conditional (discriminative) models $P(c \mid d)$ and name examples of each;
- write maxent features as indicator functions $f_i(c, d) = [\Phi(d) \wedge c = c_j]$ and compute their empirical and model expectations;
- compute class probabilities of a maxent model by hand with the softmax;
- explain, with the Asia/Europe example, how Naive Bayes double-counts correlated features;
- derive $\partial \log P(C \mid D, \lambda) / \partial \lambda_i = \text{actual count}(f_i) - \text{predicted count}(f_i, \lambda)$ and state what holds at the optimum.

## 1. Generative versus discriminative models (L1)

So far the course used **generative models**: language models and Naive Bayes (L1 S2). Conditional or discriminative probabilistic models are now widely used in NLP, speech, IR and machine learning because (L1 S2):

- they give high accuracy;
- they make it easy to include many linguistically important features;
- they allow automatic building of language-independent, retargetable NLP modules.

**Joint versus conditional models** (L1 S3–S4). Take data $\{(d, c)\}$ of observations $d$ paired with hidden classes $c$.

| | Joint (generative) | Conditional (discriminative) |
| --- | --- | --- |
| Models | $P(c, d)$: probabilities over both the observed data and the hidden class; the data are *generated* from the hidden structure | $P(c \mid d)$: the data are taken as given; a probability is put over the hidden structure given the data |
| Examples | $n$-gram models, Naive Bayes, hidden Markov models, probabilistic context-free grammars, IBM machine-translation alignment models | logistic regression, conditional log-linear or maximum entropy models, conditional random fields; also SVMs and the (averaged) perceptron, which are discriminative but not directly probabilistic |
| Training objective | joint likelihood; for categorical models the optimum is trivial: **relative frequencies** | conditional likelihood; **harder** to optimize, but **more closely related to classification error** |

**Graphical models** (L1 S5). In a Bayes-net diagram, circles are random variables, lines are direct dependencies, some variables are observed and some hidden, and each node is a little classifier (a conditional probability table) based on its incoming arcs.

```mermaid
flowchart TB
  subgraph NB["Naive Bayes (generative)"]
    C1(("c")) --> A1(("d1"))
    C1 --> A2(("d2"))
    C1 --> A3(("d3"))
  end
  subgraph LR["Logistic regression (discriminative)"]
    B1(("d1")) --> C2(("c"))
    B2(("d2")) --> C2
    B3(("d3")) --> C2
  end
```

In Naive Bayes the arrows run from the class to the words, even though at classification time the words are what we observe; logistic regression puts a probability directly on the class given $d_1, d_2, d_3$ (L1 S5, transcript).

**Conditional models work well** (L1 S7). Klein and Manning (2002) ran word sense disambiguation on Senseval-1 data with **exactly the same features and the same smoothing**, changing only the estimation objective:

| Objective | Training accuracy | Test accuracy |
| --- | --- | --- |
| Joint likelihood (Naive Bayes) | 86.8 | 73.6 |
| Conditional likelihood | 98.5 | 76.1 |

On test data the conditional model is 2.5 points better. The jump on the *training* set is also a warning: conditional models can easily memorize the training data and are prone to **overfitting**, which later lessons control by regularization (L1 S7, transcript).

> [!note] Supplementary — one figure differs between slide and transcript
> The slide gives 86.8 for the joint model on the training set; the lecturer says 86.5. The test-set numbers and the 2.5-point gain agree.

## 2. Features for discriminative models (L2)

**Definition** (L2 S2). In maxent work a feature $f$ is an elementary piece of evidence linking what we observe ($d$) with a category $c$ we want to predict. Formally, a feature is a function with a bounded real value, $f: C \times D \to \mathbb{R}$.

**Example features** (L2 S4–S5), for the last word $w$ of short contexts with the previous word $w_{-1}$:

- $f_1(c, d) \equiv [c = \text{LOCATION} \wedge w_{-1} = \text{"in"} \wedge \text{isCapitalized}(w)]$
- $f_2(c, d) \equiv [c = \text{LOCATION} \wedge \text{hasAccentedLatinChar}(w)]$
- $f_3(c, d) \equiv [c = \text{DRUG} \wedge \text{ends}(w, \text{"c"})]$

| Datum | Class | $f_1$ | $f_2$ | $f_3$ |
| --- | --- | --- | --- | --- |
| *in Arcadia* | LOCATION | 1 | 0 | 0 |
| *in Québec* | LOCATION | 1 | 1 | 0 |
| *taking Zantac* | DRUG | 0 | 0 | 1 |
| *saw Sue* | PERSON | 0 | 0 | 0 |

The model gives each feature a **weight**: a positive weight votes that the configuration is likely correct, a negative weight that it is likely incorrect (L2 S4). For example, a feature like $f_1$ but with $c = \text{DRUG}$ would match *in Arcadia* labelled as a drug, and should receive a negative weight (transcript).

**Two expectations** (L2 S6) are used throughout:

$$\text{empirical } E(f_i) = \sum_{(c, d) \in \text{observed}(C, D)} f_i(c, d), \qquad E(f_i) = \sum_{(c, d) \in (C, D)} P(c, d)\, f_i(c, d)$$

The empirical count is how often the feature fires on the labelled training data; the model expectation is its expected count under the model's distribution.

**The usual form of NLP features** (L2 S7–S8). A feature combines (1) an indicator function — a yes/no Boolean test — on properties of the input and (2) a particular class:

$$f_i(c, d) \equiv [\Phi(d) \wedge c = c_j] \qquad \text{(value 0 or 1)}$$

Each feature picks out a data subset and suggests a label for it. We call $\Phi(d)$ a feature *of the data*; for each class $c_j$ the conjunction $\Phi(d) \wedge c = c_j$ is a feature *of the data–class pair*. One $\Phi$ therefore yields one $f$ per class.

**Feature-based models** (L2 S9). The decision about a data point is based only on the features active at that point:

| Task | Datum | Label | Example features |
| --- | --- | --- | --- |
| Text categorization | *… stocks hit a yearly low …* | BUSINESS | the words of the document: stocks, hit, a, yearly, low, … |
| Word sense disambiguation | *… to restructure bank:MONEY debt.* | MONEY | $w_{-1}$ = restructure, $w_{+1}$ = debt, sentence length L = 12, … |
| POS tagging | *The previous fall …* | NN | $w$ = fall, $t_{-1}$ = JJ, $w_{-1}$ = previous |

The transcript adds that WSD systems usually combine bag-of-words context features with features for the specific adjacent words, and that in POS tagging the tag of the previous word can be a feature because tagging proceeds left to right.

**Text categorization results** (L2 S10). Zhang and Oles (2001) used word-presence features (after feature selection) on the Reuters data:

| Classifier | F1 |
| --- | --- |
| Naive Bayes | 77.0% |
| Linear regression | 86.0% |
| Logistic regression | 86.4% |
| Support vector machine | 86.5% |

The big gap is between Naive Bayes and all the discriminative models; the differences among discriminative models are small, so **feature quality matters more than the choice among them** (transcript). The paper also stresses **regularization (smoothing)**, which much early NLP/IR work with discriminative methods omitted (L2 S10).

**Other maxent applications** (L2 S11): sentence boundary detection (period = end of sentence or abbreviation?, Mikheev 2000); sentiment analysis with word unigrams, bigrams and POS counts (Pang and Lee 2002); PP attachment (attach to verb or noun?, Ratnaparkhi 1998); and parsing decisions in general (Ratnaparkhi 1997; Johnson et al. 1999).

## 3. Feature-based linear classifiers and the softmax (L3)

**Linear classification** (L3 S2–S3). Assign a weight $\lambda_i$ to each feature $f_i$. For an observed datum $d$, consider each class $c$ and compute its vote

$$\text{vote}(c) = \sum_i \lambda_i f_i(c, d)$$

then choose the class with the largest vote. With $\lambda_1 = 1.8$, $\lambda_2 = -0.6$, $\lambda_3 = 0.3$ and the datum *in Québec*:

| Class | Active features | Vote |
| --- | --- | --- |
| PERSON | none | 0 |
| LOCATION | $f_1, f_2$ | $1.8 - 0.6 = 1.2$ |
| DRUG | $f_3$ (*Québec* ends in *c*) | 0.3 |

LOCATION wins (L3 S3). The transcript explains the signs: $f_2$ is assumed negative because, at least in American English, accented letters are more typical of person names; $f_3$ is a weak positive because quite a few drug names end in *c*.

**Ways to choose the weights** (L3 S4): the **perceptron** finds a currently misclassified example and nudges the weights toward its correct classification; **margin-based methods (SVMs)** maximize the distance between classes.

**Exponential (log-linear, maxent, logistic, Gibbs) models** (L3 S5) turn the linear vote into a probability:

$$P(c \mid d, \lambda) = \frac{\exp \sum_i \lambda_i f_i(c, d)}{\sum_{c'} \exp \sum_i \lambda_i f_i(c', d)}$$

The exponential **makes the votes positive** and the denominator **normalizes** them. For *in Québec* (L3 S5):

$$P(\text{LOCATION} \mid \text{in Québec}) = \frac{e^{1.8} e^{-0.6}}{e^{1.8} e^{-0.6} + e^{0.3} + e^{0}} = 0.586, \quad P(\text{DRUG} \mid \cdot) = 0.238, \quad P(\text{PERSON} \mid \cdot) = 0.176$$

The weights are the parameters of the probability model, combined through a **softmax**. Because $e^{\lambda_1 + \lambda_2} = e^{\lambda_1} e^{\lambda_2}$, each active feature contributes a multiplicative factor; and because exponentials grow fast, the strongest votes dominate — a "soft" maximum (transcript).

**Why probabilistic** (L3 S6). The parameters $\{\lambda_i\}$ are chosen to **maximize the conditional likelihood** of the data, so the model gives not only a classification but a **probability distribution over classifications**. SVMs, boosting and perceptrons also discriminate well, but are not as easily read as distributions over classes.

**Aside: logistic regression** (L3 S7). Maxent models in NLP are essentially multiclass logistic regression. Two differences in presentation:

- the parameterization is over-parameterized (statistically inelegant) but convenient for NLP models with very many sparse features, most of them inactive on any datum;
- features are functions of the class as well as the data, which is more general than standard multiclass logistic regression and becomes useful for structured prediction.

**Quiz** (L3 S8). Same three features and weights, three classes; the datum is now *by Goéric*. What are $P(\text{PERSON} \mid \text{by Goéric})$, $P(\text{LOCATION} \mid \text{by Goéric})$ and $P(\text{DRUG} \mid \text{by Goéric})$?

> [!example]- Supplementary — answer to the L3 S8 quiz
> The previous word is *by*, so $f_1$ does not fire. *Goéric* has an accented letter, so $f_2$ fires for LOCATION, and it ends in *c*, so $f_3$ fires for DRUG. The votes are PERSON $0$, LOCATION $-0.6$, DRUG $0.3$:
> $$Z = e^{0} + e^{-0.6} + e^{0.3} = 1 + 0.5488 + 1.3499 = 2.8987$$
> $$P(\text{PERSON}) = 1/Z = 0.345, \qquad P(\text{LOCATION}) = 0.5488/Z = 0.189, \qquad P(\text{DRUG}) = 1.3499/Z = 0.466$$
> DRUG is now the most likely class; without the "in" context the negative accent feature pushes LOCATION below PERSON.

## 4. Building a maxent model: the nuts and bolts (L4)

The practical recipe (L4 S2–S3):

1. **Define features** as indicator functions over data points: sets of data points distinctive enough to deserve a parameter. Words, but also more general properties such as "word contains a number" or "word ends with *ing*".
2. **Encode each $\Phi$ feature as a unique string** (for example in a namespace such as `word=computer`, `num=decimal`, `end=ing`), so that a datum gives rise to a set of strings — its active $\Phi$ features — and weights can be looked up in a hash map (transcript).
3. **Each $f_i(c, d) \equiv [\Phi(d) \wedge c = c_j]$ gets a real-valued weight.** We design $\Phi$ features, but the mathematics and the code work with the indices $i$ of the $f_i$.
4. **Iterate on development data.** Features are often added during development to target errors; the easiest to think of are features that **mark bad combinations** (for example, a feature that says text near a smiley face is unlikely to be a drug name).
5. For any weights we must be able to compute the **data conditional likelihood** and its **derivative with respect to each weight**, which uses the feature expectations; an optimizer then finds the best weights (Section 6).

The transcript motivates general features: numbers such as 3.42 or 7.86 are unlikely to recur at test time, so a feature like "contains a digit" or "is a floating-point number" generalizes; endings like *-ing* signal participles even though there are exceptions (*sting*).

## 5. Naive Bayes versus maxent: over-counting evidence (L5)

**The training data** (L5 S2–S4). Eight documents and a three-word vocabulary (Monaco, Hong, Kong):

| Europe | Asia |
| --- | --- |
| Monaco Monaco | Hong Kong Monaco |
| Monaco | Monaco |
| Monaco Monaco | Hong Kong |
| Monaco Hong Kong | Hong Kong |

Each class has 8 tokens. Priors $P(A) = P(E) = 1/2$; $P(M \mid A) = 2/8$, $P(M \mid E) = 6/8$; $P(H \mid A) = P(K \mid A) = 3/8$; $P(H \mid E) = P(K \mid E) = 1/8$ (transcript).

**Three test documents** with the same Naive Bayes model:

| Test document | Joint scores (numerators) | Naive Bayes posterior | What it should be, intuitively |
| --- | --- | --- | --- |
| *Monaco* | $A: \tfrac12 \cdot \tfrac14$, $E: \tfrac12 \cdot \tfrac34$ | $P(A \mid M) = 1/4$, $P(E \mid M) = 3/4$ | correct: Monaco is 3 : 1 for Europe |
| *Hong Kong* | $A: \tfrac12 \cdot \tfrac38 \cdot \tfrac38$, $E: \tfrac12 \cdot \tfrac18 \cdot \tfrac18$ → 9 : 1 | $P(A \mid H, K) = 9/10$ | 3/4: Hong Kong is one place name, seen 3 : 1 in Asia |
| *Hong Kong Monaco* | $A: 9 \cdot 1$, $E: 1 \cdot 3$ → 9 : 3 | $P(A \mid H, K, M) = 3/4$ | about 1/2: the Hong Kong and Monaco evidence should cancel |

**Diagnosis** (L5 S5). Naive Bayes **multi-counts correlated evidence**: each feature is multiplied in, even when several features say the same thing. *Hong* and *Kong* are one piece of evidence split into two tokens, so the odds factor of 3 is applied twice. Maximum entropy models (pretty much) solve this — completely when two pieces of evidence are completely correlated — by **weighting features so that model expectations match the observed (empirical) expectations** (L5 S5, transcript).

The transcript stresses that this is not rare in feature-rich classifiers: with prefix features for a drug name such as *Xanax* (`Xana`, `Xan`, `Xa`, …), the prefixes may fire only on that one word, so their occurrences are completely correlated and Naive Bayes would count one piece of evidence several times.

> [!note] Supplementary — checking the claim numerically
> The code in Section 7 fits both models to the eight documents twice: once with *Hong* and *Kong* as separate tokens and once with *HongKong* as a single token. Naive Bayes changes its answer (for the document *Hong Kong*, 0.900 versus 0.808), because splitting the name doubles the evidence. The maxent predictions are **identical** in both encodings (0.863), because a duplicated, perfectly correlated feature only splits its weight between the copies. The maxent values are not the informal "3/4" of the lecture, since maxent conditions on whole documents (several of which contain Monaco and Hong Kong together); the point is that it does not double-count.

## 6. Maximizing the conditional likelihood (L6)

**The objective** (L6 S2–S3). Given a model form, choose the parameters that maximize the conditional likelihood of i.i.d. data $(C, D)$:

$$\log P(C \mid D, \lambda) = \sum_{(c, d) \in (C, D)} \log P(c \mid d, \lambda) = \sum_{(c, d) \in (C, D)} \log \frac{\exp \sum_i \lambda_i f_i(c, d)}{\sum_{c'} \exp \sum_i \lambda_i f_i(c', d)}$$

This is easy to compute if the number of classes is modest, since the denominator sums over classes (L6 S3).

**Split into two parts** (L6 S4):

$$\log P(C \mid D, \lambda) = \underbrace{\sum_{(c, d)} \log \exp \sum_i \lambda_i f_i(c, d)}_{N(\lambda)} - \underbrace{\sum_{(c, d)} \log \sum_{c'} \exp \sum_i \lambda_i f_i(c', d)}_{M(\lambda)}$$

**Derivative of the numerator** (L6 S5). The log and exp cancel, and only the term with $\lambda_i$ survives:

$$\frac{\partial N(\lambda)}{\partial \lambda_i} = \sum_{(c, d) \in (C, D)} f_i(c, d) = \text{empirical count}(f_i, c)$$

**Derivative of the denominator** (L6 S6). Applying the chain rule twice (derivative of $\log$, then of $\exp$):

$$\frac{\partial M(\lambda)}{\partial \lambda_i} = \sum_{(c, d) \in (C, D)} \sum_{c'} \frac{\exp \sum_j \lambda_j f_j(c', d)}{\sum_{c''} \exp \sum_j \lambda_j f_j(c'', d)}\, f_i(c', d) = \sum_{(c, d) \in (C, D)} \sum_{c'} P(c' \mid d, \lambda)\, f_i(c', d) = \text{predicted count}(f_i, \lambda)$$

**The gradient** (L6 S7):

$$\frac{\partial \log P(C \mid D, \lambda)}{\partial \lambda_i} = \text{actual count}(f_i, C) - \text{predicted count}(f_i, \lambda)$$

At the optimum, **each feature's predicted expectation equals its empirical expectation**. The optimal distribution is **always unique** (though the parameters may not be) and **always exists** if the feature counts come from actual data. The models are called maximum entropy models because the solution is the distribution with **maximum entropy** among those satisfying the constraints $E_p(f_j) = E_{\tilde{p}}(f_j)$ for all $j$ (L6 S7).

**Finding the parameters** (L6 S8–S10). We maximize $\text{CLogLik}(D) = \sum_{i=1}^{n} \log P(c_i \mid d_i)$, knowing its value and its gradient. Slide 9 pictures a likelihood surface over two parameters: start somewhere, compute the gradient (the direction of steepest ascent), step a little, and repeat until the maximum (transcript). In practice one uses a numerical optimization package, usually **minimizing the negative** of CLogLik (L6 S10):

1. gradient descent (GD) and stochastic gradient descent (SGD), still often used for big problems;
2. iterative proportional fitting: Generalized Iterative Scaling (GIS) and Improved Iterative Scaling (IIS), common in early work but little used now;
3. conjugate gradient (CG), perhaps with preconditioning;
4. quasi-Newton methods, limited-memory variable metric (LMVM) methods, in particular **L-BFGS** — the usual method of choice.

> [!note] Supplementary — concave, not convex
> The transcript calls the log-likelihood surface "convex"; strictly, the conditional log-likelihood of a maxent model is **concave** in $\lambda$ (it has a maximum), and its negative — the quantity the optimizers minimize — is convex. That is why any local optimum is global and why the optimal distribution is unique.

```mermaid
flowchart LR
  F["Define Φ features (strings)"] --> X["Expand to f_i = Φ ∧ class"]
  X --> W["Initialize weights λ"]
  W --> P["Compute P(c | d, λ) by softmax"]
  P --> G["Gradient: empirical − predicted counts"]
  G --> U["Update λ (SGD / L-BFGS)"]
  U -->|not converged| P
  U -->|converged| D["Evaluate on dev data, add features for errors"]
```

## 7. Supplementary — maxent and Naive Bayes in Python

The program computes the softmax probabilities of Section 3 (including the quiz), then fits Naive Bayes and a maxent model to the Asia/Europe data of Section 5, once with *Hong* and *Kong* as separate tokens and once merged. The maxent model is trained by plain gradient ascent using the L6 gradient, empirical minus predicted counts.

```python
import math
from collections import Counter

# L3 S2-S8: three indicator features with weights 1.8, -0.6, 0.3 and the softmax
def features(c, prev, w):
    accented = any(ch in "àâäéèêëîïôöùûüç" for ch in w.lower())
    return [
        c == "LOCATION" and prev == "in" and w[0].isupper(),   # f1
        c == "LOCATION" and accented,                          # f2
        c == "DRUG" and w.endswith("c"),                       # f3
    ]

def maxent_probs(weights, classes, prev, w):
    votes = {c: sum(l * f for l, f in zip(weights, features(c, prev, w))) for c in classes}
    z = sum(math.exp(v) for v in votes.values())
    return {c: round(math.exp(v) / z, 3) for c, v in votes.items()}

classes = ["PERSON", "LOCATION", "DRUG"]
print("in Québec:", maxent_probs([1.8, -0.6, 0.3], classes, "in", "Québec"))
print("by Goéric:", maxent_probs([1.8, -0.6, 0.3], classes, "by", "Goéric"))

# L5 S2-S4: Asia vs Europe; is "Hong Kong" one piece of evidence or two?
train = [("E", "Monaco Monaco"), ("E", "Monaco"), ("E", "Monaco Monaco"), ("E", "Monaco Hong Kong"),
         ("A", "Hong Kong Monaco"), ("A", "Monaco"), ("A", "Hong Kong"), ("A", "Hong Kong")]

def fit_and_predict(merge, tests):
    prep = lambda t: t.replace("Hong Kong", "HongKong") if merge else t
    docs = [(c, Counter(prep(t).split())) for c, t in train]
    vocab = sorted({w for _, d in docs for w in d})
    # Naive Bayes: MLE word probabilities per class, equal priors
    tokens = {c: Counter() for c in "AE"}
    for c, d in docs:
        tokens[c].update(d)
    # MaxEnt: feature (w, c) = count of w in d if the class is c; gradient ascent on
    # conditional log-likelihood, gradient = empirical count - predicted count (L6 S7)
    lam = {(w, c): 0.0 for w in vocab for c in "AE"}
    def scores(d):
        s = {k: sum(lam[(w, k)] * d[w] for w in vocab) for k in "AE"}
        z = sum(math.exp(v) for v in s.values())
        return {k: math.exp(v) / z for k, v in s.items()}
    for _ in range(20000):
        grad = {k: 0.0 for k in lam}
        for c, d in docs:
            p = scores(d)
            for w in vocab:
                grad[(w, c)] += d[w]
                for k in "AE":
                    grad[(w, k)] -= p[k] * d[w]
        for k in lam:
            lam[k] += 0.05 * grad[k]
    out = []
    for t in tests:
        d = Counter(prep(t).split())
        nb = {c: 0.5 * math.prod(tokens[c][w] / sum(tokens[c].values()) for w in d.elements()) for c in "AE"}
        out.append(f"{t}: NB={nb['A'] / (nb['A'] + nb['E']):.3f} MaxEnt={scores(d)['A']:.3f}")
    return out

tests = ["Monaco", "Hong Kong", "Hong Kong Monaco"]
print("P(Asia | doc), Hong and Kong separate ->", "; ".join(fit_and_predict(False, tests)))
print("P(Asia | doc), HongKong as one token ->", "; ".join(fit_and_predict(True, tests)))
# in Québec: {'PERSON': 0.176, 'LOCATION': 0.586, 'DRUG': 0.238}
# by Goéric: {'PERSON': 0.345, 'LOCATION': 0.189, 'DRUG': 0.466}
# P(Asia | doc), Hong and Kong separate -> Monaco: NB=0.250 MaxEnt=0.218; Hong Kong: NB=0.900 MaxEnt=0.863; Hong Kong Monaco: NB=0.750 MaxEnt=0.637
# P(Asia | doc), HongKong as one token -> Monaco: NB=0.318 MaxEnt=0.218; Hong Kong: NB=0.808 MaxEnt=0.863; Hong Kong Monaco: NB=0.662 MaxEnt=0.637
```

Reading the output:

- The first two lines reproduce L3 S5 and answer the L3 S8 quiz.
- The Naive Bayes values for the separate encoding are exactly the lecture's 1/4, 9/10 and 3/4.
- Merging *Hong Kong* into one token changes every Naive Bayes answer (the token counts per class change too), but leaves every maxent answer unchanged.

## Common misconceptions and important distinctions

- **Generative ≠ "worse", discriminative ≠ "always better".** With identical features, conditional estimation gave higher test accuracy in L1 S7, but it also fit the training set far more closely; without regularization, discriminative models overfit (L1 S7, L2 S10).
- **$\Phi$ features vs. $f$ features.** We design data predicates $\Phi(d)$; the model's parameters belong to the class-specific $f_i = [\Phi(d) \wedge c = c_j]$, one per class (L2 S7–S8, L4 S2).
- **A feature's value vs. its weight.** Here features are 0/1 indicators; the real number learned for each is its weight $\lambda_i$ (L2 S4, transcript).
- **The vote is not a probability.** $\sum_i \lambda_i f_i(c, d)$ can be negative; exponentiating and normalizing (softmax) turns votes into a distribution over classes (L3 S5).
- **Empirical vs. model expectation.** The empirical count is measured on labelled data; the predicted count is computed from $P(c' \mid d, \lambda)$ over all classes. Training drives the difference to zero (L2 S6, L6 S7).
- **Unique distribution, not unique parameters.** Duplicated or correlated features can share weight in many ways that give the same probabilities — which is exactly why maxent does not double-count (L5 S5, L6 S7).

## Summary

- Joint models $P(c, d)$ (NB, HMMs, PCFGs) are trained by relative frequencies; conditional models $P(c \mid d)$ (maxent/logistic regression, CRFs) maximize conditional likelihood, which is harder but closer to classification error and usually more accurate.
- A maxent feature is an indicator $f_i(c, d) = [\Phi(d) \wedge c = c_j]$; the model scores each class by $\sum_i \lambda_i f_i(c, d)$ and turns scores into probabilities with the softmax.
- Naive Bayes multiplies in every feature, so correlated features (Hong + Kong, prefixes of *Xanax*) are over-counted; maxent avoids this by matching model expectations to empirical expectations.
- The gradient of the conditional log-likelihood is actual minus predicted feature counts; the optimum makes them equal, is the maximum-entropy distribution under those constraints, and is found with GD/SGD, GIS/IIS, CG or (usually) L-BFGS.

## Review questions

1. Give two examples each of joint and conditional models. Why is training a joint categorical model "trivial"?
2. In Klein and Manning's WSD experiment, what changed between the two models and what stayed the same? What does the training-set accuracy warn about?
3. Write $f_1$, $f_2$, $f_3$ from the lecture and say which of them fire for each class on *in Arcadia*.
4. Compute $P(\text{LOCATION} \mid \text{in Québec})$ with the weights 1.8, −0.6, 0.3.
5. Why does Naive Bayes give $P(\text{Asia} \mid \text{Hong Kong}) = 0.9$ instead of 0.75 in the L5 example?
6. Derive the gradient of the conditional log-likelihood with respect to $\lambda_i$ and interpret its two terms.
7. What is true of the optimal maxent model, and why is it called "maximum entropy"?
8. Name the families of optimization methods listed for maxent training and the one usually preferred.

> [!question]- Short answers
> 1. Joint: $n$-gram models, Naive Bayes, HMMs, PCFGs, IBM alignment models. Conditional: logistic regression/maxent, CRFs (and non-probabilistic SVMs, perceptrons). Maximizing joint likelihood of a categorical model is solved in closed form by counting and normalizing (relative frequencies).
> 2. Only the estimation objective changed (joint vs. conditional likelihood); the features and smoothing were identical. Test accuracy rose from 73.6 to 76.1. Training accuracy jumped to 98.5, a sign that conditional models can memorize the training data and overfit.
> 3. $f_1 = [c = \text{LOCATION} \wedge w_{-1} = \text{in} \wedge \text{isCapitalized}(w)]$, $f_2 = [c = \text{LOCATION} \wedge \text{hasAccentedLatinChar}(w)]$, $f_3 = [c = \text{DRUG} \wedge \text{ends}(w, c)]$. On *in Arcadia*: for LOCATION only $f_1$ fires; for DRUG and PERSON nothing fires (*Arcadia* has no accent and does not end in *c*).
> 4. Votes 1.2 (LOCATION), 0.3 (DRUG), 0 (PERSON); $P = e^{1.2}/(e^{1.2} + e^{0.3} + 1) = 3.320/5.670 = 0.586$.
> 5. It treats *Hong* and *Kong* as independent, multiplying the 3 : 1 odds factor twice (9 : 1), although they are one piece of evidence.
> 6. $\log P = N(\lambda) - M(\lambda)$; $\partial N/\partial \lambda_i = \sum f_i(c, d)$ (empirical count) and $\partial M/\partial \lambda_i = \sum_{(c,d)} \sum_{c'} P(c' \mid d, \lambda) f_i(c', d)$ (predicted count). The gradient is their difference: raise $\lambda_i$ when the model under-predicts the feature, lower it when it over-predicts.
> 7. Every feature's predicted expectation equals its empirical expectation; the optimal distribution exists and is unique (parameters may not be). Among all distributions satisfying those expectation constraints it has maximum entropy.
> 8. Gradient descent/SGD; iterative scaling (GIS, IIS); conjugate gradient; quasi-Newton (LMVM), with L-BFGS the usual choice.

## References

- Coursera NLP (Christopher Manning), Week 4.1 decks `slides 04-01-* (local teaching source)` and transcripts `8 - 1` to `8 - 6` (private course material, not published).
- Works cited on the slides: Klein and Manning (2002), word sense disambiguation on Senseval-1; Zhang and Oles (2001), text categorization; Mikheev (2000); Pang and Lee (2002); Ratnaparkhi (1997, 1998); Johnson et al. (1999).

Back to [[Library/natural-language-processing/coursera/index|Natural Language Processing Coursera]] · [[Library/natural-language-processing/index|Natural Language Processing]].
