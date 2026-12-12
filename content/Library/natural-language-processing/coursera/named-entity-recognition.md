---
title: Coursera 4.2 — Named Entity Recognition and Maximum Entropy Sequence Models
note_id: natural-language-processing-coursera-named-entity-recognition
lang: en
type: article
order: 42
sources:
  - slides 04-02-Introducing the Tasks-v2 (local teaching source) (L1, slides 1–10) & transcript
  - slides 04-02-Evaluation of Named Entity Recognition-v2 (local teaching source) (L2, slides 1–4) & transcript
  - slides 04-02-Sequence Models for Named Entity Recognition (local teaching source) (L3, slides 1–7) & transcript
  - slides 04-02-Maximum Entropy Sequence Models-v2 (local teaching source) (L4, slides 1–11) & transcript
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - natural-language-processing
  - coursera
  - information-extraction
  - ner
  - memm
  - sequence-labeling
  - lecture
publish: true
subject: natural-language-processing
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** The four lessons of the Coursera folder `[4-2]Week 4 - Named entity recognition and Maximum Entropy Sequence Models` (Christopher Manning): slides and transcripts. **(L3 S5)** = lesson 3, slide 5.
> **Original vs. supplementary.** Normal paragraphs restate the slides and the spoken explanation. Blocks titled **Supplementary** add worked examples and runnable Python that are not in the lessons.
> **Review status.** Generated from the slides and transcripts, not yet reviewed by the note owner.

## Overview

This folder applies the maxent classifiers of [[Library/natural-language-processing/coursera/maximum-entropy-classifiers|Coursera 4.1]] to **sequences**. It introduces information extraction and its key sub-task, named entity recognition (L1); shows how precision, recall and $F_1$ are computed per entity and why boundary errors are punished twice (L2); sets up NER as token labeling with IO or IOB encodings and rich features such as character substrings and word shapes (L3); and builds **maximum entropy Markov models (MEMMs)**, decoded greedily, with a beam or with Viterbi, ending with a brief look at CRFs (L4).

**Learning objectives.** After this folder you should be able to:

- describe information extraction and named entity recognition and their uses;
- compute entity-level precision, recall and $F_1$, and explain why a boundary error counts as both a false positive and a false negative;
- encode entities with IO and IOB labels and state the trade-off between them;
- design NER features: words, context, POS tags, previous labels, character substrings and word shapes;
- explain how an MEMM makes local maxent decisions conditioned on previous labels, and compare greedy, beam and Viterbi inference;
- state how a CRF differs from an MEMM.

## 1. Information extraction and named entity recognition (L1)

**Information extraction (IE)** systems (L1 S2):

- find and understand limited relevant parts of texts;
- gather information from many pieces of text;
- produce a structured representation of the relevant information: **relations** in the database sense, a.k.a. a **knowledge base**.

Their goals are (1) to organize information so that it is useful to people and (2) to put information in a semantically precise form that allows further inferences by computer algorithms (L1 S2).

IE extracts clear, factual information — roughly, *who did what to whom when?* (L1 S3). For example, from company reports it gathers earnings, profits, board members and headquarters. The sentence *"The headquarters of BHP Billiton Limited, and the global headquarters of the combined BHP Billiton Group, are located in Melbourne, Australia."* yields the relation `headquarters("BHP Biliton Limited", "Melbourne, Australia")`. Another domain is learning drug–gene product interactions from the medical literature (L1 S3).

**Low-level IE** is now common in applications such as Apple or Google mail and web indexing, and often seems to be based on regular expressions and name lists (L1 S4). The transcript's examples: Apple Mail recognizes a date and offers to create a calendar event; Google answers the query *bhp billiton headquarters* with "Best guess for BHP Billiton Ltd. Headquarters is Melbourne, London" (L1 S5) — just about correct, given the company's dual structure.

**Named entity recognition (NER)** is a very important sub-task: **find and classify names in text** (L1 S6–S8). In *"The decision by the independent MP Andrew Wilkie to withdraw his support for the minority Labor government … When, after the 2010 election, Wilkie, Rob Oakeshott, Tony Windsor and the Greens agreed to support Labor …"*, the system first finds the extent of each name (for example the two tokens *Andrew Wilkie*) and then classifies it: Person (*Andrew Wilkie*, *Rob Oakeshott*, *Tony Windsor*), Organization (*Labor*, *the Greens*), Date (*2010*), Location (L1 S8).

