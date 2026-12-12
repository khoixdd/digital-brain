---
title: Coursera 5.1 — Advanced Maximum Entropy Models
note_id: natural-language-processing-coursera-advanced-maximum-entropy-models
lang: en
type: article
order: 51
sources:
  - slides 05-01-Maxent Model Formulation (local teaching source) (L1, slides 1–10) & transcript
  - slides 05-02-Maxent Feature Overlap (local teaching source) (L2, slides 1–9) & transcript
  - slides 05-03-Maxent Classification (local teaching source) (L3, slides 1–6) & transcript
  - slides 05-04-Maxent Smoothing (local teaching source) (L4, slides 1–15) & transcript
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - natural-language-processing
  - coursera
  - maxent
  - entropy
  - regularization
  - smoothing
  - lecture
publish: true
subject: natural-language-processing
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** The four lessons of the Coursera folder `[5-1]Week 5 - Advanced Maximum Entropy Models` (Christopher Manning): slides and transcripts. **(L4 S8)** = lesson 4, slide 8.
> **Original vs. supplementary.** Normal paragraphs restate the slides and the spoken explanation. Blocks titled **Supplementary** add recomputed numbers, corrections and runnable Python that are not in the lessons.
> **Review status.** Generated from the slides and transcripts, not yet reviewed by the note owner.

## Overview

[[Library/natural-language-processing/coursera/maximum-entropy-classifiers|Coursera 4.1]] introduced maxent models as exponential models fit by maximum conditional likelihood. This folder explains the rest of the story:

1. why they are called **maximum entropy** models — the most uniform distribution that satisfies feature constraints (L1);
2. how they handle **overlapping** features (no double counting) but do not model **interactions** for free (L2);
3. how conditional models relate to joint maxent models (L3);
4. how to **smooth** them: early stopping, Gaussian priors (L2 regularization), virtual data and count cutoffs (L4).

**Learning objectives.** After this folder you should be able to:

- define entropy and explain the maximum-entropy principle with feature-expectation constraints;
- compute maxent distributions for small event spaces (the POS-tag and 2×2 examples);
- explain why duplicated features do not double-count, and why interaction terms must be added explicitly;
- explain why conditional maxent models are joint models with fixed data marginals;
- explain why unregularized weights can be infinite, and write the objective and gradient with a Gaussian prior.

## 1. The maximum entropy principle (L1)

**The idea** (L1 S2). There are lots of distributions out there, most of them very spiked, specific and overfit. We want a distribution that is **uniform except in specific ways we require**. Uniformity means high entropy, so we search for distributions that have the properties we desire but also have high entropy. As Thomas Jefferson put it (1781): *"Ignorance is preferable to error and he is less remote from the truth who believes nothing than he who believes what is wrong."*

**Entropy** (L1 S3) is the uncertainty of a distribution. An event $x$ with probability $p_x$ has "surprise" $\log(1/p_x)$; entropy is the expected surprise:

$$H(p) = E_p\left[\log_2 \frac{1}{p_x}\right] = -\sum_x p_x \log_2 p_x$$

A coin flip is most uncertain for a fair coin (L1 S3). The transcript adds: an event thought impossible has infinite surprise; a certain event has zero surprise.

**Maxent as constrained optimization** (L1 S4). We want to minimize commitment (maximize entropy) while resembling a reference distribution (the data). Solution: **maximize entropy $H$ subject to feature-based constraints**

$$E_p[f_i] = E_{\hat{p}}[f_i] \quad \Longleftrightarrow \quad \sum_{x \in f_i} p_x = C_i$$

Adding constraints (features) **lowers the maximum entropy**, **raises the maximum likelihood of the data**, brings the distribution **further from uniform** and **closer to the data** (L1 S4).

**Coin examples** (L1 S4–S5).

