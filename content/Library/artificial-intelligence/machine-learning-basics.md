---
title: "Lecture 5.1 — Machine Learning: Basic Concepts"
note_id: artificial-intelligence-machine-learning-basics
lang: en
type: article
order: 51
sources:
  - Lecture5-P1-Machine Learning (local teaching source) (slides 1–23)
  - Artificial Intelligence Foundations syllabus (local source) (course syllabus, §2, §5)
reading: "Russell & Norvig, Artificial Intelligence: A Modern Approach, 4th ed., Chapter 19 (§19.1–19.2)"
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - artificial-intelligence
  - machine-learning
  - lecture
publish: true
subject: artificial-intelligence
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** Lecture slides `Lecture5-P1-Machine Learning (local teaching source)`. **(S12)** = slide 12. Several slides are images, research showcases or a video (S9, S13–S14, S16, S19); they are only summarized.
> **Original vs. supplementary.** Normal paragraphs restate the lecture with slide references. Blocks titled **Supplementary** add explanations and code that are not on the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Exam focus.** The **Exam focus** section near the end lists what an exam is likely to ask and which ideas are easy to confuse.

## Why this lecture matters

The first two parts of the course built intelligence by hand: we wrote the search problem, the heuristic, the rules or the probabilities. **Machine learning** lets the agent build these things **from data** instead: a spam filter learns from labelled emails, a recommender from what users clicked. This short lecture gives the map of the field before the algorithms of the next lectures: what learning is and why an agent needs it, the main settings (**supervised**, **unsupervised**, **semi-supervised**, **reinforcement** learning), the main task types (**regression** vs **classification**, binary vs multi-class vs multi-label, clustering and dimensionality reduction), and where ML sits next to statistics, data science and AI. Exams usually ask you to classify a described task into the right setting and type.

This short lecture opens **Part III — Machine learning**, in which "techniques such as decision trees and neural networks allow the agent to operate autonomously" (syllabus §2). The syllabus lists "Machine learning: basic concepts" with outcome G2.4, "explain the fundamental concepts of machine learning" (§5). It defines machine learning, motivates learning agents, and surveys the four families — supervised, unsupervised, semi-supervised and reinforcement learning — before Lecture 5.2 (decision trees) and Lecture 6.1 (neural networks).

**Learning objectives.** After this lecture you should be able to:

- define machine learning and explain why an agent should learn;
- distinguish supervised, unsupervised, semi-supervised and reinforcement learning by their data and feedback;
- distinguish regression from classification, binary from multi-class, and single-label from multi-label classification;
- name common unsupervised tasks (clustering, dimensionality reduction, association analysis) and their uses;
- place machine learning among statistics, data science and artificial intelligence.

**Roadmap.**

1. What machine learning is, and why agents should learn (§1).
2. Supervised learning: regression and classification (§2).
3. Unsupervised learning: clustering, dimensionality reduction, association analysis (§3).
4. Semi-supervised and reinforcement learning (§4).
5. The landscape: ML, statistics, data science, AI (§5).
6. Python code (§6, supplementary).

**Before you start:** [[Library/artificial-intelligence/introduction-to-ai|Lecture 0]] (agents). No other machine-learning knowledge is needed.

## 1. What is machine learning?

**Machine learning** gives machines the ability to **learn from past experience** in order to **identify patterns and make predictions** (S2). Approaches are traditionally grouped into four categories (S2): supervised, unsupervised, semi-supervised and reinforcement learning.

**Why learning agents?** (S3)

| Reason | Example |
| --- | --- |
| The designers cannot anticipate every future situation | a maze-navigation robot must learn the layout of each new maze |
| The environment changes over time | a stock-price predictor must adapt to sudden changes, from boom to bust |
| Nobody knows how to program a solution | face recognition, fingerprint recognition |

> [!note] Supplementary — learning in agent terms
> In Lecture 0 an agent maps percepts to actions. A learning agent improves that mapping from experience instead of having every rule written in advance — exactly what the hand-built search heuristics and logic rules of Parts I–II could not do.

## 2. Supervised learning