The transcript explains the name: an *entity* was meant to be a discrete thing in the world, and a *named* entity one with a name (a person, but not the chair they sit in). In practice NER means picking out easily distinguishable names and similar items; **dates, times and quantities are normally included**, although they are not entities in the original sense.

**Uses** (L1 S9):

- named entities can be indexed, linked off, etc.;
- sentiment can be attributed to companies or products;
- many IE relations are associations between named entities;
- in question answering, answers are often named entities.

Concretely, many web pages tag entities with links to bio or topic pages; services such as Reuters' OpenCalais, Evri, AlchemyAPI and Yahoo's Term Extraction do this; and Apple/Google/Microsoft provide smart recognizers for document content (L1 S9).

## 2. Evaluating NER (L2)

**The task** (L2 S2) is to predict entities in a text: *Foreign Ministry* (ORG), *spokesman* (O), *Shen Guofang* (PER), *told* (O), *Reuters* (ORG). Entities can span several tokens, so the system must get both the **boundaries** and the **class** right. The standard evaluation is **per entity, not per token** (L2 S2).

In the transcript's example there are three gold entities; if the system finds *Foreign Ministry* and *Reuters* correctly but misses *Shen Guofang*, it has 2 true positives and 1 false negative: precision 100%, recall 2/3.

**Boundary errors** (L2 S3). Precision and recall are straightforward when there is one grain size (documents, as in IR or text categorization), but behave oddly for IE/NER, where **boundary errors are common**. In *First Bank of Chicago announced earnings …* the gold entity is *First Bank of Chicago* (ORG), but a system that labels only *Bank of Chicago* makes a boundary error (*First* is also a common noun, so the mistake is understandable):

- the gold claim "ORG over tokens 1–4" is not matched: a **false negative**;
- the system claim "ORG over tokens 2–4" is wrong: a **false positive**.

The near-miss **counts as both a false positive and a false negative**, so **selecting nothing would have been better** (L2 S3). Other metrics, such as the **MUC scorer**, give partial credit according to complex rules; but because how much partial credit to give is arbitrary, most of the field uses the plain $F_1$ measure (L2 S3, transcript).

> [!example] Supplementary — a near-miss can lower $F_1$
> Suppose a document has four gold entities and the system finds three exactly. If it also outputs the near-miss *Bank of Chicago*, it has 3 TP, 1 FP and 1 FN: $P = R = F_1 = 0.75$. If it outputs nothing for that entity, it has 3 TP, 0 FP and 1 FN: $P = 1$, $R = 0.75$, $F_1 = 0.86$. The Python in Section 5 computes both.

## 3. Sequence models for NER (L3)

**The machine-learning approach** (L3 S2):

- **Training.** (1) Collect a set of representative training documents; (2) label each token with its entity class or other (**O**); (3) design feature extractors appropriate to the text and classes; (4) train a sequence classifier to predict the labels from the data.
- **Testing.** (1) Receive a set of testing documents; (2) run sequence-model inference to label each token; (3) output the recognized entities.

**Encoding classes** (L3 S3). For *Fred showed Sue Mengqiu Huang 's new painting*:

| Token | IO encoding | IOB encoding |
| --- | --- | --- |
| Fred | PER | B-PER |
| showed | O | O |
| Sue | PER | B-PER |
| Mengqiu | PER | B-PER |
| Huang | PER | I-PER |
| 's | O | O |
| new | O | O |
| painting | O | O |

- **IO (inside–outside)** is the natural scheme, but it **cannot separate adjacent entities of the same class**: *Sue Mengqiu Huang* comes out as one person instead of two.
- **IOB** prefixes each class with **B** (beginning) or **I** (inside), so *Sue* and *Mengqiu Huang* are separate.