- Unconstrained, $H$ as a function of $p_{\text{HEADS}}$ peaks at 0.5.
- If $p_H$ and $p_T$ are treated as two free numbers, the entropy surface $H(p_H, p_T)$ peaks where each is $1/e$, because $-x \log x$ is maximal at $x = 1/e$.
- Adding $p_H + p_T = 1$ restricts us to a line, on which the maximum is $p_H = p_T = 1/2$.
- Adding $p_H = 0.3$ leaves a single feasible point.

Each constraint lowers the attainable maximum entropy (transcript).

**POS-tag example** (L1 S6–S7). Event space: NN, NNS, NNP, NNPS, VBZ, VBD, with empirical counts 3, 5, 11, 13, 3, 1 (36 tokens).

| Constraints | NN | NNS | NNP | NNPS | VBZ | VBD |
| --- | --- | --- | --- | --- | --- | --- |
| none, but probabilities sum to 1 | 1/6 | 1/6 | 1/6 | 1/6 | 1/6 | 1/6 |
| $f_N$ = {NN, NNS, NNP, NNPS}, $E[f_N] = 32/36$ | 8/36 | 8/36 | 8/36 | 8/36 | 2/36 | 2/36 |
| also $f_P$ = {NNP, NNPS}, $E[f_P] = 24/36$ | 4/36 | 4/36 | 12/36 | 12/36 | 2/36 | 2/36 |

Without the sum-to-one constraint, maximizing each $-p \log p$ separately gives $1/e$ to every outcome; with it, the uniform $1/6$ is "too uniform". Each feature fixes the mass of its set, and **within each set the mass stays uniform**. We could keep refining, e.g. with a feature for singular vs. plural nouns or for verb types (L1 S7).