A supervised model learns from **labeled examples** to map inputs to outputs; each example is a pair (input $x$, output $y$) (S4). A learning algorithm turns the labeled data $X, y$ into a **model**, which predicts $\hat{y}$ for new inputs (S4). Slide 5 illustrates with fruit images labeled *Apple*, *Grapes*, *Broccoli*: after training, the model predicts the label of a new image.

**Regression vs. classification** (S6):

- **Regression** predicts a **continuous** dependent variable (e.g. a price).
- **Classification** predicts a **categorical** dependent variable (a class).

**Kinds of classification** (S7–S8):

| Distinction | Meaning | Example |
| --- | --- | --- |
| Binary | two classes | spam detection (spam / not spam) |
| Multi-class | more than two classes | object detection (car, person, dog, …) |
| Single-label | exactly one of several **mutually exclusive** classes | a fruit is either "Apple" or "Banana", not both |
| Multi-label | several **non-exclusive** classes at once | an image tagged both "Beach" and "Sunset" |

Slide 9 shows research applications by HCMUS groups: classifying protein structures at several levels, 3D brain-tumor segmentation (Huynh et al., PSIVT) and polyp segmentation (MEGANet, Bui et al., WACV 2024).

> [!example] Supplementary — a regression and a classification in numbers
> *Regression:* fitting the least-squares line to $(1, 2.1), (2, 3.9), (3, 6.2), (4, 7.8), (5, 10.1)$ gives $y \approx 1.99x + 0.05$, so the prediction at $x = 6$ is about 11.99 — a number. *Classification:* a 1-nearest-neighbor classifier trained on (weight, diameter) of apples and grapes labels a new fruit (160 g, 7.2 cm) as *Apple* — a category. Both are supervised: the training data carry the answers. (Code in Section 6.)

> [!question]- Check yourself — supervised learning
> - Regression or classification? (a) predict a house price; (b) decide whether an email is spam; (c) recognize a handwritten digit 0–9. *(a) regression (continuous output); (b) binary classification; (c) multi-class classification (S4–S8).*
> - Multi-class vs multi-label? *Multi-class: exactly one label out of several; multi-label: several labels at once, e.g. a photo tagged "beach" and "sunset" (S4–S8).*

## 3. Unsupervised learning

An unsupervised model learns from **unlabeled examples** to describe patterns and insights in the data (S10). Slide 11: unlabeled data are grouped by the trained model into categories (Group 1, 2, 3) that nobody named in advance.

Common tasks (S12):

| Task | Input → output | Example applications (S13–S14) |
| --- | --- | --- |
| **Clustering** | raw data points → clustered points | biology (a taxonomy of living things), community detection in social networks, document clustering in information retrieval |
| **Dimensionality reduction** | high-dimensional → low-dimensional data | visualization, compression |
| **Association analysis** | transactional data → relationships | items bought together |
| (also) **Outlier detection** | — | finding unusual points (S13) |

Slide 14 shows an analysis of Twitter and YouTube during the 2020 US elections (Shevtsov et al., arXiv 2020) as an unsupervised-learning case study.

> [!example] Supplementary — k-means on six points
> With $k = 2$ and starting centers 1.0 and 2.0, k-means on $\{1.0, 1.5, 2.0, 8.0, 8.5, 9.0\}$ converges to the clusters $\{1.0, 1.5, 2.0\}$ and $\{8.0, 8.5, 9.0\}$ with centers 1.5 and 8.5. No labels were used: the groups come from the data's structure.

## 4. Semi-supervised and reinforcement learning

**Semi-supervised learning** (S15): the model is trained with a **small amount of labeled data and a large amount of unlabeled data**. Slide 16 shows an HCMUS example: semi-supervised learning with a capsule network for video action detection (RIVF 2023) — labeling every frame of every video is expensive.

**Reinforcement learning (RL)** (S17–S18): the agent learns by **interacting with the environment**, receiving **rewards** for its actions. Learning to ride a bike by trial and error is the slide's analogy (S18); slide 19 is a demonstration video. (Reinforcement learning is listed in the syllabus teaching plan, but no slide deck for it is available.)