The cost (transcript): with $C$ entity classes, IO needs $C + 1$ labels and IOB needs $2C + 1$. Sequence models raise the label count to the order of the model (at least squaring it), so IOB runs considerably slower. Manning reveals that the **Stanford NER uses IO encoding**, because it is much faster and the limitation rarely matters: adjacent entities are usually of *different* classes (which IO handles), and even IOB-trained systems almost always tag cases like *Sue Mengqiu Huang* as one three-token name anyway, because more labels worsen sparsity and the boundary is genuinely hard to see.

**Features for sequence labeling** (L3 S4):

- **Words:** the current word (essentially a learned dictionary), the previous/next word (context; e.g. words after *at* or *to* are more likely locations).
- **Other inferred linguistic classification:** part-of-speech tags (of the current, previous and next words).
- **Label context:** the previous (and perhaps next) label. Only these features make the model a **sequence** model: if *John* is a person name, the next token is likely part of it too (transcript).

**Word substrings** (L3 S5). Character subsequences help on rare and unseen words. In Joseph Smarr's data with five classes (drug, company, movie, place, person; examples *Cotrimoxazole*, *Wethersfield*, *Alien Fury: Countdown to Invasion*):

- a term containing **oxa** was a **drug** 100% of the time (a categorical feature);
- a term containing a **colon** was almost always a **movie**;
- a term ending in **field** could be a place, person (*David Copperfield*), movie or company, but was a **place** over two-thirds of the time — still a very useful feature (transcript).

**Word shapes** (L3 S6) map words to a simplified representation encoding length, capitalization, numerals, Greek letters, internal punctuation, etc. The idea is credited to Michael Collins (transcript). In the scheme shown:

- capital letters map to `X`, lower-case to `x`, digits to `d`, and punctuation such as `-`, `:`, `.` to itself;
- words of up to four characters are encoded in full, so the length shows (*XP* → `XX`);
- for longer words, the first two and last two characters are encoded, and the middle is replaced by the **set** of character types it contains, in a fixed canonical order (the dash comes before `x`).

| Word | Shape |
| --- | --- |
| Varicella-zoster | `Xx-xxx` |
| mRNA | `xXXX` |
| CPA1 | `XXXd` |

Shapes are much denser than individual rare words but record useful attributes: is there a digit, is it capitalized, all caps, odd capitals at the end (transcript).

## 4. Maximum entropy sequence models (L4)

**Sequence problems** (L4 S2). Many NLP problems have data that are a sequence of characters, words, phrases, lines or sentences, and the task can be seen as **labeling each item**:

| Task | Items | Labels |
| --- | --- | --- |
| POS tagging | *Chasing opportunity in an age of upheaval* | VBG NN IN DT NN IN NN |
| Named entity recognition | *Murdoch discusses future of News Corp.* | PERS O O O ORG ORG |
| Word segmentation (Chinese) | characters | **B** (begins a word) / **I** (continues it) |
| Text segmentation (FAQ) | lines or sentences | **Q** (question) / **A** (answer) |

The transcript explains the encodings: for Chinese word segmentation, a B starts a new word and each following I extends it; for an FAQ page, each line is classified as a question or an answer line, and consecutive A lines form one answer.

**MEMMs** (L4 S3). In a **conditional Markov model (CMM)**, also called a **maximum entropy Markov model (MEMM)**, the classifier makes **a single decision at a time, conditioned on evidence from observations and previous decisions**; a larger space of sequences is usually explored via search (Ratnaparkhi 1996; Toutanova et al. 2003).

**Example: POS tagging** (L4 S3–S5). Tagging *The Dow fell 22.6 %* left to right, with *The/DT Dow/NNP fell/VBD* already tagged, the decision point is *22.6*. The local context gives the features

| Feature | Value |
| --- | --- |
| $W_0$ | 22.6 |
| $W_{+1}$ | % |
| $W_{-1}$ | fell |
| $T_{-1}$ | VBD |
| $T_{-1}$-$T_{-2}$ | NNP-VBD |
| hasDigit? | true |

Scoring each labeling decision is **no more complex than a standard classification decision**: assume labels for prior positions, then use features of those labels and of the observed data (current, previous and next words) to predict the current label (L4 S4). POS features can include current, previous and next words alone or together; the previous one, two or three tags; and word-internal features such as word types, suffixes and dashes (L4 S5). The hasDigit feature generalizes over numbers the model knows nothing about individually (transcript).