**Convexity** (L1 S8–S9). A function is convex if $f\left(\sum_i w_i x_i\right) \ge \sum_i w_i f(x_i)$ for $\sum_i w_i = 1$ (the slide's convention: the function lies above its chords). Convexity guarantees a single global maximum, because any higher point is greedily reachable. The constrained entropy $H(p) = -\sum x \log x$ has this property:

- $-x \log x$ is convex in this sense;
- a sum of such functions is too;
- the feasible region defined by linear constraints is a linear subspace, which is convex;
- so the constrained entropy surface is convex, and so is the dual maximum-likelihood exponential formulation.

> [!note] Supplementary — "convex" here means "concave"
> The slide's inequality $f(\sum w_i x_i) \ge \sum w_i f(x_i)$ is the usual definition of a **concave** function (a hump with one maximum). In standard terminology, entropy is concave, the maxent log-likelihood is concave, and the negative log-likelihood that optimizers minimize is convex. The property that matters — a single global optimum reachable by hill climbing — is the same.

## 2. Feature overlap and feature interaction (L2)

**Overlapping features do not double-count** (L2 S2). Take a 2×2 event space (A or a) × (B or b) with empirical counts

| | A | a |
| --- | --- | --- |
| B | 2 | 1 |
| b | 2 | 1 |

- With only "all = 1" (probabilities sum to 1), each cell gets 1/4.
- Adding the feature A with $E[A] = 2/3$ gives 1/3 for each A cell and 1/6 for each a cell; the weight $\lambda_A$ sits on the A column.
- Adding **the same feature twice** (A = 2/3 again) gives the **same distribution**: the two weights $\lambda'_A + \lambda''_A$ simply add up to the old $\lambda_A$.

Unlike a Naive Bayes model, a maxent model does not double-count duplicated evidence.

**NER example** (L2 S3). Predicting the class of *Grace* in *… at Grace Road*, with the previous word *at*, tags IN NNP NNP, and shapes x Xx Xx:

| Feature type | Feature | PERS | LOC |
| --- | --- | --- | --- |
| Previous word | at | −0.73 | 0.94 |
| Current word | Grace | 0.03 | 0.00 |
| Beginning bigram | <G | 0.45 | −0.04 |
| Current POS tag | NNP | 0.47 | 0.45 |
| Prev and cur tags | IN NNP | −0.10 | 0.14 |
| Previous state | Other | −0.70 | −0.92 |
| Current signature | Xx | 0.80 | 0.46 |
| Prev state, cur sig | O-Xx | 0.68 | 0.37 |
| Prev-cur-next sig | x-Xx-Xx | −0.69 | 0.37 |
| P. state − p-cur sig | O-x-Xx | −0.20 | 0.82 |
| … | | | |
| **Total** | | −0.58 | 2.68 |

*Grace* is correlated with PERSON but adds little evidence on top of the prefix feature (the word starts with *G*): the more general prefix feature already carries that information, so the current-word feature gets only a small weight (0.03) (L2 S3, transcript). Overall LOC wins (2.68 vs. −0.58).

**Maxent does not model interactions automatically** (L2 S4–S5). With empirical counts

| | A | a |
| --- | --- | --- |
| B | 1 | 1 |
| b | 1 | 0 |

the constraints $A = 2/3$ and $B = 2/3$ alone give

| | A | a |
| --- | --- | --- |
| B | 4/9 | 2/9 |
| b | 2/9 | 1/9 |

because the cell AB gets weight $\lambda_A + \lambda_B$. It is smoother than the data, but not the data. To fit the data we must add an **interaction feature** AB with $E[AB] = 1/3$; then the model gives 1/3, 1/3, 1/3 and 0 — exactly the empirical distribution (L2 S5). The transcript notes another option: a single feature true for AB, Ab and aB alone also fits the data.

**Quiz** (L2 S6). A one-feature maxent model is built over the empirical data of S2 (B row 2, 1; b row 2, 1); the feature is the b row (the two cells *bA* and *ba*). What are the feature's expectation and the model's probabilities over the four outcomes?

> [!example]- Supplementary — answer to the L2 S6 quiz
> The b row holds 3 of the 6 observations, so the empirical expectation of the feature is $3/6 = 1/2$. The model must put total mass 1/2 on the b row and is otherwise as uniform as possible, so it splits 1/2 equally inside the b row and the remaining 1/2 equally inside the B row: **every outcome gets 1/4**. The feature's weight is 0 — the constraint is already satisfied by the uniform distribution, so this feature tells the model nothing.

**Choosing interaction terms** (L2 S7). For log-linear/logistic regression models in statistics it is standard to do a **greedy stepwise search** over all possible interaction terms. The space is exponential, but that is fine for models with 4–8 features. In NLP, models commonly use hundreds of thousands of features (feature *templates* generate millions; transcript), so that is not feasible, and interaction terms are commonly **added by hand based on linguistic intuition**.

**NER interaction example** (L2 S8). The previous-state and current-signature features interact. "Previous state = Other" is strongly negative for both entity classes (most words are not entities), and "current signature = Xx" (capitalized) is strongly positive; their sum is near zero. The conjunction feature P=Other, C=Xx (O-Xx) captures the interaction: a capitalized word after a non-entity is much more likely to be an entity than the two features independently suggest (0.68 for PERS, 0.37 for LOC).

## 3. Conditional maxent models for classification (L3)

How do joint models of $P(X)$ relate to the conditional models $P(C \mid D)$ used for classification (L3 S2–S5)?

- Think of the space $C \times D$ as a complex $X$. $C$ is generally small (2–100 topic classes, POS tags, entity labels), $D$ generally huge (the space of documents). In principle we can build models over $P(C, D)$, with expectations $E(f_i) = \sum_{(c, d) \in (C, D)} P(c, d) f_i(c, d)$, but we cannot enumerate $X$ efficiently (L3 S2).
- $D$ may be huge or infinite, but only a few $d$ occur in the data. Add one feature per $d$ and constrain its expectation to match the data: $\forall d \in D: P(d) = \hat{P}(d)$. Then most entries of $P(c, d)$ are zero, and the expectation can use the much easier sum over observed data (L3 S3):

$$E(f_i) = \sum_{(c, d) \in (C, D)} P(c, d) f_i(c, d) = \sum_{(c, d) \in (C, D) \wedge \hat{P}(d) > 0} P(c, d) f_i(c, d)$$

- With the $D$ marginals fixed, the only thing that can vary is the conditional distribution (L3 S4):

$$P(c, d) = P(c \mid d) P(d) = P(c \mid d) \hat{P}(d)$$

- So **conditional models are joint models with marginal constraints**, and in this model **maximizing joint likelihood and conditional likelihood are equivalent** (L3 S5).

## 4. Smoothing, priors and regularization (L4)

**Why smooth** (L4 S2):

- **Scale.** NLP maxent models can have well over a million features; even storing one array of parameters costs memory.
- **Sparsity.** Overfitting is very easy; many features seen in training never occur again at test time.
- **Optimization.** Feature weights can be **infinite**, and iterative solvers can take a long time to get to those infinities.

**A coin example** (L4 S3–S4). With features {Heads} and {Tails},

$$p_{\text{HEADS}} = \frac{e^{\lambda_H}}{e^{\lambda_H} + e^{\lambda_T}}, \qquad p_{\text{TAILS}} = \frac{e^{\lambda_T}}{e^{\lambda_H} + e^{\lambda_T}}$$

There is really only one degree of freedom, $\lambda = \lambda_H - \lambda_T$:

$$p_{\text{HEADS}} = \frac{e^{\lambda}}{e^{\lambda} + e^{0}}, \qquad p_{\text{TAILS}} = \frac{e^{0}}{e^{\lambda} + e^{0}}$$

— the classic logistic curve (transcript). For $h$ heads and $t$ tails the data log-likelihood is

$$\log P(h, t \mid \lambda) = h \log p_{\text{HEADS}} + t \log p_{\text{TAILS}} = h\lambda - (t + h)\log(1 + e^{\lambda})$$

With 2/2 the optimum is $\lambda = 0$; with 3/1 it is positive ($p_H = 3/4$); with 4/0 the likelihood keeps increasing as $\lambda$ grows, so the optimum is $\lambda = \infty$ (L4 S4).

**Early stopping** (L4 S5). In the 4/0 case there are two problems: the optimal $\lambda$ is $\infty$, a long trip for an optimizer; and the learned distribution is as spiked as the empirical one (no smoothing). One fix is to **stop the optimization early**, after a few iterations: $\lambda$ stays finite (but big), and the optimization does not take forever. Input 4/0, output close to 1/0 (the transcript's example: stop at $\lambda = 5$, about 99% heads). This was common in early maxent work.

**Priors (MAP)** (L4 S6). Suppose we expect a priori that parameter values will not be very large. We can balance evidence for large (or infinite) parameters against this prior; the evidence never totally defeats the prior, so parameters are smoothed and kept finite. The optimization objective becomes maximum posterior likelihood:

$$\underbrace{\log P(C, \lambda \mid D)}_{\text{posterior}} = \underbrace{\log P(\lambda)}_{\text{prior}} + \underbrace{\log P(C \mid D, \lambda)}_{\text{evidence}}$$

**Gaussian (quadratic, L2) priors** (L4 S7). Intuition: parameters shouldn't be large. Formalization: each parameter is a priori distributed according to a Gaussian with mean $\mu_i$ and variance $\sigma_i^2$:

$$P(\lambda_i) = \frac{1}{\sigma_i \sqrt{2\pi}} \exp\left(-\frac{(\lambda_i - \mu_i)^2}{2\sigma_i^2}\right)$$

This penalizes parameters for drifting too far from their prior mean, usually $\mu = 0$ (a zero-weight feature is irrelevant to classification). **$2\sigma^2 = 1$ works surprisingly well.** (The slide's aside — "They don't even capitalize my name anymore!" — is Gauss complaining about "gaussian".) The transcript adds that much smaller $\sigma$ quickly becomes problematic, while $2\sigma^2$ anywhere from about 1/2 to 1,000 tends to work.

**Effect on the objective and gradient** (L4 S8–S9). With Gaussian priors:

- the model trades off some expectation matching for smaller parameters;
- when several features can explain a data point, **the more common ones generally receive more weight**;
- accuracy generally goes up.

The objective and its derivative become

$$\log P(C, \lambda \mid D) = \sum_{(c, d) \in (C, D)} \log P(c \mid d, \lambda) - \sum_i \frac{(\lambda_i - \mu_i)^2}{2\sigma_i^2} + k$$

$$\frac{\partial \log P(C, \lambda \mid D)}{\partial \lambda_i} = \text{actual}(f_i, C) - \text{predicted}(f_i, \lambda) - \frac{\lambda_i - \mu_i}{\sigma^2}$$

and with the prior mean taken as 0 (L4 S9) the penalty is $\sum_i \lambda_i^2 / 2\sigma^2$ and the extra gradient term is $-\lambda_i / \sigma^2$. At the optimum, each feature's predicted expectation is a little below its actual expectation. The slide's plot for the 4/0 coin shows that $2\sigma^2 = \infty$ (no prior) has no finite maximum, while $2\sigma^2 = 10$ and $2\sigma^2 = 1$ have finite maxima, closer to 0 for the stronger prior.

> [!warning] Two slips in the objective on L4 S8–S9
> - The slides write $\log P(C, \lambda \mid D) = \log P(C \mid D, \lambda) - \log P(\lambda)$. By L4 S6 the prior is **added**: $\log P(C \mid D, \lambda) + \log P(\lambda)$. Substituting the Gaussian log-prior, $\log P(\lambda) = -\sum_i (\lambda_i - \mu_i)^2/2\sigma_i^2 + k$, gives the penalized form, which the slides then write correctly.
> - In that penalized form the slides sum $P(c \mid d, \lambda)$; it should be $\log P(c \mid d, \lambda)$, the conditional log-likelihood. The derivative on the same slides is correct.

**Why the more common feature gets the weight** (transcript). You pay the prior's penalty for a non-zero weight once, but you gain from it on every data item where the feature helps. A feature useful on many items can therefore overcome the prior; one that helps on a handful cannot.

**NER smoothing** (L4 S10). In the *Grace* model, because of smoothing, the more common prefix (<G) and single-tag (NNP) features have larger weights than the more specific whole-word (*Grace*) and tag-pair (IN NNP) features. Conjunctions still get weight when they add real information, as O-Xx does (transcript).

**POS tagging** (L4 S11; Toutanova et al. 2003):

| | Overall accuracy | Unknown-word accuracy |
| --- | --- | --- |
| Without smoothing | 96.54 | 85.20 |
| With smoothing | 97.10 | 88.20 |

Smoothing **softens distributions**, **pushes weight onto more explanatory features**, **allows many features to be dumped safely into the mix**, and **speeds up convergence** (if both models are allowed to converge). The transcript explains the training curves: without smoothing, test accuracy rises to a peak and then declines as the model overfits (early stopping around 100 iterations would give about 96.87); with smoothing, accuracy rises until convergence. The gain on unknown words (+3 points) matters most in applications.

**Regularization** (L4 S12). Talking of "priors" and "MAP estimation" is Bayesian language; frequentist statistics calls it **regularization**, and a Gaussian prior is **L2 regularization**. The names make no difference to the math.

**Virtual data** (L4 S13). Another option is to smooth the data, not the parameters: turn 4/0 into 5/1, equivalent to adding two extra data points and similar to add-one smoothing for generative models. But it is hard to know what artificial data to create for a model with millions of parameters without overwhelming the real data (transcript).

**Count cutoffs** (L4 S14). In NLP, features with low empirical counts are often dropped. This is a very weak and indirect smoothing method — equivalent to locking their weights to zero, i.e. a Gaussian prior with mean zero and variance zero. It removes the features most in need of smoothing and speeds up estimation by shrinking the model, **but count cutoffs generally hurt accuracy in the presence of proper smoothing**. Recommendation: don't use count cutoffs unless necessary for memory reasons. The transcript also mentions L1 priors as another, more recent way of reducing the number of features, not covered here.

> [!note] Supplementary — checking two numbers from the transcript
> For the 4/0 coin, the optimum with $2\sigma^2 = 1$ is $\lambda = 0.67$, i.e. $P(H) = 0.663$ — the "about two-thirds heads" the lecturer describes. With $2\sigma^2 = 10$ it is $\lambda = 2.13$, $P(H) = 0.894$; the lecturer's "about 95 percent" is loose ($\lambda = 2$ already gives 0.881). For the virtual-data version 5/1, the maximum-likelihood weight is $\lambda = \log 5 = 1.61$, not "something like 1.2". Section 5 computes these values.

## 5. Supplementary — maxent fitting and smoothing in Python

The program fits joint maxent models over small event spaces by gradient ascent (gradient = actual − predicted, minus $\lambda/\sigma^2$ with a prior). It reproduces the POS-tag example of L1, the overlap and interaction examples and the quiz of L2, and the coin examples of L4.

```python
import math

def fit_maxent(events, counts, features, two_sigma_sq=None, steps=20000, lr=0.5):
    """Joint maxent over a finite event space: P(x) ∝ exp(Σ λ_i f_i(x)).
    Gradient ascent on Σ_x count(x) log P(x) − Σ λ_i² / (2σ²); gradient = actual − predicted − λ/σ²."""
    n = sum(counts)
    lam = [0.0] * len(features)
    for _ in range(steps):
        scores = [math.exp(sum(l * f(x) for l, f in zip(lam, features))) for x in events]
        z = sum(scores)
        p = [s / z for s in scores]
        for i, f in enumerate(features):
            actual = sum(c * f(x) for x, c in zip(events, counts))
            predicted = n * sum(pi * f(x) for x, pi in zip(events, p))
            penalty = 2 * lam[i] / two_sigma_sq if two_sigma_sq else 0.0
            lam[i] += lr * (actual - predicted - penalty) / n
    return p, lam

# L1 S6-S7: six POS tags, empirical counts 3 5 11 13 3 1 (36 tokens)
tags = ["NN", "NNS", "NNP", "NNPS", "VBZ", "VBD"]
counts = [3, 5, 11, 13, 3, 1]
f_N = lambda t: t.startswith("NN")
f_P = lambda t: t in ("NNP", "NNPS")
for name, feats in [("no features", []), ("f_N", [f_N]), ("f_N + f_P", [f_N, f_P])]:
    p, _ = fit_maxent(tags, counts, feats)
    print(f"{name:11s}", " ".join(f"{round(36 * x, 2):g}/36" for x in p))

# L2: a 2x2 space of outcomes (A or a) x (B or b)
cells = [("A", "B"), ("a", "B"), ("A", "b"), ("a", "b")]
fA = lambda x: x[0] == "A"
fB = lambda x: x[1] == "B"
fAB = lambda x: x == ("A", "B")
fb = lambda x: x[1] == "b"
def show(counts, feats):
    p, lam = fit_maxent(cells, counts, feats)
    return " ".join(f"{c[0]}{c[1]}={x:.3f}" for c, x in zip(cells, p)), [round(l, 3) for l in lam]
overlap = [2, 1, 2, 1]                   # S2: B row 2 1, b row 2 1
print("overlap, A      :", show(overlap, [fA]))
print("overlap, A twice:", show(overlap, [fA, fA]))
interact = [1, 1, 1, 0]                  # S4: B row 1 1, b row 1 0
print("interaction, A+B   :", show(interact, [fA, fB])[0])
print("interaction, A+B+AB:", show(interact, [fA, fB, fAB])[0])
print("quiz (feature b)   :", show(overlap, [fb])[0])

# L4 S3-S9: coin with one parameter λ, P(heads) = e^λ / (1 + e^λ), Gaussian prior with mean 0
def best_lambda(h, t, two_sigma_sq=None):
    lam = 0.0
    for _ in range(200000):
        grad = h - (h + t) * math.exp(lam) / (1 + math.exp(lam))
        if two_sigma_sq:
            grad -= 2 * lam / two_sigma_sq
        lam += 0.01 * grad
    return lam
for h, t in [(2, 2), (3, 1), (4, 0)]:
    row = []
    for s in [None, 10, 1]:
        lam = best_lambda(h, t, s)
        row.append(f"2σ²={'∞' if s is None else s}: λ={lam:.2f} P(H)={math.exp(lam) / (1 + math.exp(lam)):.3f}")
    print(f"{h}/{t}:", " | ".join(row))
print("virtual data 5/1: λ =", round(math.log(5), 3))
# no features 6/36 6/36 6/36 6/36 6/36 6/36
# f_N         8/36 8/36 8/36 8/36 2/36 2/36
# f_N + f_P   4/36 4/36 12/36 12/36 2/36 2/36
# overlap, A      : ('AB=0.333 aB=0.167 Ab=0.333 ab=0.167', [0.693])
# overlap, A twice: ('AB=0.333 aB=0.167 Ab=0.333 ab=0.167', [0.347, 0.347])
# interaction, A+B   : AB=0.444 aB=0.222 Ab=0.222 ab=0.111
# interaction, A+B+AB: AB=0.333 aB=0.333 Ab=0.333 ab=0.000
# quiz (feature b)   : AB=0.250 aB=0.250 Ab=0.250 ab=0.250
# 2/2: 2σ²=∞: λ=0.00 P(H)=0.500 | 2σ²=10: λ=0.00 P(H)=0.500 | 2σ²=1: λ=0.00 P(H)=0.500
# 3/1: 2σ²=∞: λ=1.10 P(H)=0.750 | 2σ²=10: λ=0.88 P(H)=0.706 | 2σ²=1: λ=0.33 P(H)=0.583
# 4/0: 2σ²=∞: λ=8.99 P(H)=1.000 | 2σ²=10: λ=2.13 P(H)=0.894 | 2σ²=1: λ=0.67 P(H)=0.663
# virtual data 5/1: λ = 1.609
```

Reading the output:

- The tag distributions are exactly those of L1 S6–S7.
- Adding feature A twice leaves the distribution unchanged and splits the weight $\log 2 = 0.693$ into $0.347 + 0.347$.
- A + B gives 4/9, 2/9, 2/9, 1/9; adding AB reproduces the data (the last cell goes to 0 as the weights grow without bound).
- The quiz feature gives the uniform distribution.
- Without a prior the 4/0 weight keeps growing (8.99 after a fixed number of steps — effectively early stopping); with $2\sigma^2 = 10$ or $1$ it settles at a finite value.

## Common misconceptions and important distinctions

- **Maxent = maximum likelihood exponential model.** Maximizing entropy subject to expectation constraints and maximizing the likelihood of an exponential model are two views (primal and dual) of the same solution (L1 S4, S9).
- **Overlap vs. interaction.** Duplicated or overlapping features do not double-count; but the conjunction of two features is not modelled unless you add it as a feature (L2 S2–S5).
- **Weight ≠ importance in isolation.** A specific feature (current word *Grace*) can get a small weight because a more general feature (prefix *G*) already explains the data, especially under a prior (L2 S3, L4 S10).
- **Infinite weights.** Categorical patterns in the data (4/0) drive unregularized weights to infinity; this is both an overfitting and an optimization problem (L4 S4–S5).
- **Prior = regularization.** "Gaussian prior with mean 0" and "L2 regularization" are the same penalty (L4 S12); a count cutoff is the extreme case of variance 0 (L4 S14).
- **Smoothing usually helps accuracy,** especially on unknown words (L4 S11).

## Summary

- The maxent principle picks the highest-entropy (most uniform) distribution that matches the empirical expectations of the chosen features; each feature lowers the attainable entropy and moves the model toward the data (L1).
- Maxent handles overlapping features without double counting, but interaction effects need explicit conjunction features, which NLP practitioners usually add by hand (L2).
- A conditional model $P(c \mid d)$ is a joint maxent model whose data marginals are fixed to the empirical ones, so joint and conditional likelihood maximization coincide (L3).
- Unregularized weights can diverge; early stopping, Gaussian priors (L2 regularization, $2\sigma^2 = 1$ is a good default), virtual data and count cutoffs are smoothing options, with Gaussian priors the recommended one (L4).

## Review questions

1. Define entropy as expected surprise. What happens to the maximum attainable entropy as constraints are added?
2. Given tag counts NN 3, NNS 5, NNP 11, NNPS 13, VBZ 3, VBD 1, what is the maxent distribution with constraints $f_N$ and $f_P$?
3. Why does adding the same feature twice not change a maxent model, unlike Naive Bayes?
4. In the 2×2 interaction example, why do features A and B give 4/9 to the AB cell, and what fixes it?
5. How can a conditional model $P(c \mid d)$ be seen as a joint maxent model?
6. Why is the optimal weight infinite for 4 heads and 0 tails? Name two remedies.
7. Write the gradient of the penalized log-likelihood with a zero-mean Gaussian prior. What does it imply at the optimum?
8. Why do count cutoffs usually hurt accuracy when proper smoothing is used?

> [!question]- Short answers
> 1. $H(p) = E_p[\log_2(1/p_x)] = -\sum_x p_x \log_2 p_x$. Each constraint shrinks the feasible set, so the maximum entropy goes down (and the data likelihood up).
> 2. $f_N$ fixes nouns at 32/36 and $f_P$ fixes proper nouns at 24/36; within each set mass is uniform: NN 4/36, NNS 4/36, NNP 12/36, NNPS 12/36, VBZ 2/36, VBD 2/36.
> 3. The constraint $E[f] = \hat{E}[f]$ is the same whether stated once or twice; the model just splits the weight between the copies ($\lambda' + \lambda'' = \lambda$). Naive Bayes multiplies in each copy separately.
> 4. The AB cell is the only one where both features fire, so its score is $e^{\lambda_A + \lambda_B}$, and the solution consistent with A = 2/3 and B = 2/3 is the product 2/3 × 2/3 = 4/9. Adding a conjunction feature AB with expectation 1/3 (or a feature for {AB, Ab, aB}) reproduces the data.
> 5. Fix every data marginal $P(d) = \hat{P}(d)$ by adding one feature per observed $d$; then $P(c, d) = P(c \mid d)\hat{P}(d)$, only the conditional can vary, and maximizing joint and conditional likelihood are equivalent.
> 6. $\log P = 4\lambda - 4\log(1 + e^{\lambda})$ increases for all $\lambda$, approaching 0 as $\lambda \to \infty$. Remedies: early stopping, a Gaussian prior (L2 regularization), virtual data (e.g. 5/1).
> 7. $\partial/\partial\lambda_i = \text{actual}(f_i) - \text{predicted}(f_i, \lambda) - \lambda_i/\sigma^2$. At the optimum the predicted count is slightly below the actual count, by $\lambda_i/\sigma^2$, and the weights stay finite.
> 8. A cutoff sets rare features' weights to exactly zero (a zero-variance prior), discarding information that a Gaussian prior would keep in a shrunk form; it is mainly worth doing to save memory.

## References

- Coursera NLP (Christopher Manning), Week 5.1 decks `slides_05-01` to `slides_05-04` and transcripts (private course material, not published).
- Works cited on the slides: Toutanova et al. (2003), POS tagging with and without smoothing.

Back to [[Library/natural-language-processing/coursera/index|Natural Language Processing Coursera]] · [[Library/natural-language-processing/index|Natural Language Processing]].