> [!tip] Supplementary — what the feedback looks like
> | Family | Training signal | Typical output |
> | --- | --- | --- |
> | Supervised | correct answer $y$ for each input | a predictor $x \mapsto \hat{y}$ |
> | Unsupervised | none | groups, low-dimensional codes, rules |
> | Semi-supervised | answers for a few inputs | a predictor that also exploits unlabeled data |
> | Reinforcement | a reward after acting, possibly delayed | a policy: state → action |

> [!question]- Check yourself — other settings
> - Which setting? (a) group customers by buying behaviour, without labels; (b) a robot learns to walk from rewards; (c) 100 labelled and 10,000 unlabelled images. *(a) unsupervised (clustering); (b) reinforcement learning; (c) semi-supervised (S10–S18).*
> - Give two uses of dimensionality reduction. *Visualizing high-dimensional data; compressing features before another algorithm (S10–S14).*

## 5. The landscape

- **Families of algorithms** (S20, a non-exhaustive list): regression, regularization, instance-based, dimensionality reduction, clustering, decision tree, support vector machines, association rule learning, artificial neural networks, Bayesian, ensemble, evolutionary, deep learning, learning classifier systems.
- **Related areas** (S21): machine learning (supervised, unsupervised, reinforcement) lies inside artificial intelligence, which is part of computer science; it overlaps statistics and mathematics, and, with domain knowledge and data, forms **data science** (data mining, predictive analytics, modeling, pattern recognition).
- Machine learning is a key step of the **data-science process**, giving tools to analyze data for better insight, and the challenges of massive data motivate new learning algorithms (S22).

> [!note] Supplementary — links to the rest of the course
> Several families above already appeared: evolutionary algorithms (Lecture 1.3), Bayesian methods (Lecture 4.3). Decision trees come next (Lecture 5.2), then artificial neural networks (Lecture 6.1).

## 6. Supplementary — the three settings in a few lines of Python

```python
# Supervised regression: least-squares line y = a*x + b (continuous target, slide 6).
xs, ys = [1, 2, 3, 4, 5], [2.1, 3.9, 6.2, 7.8, 10.1]
n = len(xs)
mx, my = sum(xs) / n, sum(ys) / n
a = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs)
b = my - a * mx
print(f"regression: y = {a:.2f}x + {b:.2f}; prediction at x = 6: {a * 6 + b:.2f}")

# Supervised classification: 1-nearest neighbour on labelled fruit (categorical target, slides 5-6).
fruit = [((150, 7.0), "Apple"), ((170, 7.5), "Apple"), ((5, 1.5), "Grapes"), ((6, 1.7), "Grapes")]  # (weight g, diameter cm)
nearest = lambda q: min(fruit, key=lambda ex: sum((u - v) ** 2 for u, v in zip(ex[0], q)))[1]
print("classification:", nearest((160, 7.2)), nearest((7, 1.6)))

# Unsupervised: k-means with k = 2 on unlabelled 1-D points (clustering, slides 11-12).
points, centers = [1.0, 1.5, 2.0, 8.0, 8.5, 9.0], [1.0, 2.0]
for _ in range(10):
    groups = [[p for p in points if min(range(2), key=lambda k: abs(p - centers[k])) == k] for k in range(2)]
    centers = [sum(g) / len(g) for g in groups]
print("clusters:", groups, "centers:", centers)
# regression: y = 1.99x + 0.05; prediction at x = 6: 11.99
# classification: Apple Grapes
# clusters: [[1.0, 1.5, 2.0], [8.0, 8.5, 9.0]] centers: [1.5, 8.5]
```

## Exam focus

> [!tip] What an exam is likely to ask
> - **Define machine learning** and give reasons an agent should learn (S2–S3).
> - **Classify a task** into supervised, unsupervised, semi-supervised or reinforcement learning, from its data and feedback (S4–S18).
> - **Regression vs classification**; binary vs multi-class vs multi-label (S4–S8).
> - **Unsupervised tasks**: clustering, dimensionality reduction, association analysis, outlier detection, with an example each (S10–S14).
> - **How ML relates** to statistics, data science and AI (S20–S22).

## Common misconceptions and important distinctions