**Inference in systems** (L4 S6). At the **local level**, each decision is a maxent classifier: local data → feature extraction → features and label → optimization (conjugate gradient) with smoothing (quadratic penalties). At the **sequence level**, a sequence-model inference procedure combines the local decisions into a label sequence.

**Three inference methods** (L4 S7–S9):

| Method | How it works | Pros | Cons |
| --- | --- | --- | --- |
| **Greedy** | start at the left; at each position the classifier assigns a label, using previous labels and observed data | fast, no extra memory, very easy to implement; with rich features including observations to the right it may perform quite well | commits to errors it cannot recover from |
| **Beam** | keep the top $k$ complete sequences at each position; extend each in every local way; the extensions compete for the $k$ slots at the next position | fast; beam sizes of 3–5 are almost as good as exact inference in many cases; easy (no dynamic programming) | inexact: the globally best sequence can fall off the beam |
| **Viterbi** | dynamic programming (memoization) | exact: returns the globally best sequence | needs a small window of state influence (e.g. the past two states); harder to implement long-distance state–state interactions (though beam inference rarely "resurrects" long-distance sequences anyway) |

**Conditional random fields** (L4 S10; Lafferty, Pereira and McCallum 2001). A CRF is a **whole-sequence conditional model rather than a chaining of local models**. Its equation looks like the maxent one,

$$P(c \mid d, \lambda) = \frac{\exp \sum_i \lambda_i f_i(c, d)}{\sum_{c'} \exp \sum_i \lambda_i f_i(c', d)},$$

but the space of $c$ is now the space of **label sequences**. If the features $f_i$ remain local, the conditional sequence likelihood can still be computed exactly by dynamic programming. Training is slower, but CRFs avoid **causal-competition biases** of chained local models. CRFs (or a max-margin variant) are seen as the state of the art, but in practice they usually work much the same as MEMMs, especially with rich features conditioning on observations both before and after the current position (L4 S10, transcript).

> [!note] Supplementary — what "causal-competition bias" refers to
> In an MEMM each local distribution $P(t_i \mid t_{i-1}, \text{observations})$ is normalized separately, so a state with few likely successors passes nearly all its probability mass on regardless of the next observation. This is usually called the **label bias problem** (the name used by Lafferty et al. 2001). A CRF normalizes once over whole sequences, so evidence later in the sentence can lower the score of an earlier transition.

## 5. Supplementary — encodings, evaluation, shapes and decoding in Python

The program decodes entities from the IO and IOB labelings of L3 S3; computes entity-level scores for the boundary-error example; implements the word-shape scheme of L3 S6; and compares greedy, beam and exhaustive (Viterbi-equivalent) decoding on a made-up three-word example where greedy decoding goes wrong.

```python
import math
from itertools import product

# L3 S3: IO vs IOB encoding of "Fred showed Sue Mengqiu Huang 's new painting"
tokens = ["Fred", "showed", "Sue", "Mengqiu", "Huang", "'s", "new", "painting"]
io = ["PER", "O", "PER", "PER", "PER", "O", "O", "O"]
iob = ["B-PER", "O", "B-PER", "B-PER", "I-PER", "O", "O", "O"]

def entities(labels):
    spans, start, cls = [], None, None
    for i, lab in enumerate(labels + ["O"]):
        kind = lab.split("-")[-1]
        new = lab.startswith("B-") or kind != cls
        if start is not None and (lab == "O" or new):
            spans.append((" ".join(tokens[start:i]), cls))
            start, cls = None, None
        if lab != "O" and start is None:
            start, cls = i, kind
    return spans

print("IO entities: ", entities(io))
print("IOB entities:", entities(iob))

# L2 S3: entity-level precision/recall/F1 with a boundary error
def prf(gold, guess):
    tp = len(gold & guess)
    p = tp / len(guess) if guess else 0.0
    r = tp / len(gold)
    return round(p, 2), round(r, 2), round(2 * p * r / (p + r), 2) if p + r else 0.0

# gold: four entities; "First Bank of Chicago" spans tokens 1-4, the system guesses 2-4
gold = {(1, 4, "ORG"), (9, 9, "PER"), (15, 16, "LOC"), (20, 21, "ORG")}
right = {(9, 9, "PER"), (15, 16, "LOC"), (20, 21, "ORG")}
print("with boundary error:", prf(gold, right | {(2, 4, "ORG")}), "| leaving it out:", prf(gold, right))

# L3 S6: word shapes (first two and last two characters kept, middle reduced to a set)
def char_class(ch):
    return "X" if ch.isupper() else "x" if ch.islower() else "d" if ch.isdigit() else ch

def shape(word):
    mapped = [char_class(ch) for ch in word]
    if len(word) <= 4:
        return "".join(mapped)
    middle = "".join(sorted(set(mapped[2:-2])))          # canonical order: '-' < 'X' < 'd' < 'x'
    return "".join(mapped[:2]) + middle + "".join(mapped[-2:])

print("shapes:", {w: shape(w) for w in ["Varicella-zoster", "mRNA", "CPA1", "XP", "22.6"]})

# L4 S7-S9: greedy vs beam vs Viterbi with a local model P(tag_i | tag_{i-1}, word_i)
tags = ["N", "V"]
local = {  # toy numbers: N looks best for "time", but the best sequence starts with V
    ("<s>", "time"): {"N": 0.6, "V": 0.4},
    ("N", "flies"): {"N": 0.55, "V": 0.45},
    ("V", "flies"): {"N": 0.9, "V": 0.1},
    ("N", "fast"): {"N": 0.1, "V": 0.9},
    ("V", "fast"): {"N": 0.2, "V": 0.8},
}
words = ["time", "flies", "fast"]

def score(seq):
    prev, s = "<s>", 0.0
    for w, t in zip(words, seq):
        s += math.log(local[(prev, w)][t])
        prev = t
    return s

def greedy():
    prev, seq = "<s>", []
    for w in words:
        t = max(tags, key=lambda x: local[(prev, w)][x])
        seq.append(t)
        prev = t
    return seq

def beam(k):
    hyps = [([], 0.0)]
    for w in words:
        ext = [(s + [t], sc + math.log(local[(s[-1] if s else "<s>", w)][t])) for s, sc in hyps for t in tags]
        hyps = sorted(ext, key=lambda x: -x[1])[:k]
    return hyps[0][0]

best = max(product(tags, repeat=len(words)), key=score)   # exhaustive = what Viterbi finds
for name, seq in [("greedy", greedy()), ("beam k=1", beam(1)), ("beam k=2", beam(2)), ("exact", list(best))]:
    print(f"{name:9s} {' '.join(seq)}  P={math.exp(score(seq)):.3f}")
# IO entities:  [('Fred', 'PER'), ('Sue Mengqiu Huang', 'PER')]
# IOB entities: [('Fred', 'PER'), ('Sue', 'PER'), ('Mengqiu Huang', 'PER')]
# with boundary error: (0.75, 0.75, 0.75) | leaving it out: (1.0, 0.75, 0.86)
# shapes: {'Varicella-zoster': 'Xx-xxx', 'mRNA': 'xXXX', 'CPA1': 'XXXd', 'XP': 'XX', '22.6': 'dd.d'}
# greedy    N N V  P=0.297
# beam k=1  N N V  P=0.297
# beam k=2  V N V  P=0.324
# exact     V N V  P=0.324
```

Reading the output:

- IO merges *Sue* and *Mengqiu Huang* into one entity; IOB keeps three entities.
- Dropping the near-miss raises $F_1$ from 0.75 to 0.86.
- The shapes match L3 S6 and the transcript's *XP* example.
- Greedy decoding (= beam of size 1) commits to N for *time* and ends with probability 0.297; a beam of 2 keeps the V hypothesis alive and finds the exact best sequence, 0.324. The probabilities are invented for illustration.

## Common misconceptions and important distinctions