- **Regression vs. classification is about the output type** (continuous vs. categorical), not the algorithm: decision trees and neural networks can do both.
- **Multi-class ≠ multi-label.** Multi-class: one label out of many; multi-label: several labels at once.
- **Unsupervised ≠ "no structure".** The algorithm finds structure without being told the answers; interpreting the groups is up to us.
- **Semi-supervised still uses labels** — just few of them; reinforcement learning uses rewards, not labels.
- **Machine learning is a part of AI**, not a synonym for it; Parts I–II of this course were AI without learning.

## Summary

- Machine learning lets machines learn from experience to find patterns and predict; agents need it because designers cannot foresee everything, environments change, and some solutions cannot be programmed.
- Supervised learning learns from labeled pairs; it is regression (continuous) or classification (categorical: binary or multi-class, single- or multi-label).
- Unsupervised learning describes unlabeled data: clustering, dimensionality reduction, association analysis, outlier detection.
- Semi-supervised learning combines few labels with much unlabeled data; reinforcement learning learns from rewards through interaction.
- ML is one part of AI and a key tool of data science, alongside statistics and domain knowledge.

## Key terms

| Term | Plain meaning |
| --- | --- |
| **machine learning** | improving at a task from experience (data) instead of explicit programming |
| **supervised learning** | learning from examples with the correct answers (labels) |
| **regression / classification** | predicting a number / predicting a category |
| **binary / multi-class / multi-label** | two classes / one of many classes / several labels at once |
| **unsupervised learning** | finding structure in data without labels |
| **clustering** | grouping similar examples |
| **dimensionality reduction** | describing data with fewer features |
| **semi-supervised learning** | learning from a few labelled and many unlabelled examples |
| **reinforcement learning** | learning by acting and receiving rewards |

## Review questions

1. Give the three reasons for building learning agents, with an example of each.
2. What is the training data of a supervised model, and what does the model output?
3. Classify each task as regression or classification: house price, email spam, tomorrow's temperature, handwritten digit.
4. Is tagging photos with all objects they contain multi-class or multi-label?
5. Name three unsupervised tasks and an application of each.
6. When is semi-supervised learning useful?
7. How does the training signal in reinforcement learning differ from supervised learning?
8. Where does machine learning sit relative to AI, statistics and data science?

> [!question]- Short answers
> 1. Unanticipated situations (new mazes), changing environments (stock market), no known program (face recognition).
> 2. Labeled pairs $(x, y)$; a prediction $\hat{y}$ for a new input.
> 3. Regression, classification, regression, classification.
> 4. Multi-label (several non-exclusive labels per photo).
> 5. Clustering (document grouping), dimensionality reduction (visualization), association analysis (products bought together); also outlier detection.
> 6. When labels are expensive but unlabeled data are plentiful (e.g. video frames).
> 7. RL receives rewards (possibly delayed) for its own actions, not the correct answer for each input.
> 8. ML is a subfield of AI (within computer science), overlapping statistics; with domain knowledge and data it forms the core of data science.

## References

- Lecture slides: `Lecture5-P1-Machine Learning (local teaching source)`, Artificial Intelligence Foundations Artificial Intelligence (private course material, not published).
- Artificial Intelligence Foundations syllabus: `Artificial Intelligence Foundations syllabus (local source)`, §2 and §5 (private).
- Slide 23 acknowledgements: Maria-Florina Balcan, *Introduction to Machine Learning* 10-401, Carnegie Mellon University, Spring 2018; Ryan Urbanowicz, *An Introduction to Machine Learning*, PA CURE Machine Learning Workshop, University of Pennsylvania.
- Research works shown on slides 9, 14 and 16 are cited there by authors and venues; they are examples, not required reading.
- Stuart Russell and Peter Norvig, *Artificial Intelligence: A Modern Approach*, 4th ed., Pearson, 2020 — Chapter 19, "Learning from Examples" (textbook listed in the syllabus).

Previous: [[Library/artificial-intelligence/bayesian-networks|Lecture 4.3]] · Course: [[Library/artificial-intelligence/index|Artificial Intelligence Foundations]] · Exam preparation: [[Library/artificial-intelligence/study-review|Artificial Intelligence Foundations exam preparation]]