- **Per-entity, not per-token, evaluation.** NER is scored on whole entities (boundaries and class); labelling three of four tokens correctly is still a complete miss (L2 S2–S3).
- **A boundary error is two errors.** It produces one FP and one FN, so an incomplete answer can score worse than no answer (L2 S3).
- **IOB is more expressive, not necessarily better.** It distinguishes adjacent same-class entities, but costs $2C + 1$ labels and rarely helps in practice; Stanford NER uses IO (L3 S3, transcript).
- **Label features make it a sequence model.** Word, context and POS features alone give an independent per-token classifier; features of previous labels are what make an MEMM (L3 S4, L4 S3).
- **MEMM vs. CRF.** An MEMM chains locally normalized maxent decisions; a CRF normalizes over whole sequences. Both are conditional log-linear models and often perform similarly (L4 S3, S10).
- **Beam ≠ exact.** A small beam is usually close to exact, but only Viterbi guarantees the best sequence — and only under a limited window of label dependence (L4 S8–S9).

## Summary

- IE turns text into structured relations; NER finds and classifies names (and dates, times, quantities) and supports indexing, sentiment attribution, relation extraction and QA (L1).
- NER is evaluated with entity-level precision, recall and $F_1$; boundary errors count as FP + FN, which partial-credit scorers like MUC try to soften (L2).
- NER is cast as token labeling with IO or IOB encodings, using word, context, POS, label, substring and word-shape features (L3).
- An MEMM makes maxent decisions one position at a time conditioned on previous labels; sequences are decoded greedily, with a beam, or exactly with Viterbi. CRFs normalize over whole sequences but in practice perform much like MEMMs (L4).

## Review questions

1. What are the two goals of information extraction? Give the relation extracted from the BHP Billiton sentence.
2. Why does the lecture call NER evaluation "per entity, not per token"? Compute precision and recall when a system finds two of three gold entities and nothing else.
3. Explain why tagging *Bank of Chicago* instead of *First Bank of Chicago* can score worse than tagging nothing.
4. Encode *Fred showed Sue Mengqiu Huang* in IO and IOB. How many labels does each scheme need for $C$ classes, and why does Stanford NER still use IO?
5. Which feature types make a labeling model a sequence model? Why are substring and word-shape features useful?
6. Give the word shape of *Varicella-zoster* step by step.
7. Compare greedy, beam and Viterbi inference.
8. How does a CRF differ from an MEMM, and how do they compare in practice?

> [!question]- Short answers
> 1. (1) Organize information so it is useful to people; (2) put it in a semantically precise form for further computer inference. `headquarters("BHP Biliton Limited", "Melbourne, Australia")`.
> 2. The unit of interest is the entity (its boundaries and class); token labels are only a means. Two TP, 0 FP, 1 FN: $P = 1$, $R = 2/3$.
> 3. The gold entity becomes a false negative and the guessed span a false positive — two errors — whereas tagging nothing produces only the false negative.
> 4. IO: PER O PER PER PER; IOB: B-PER O B-PER B-PER I-PER. IO needs $C + 1$ labels, IOB $2C + 1$, and sequence models multiply that further, so IO is faster; adjacent same-class entities are rare, and IOB systems rarely separate them correctly anyway.
> 5. Features of previous (or next) labels. Substrings (e.g. *oxa* → drug, colon → movie, *-field* → place) and shapes (capitalization, digits, punctuation) generalize to rare and unseen words.
> 6. V→`X`, a→`x` (first two: `Xx`); the middle *ricella-zost* contains lower-case letters and a dash → set `-x`; the last two *er* → `xx`; result `Xx-xxx`.
> 7. Greedy: fastest and simplest, but cannot undo an early mistake. Beam: keeps $k$ hypotheses, nearly exact with $k$ = 3–5, but can lose the best sequence. Viterbi: exact by dynamic programming, but requires a small window of label dependence and more implementation work.
> 8. A CRF is one conditional model over whole label sequences (normalized globally), while an MEMM chains local classifiers; CRFs train more slowly and avoid the biases of local normalization, but with rich features they usually perform about the same.

## References

- Coursera NLP (Christopher Manning), Week 4.2 decks `slides 04-02-* (local teaching source)` and transcripts (private course material, not published).
- Works cited on the slides: Ratnaparkhi (1996); Toutanova et al. (2003); Lafferty, Pereira and McCallum (2001), conditional random fields.

Back to [[Library/natural-language-processing/coursera/index|Natural Language Processing Coursera]] · [[Library/natural-language-processing/index|Natural Language Processing]].
