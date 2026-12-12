---
title: Coursera 5.2 — Part-of-Speech Tagging
note_id: natural-language-processing-coursera-pos-tagging
lang: en
type: article
order: 52
sources:
  - slides 05-05-Pos Tagging Intro (local teaching source) (L1, slides 1–10) & transcript
  - slides 05-06-Pos Tagging Models (local teaching source) (L2, slides 1–8) & transcript
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - natural-language-processing
  - coursera
  - pos-tagging
  - sequence-labeling
  - memm
  - lecture
publish: true
subject: natural-language-processing
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** The two lessons of the Coursera folder `[5-2]Week 5 - POS Tagging` (Christopher Manning): slides and transcripts. **(L2 S4)** = lesson 2, slide 4.
> **Original vs. supplementary.** Normal paragraphs restate the slides and the spoken explanation. Blocks titled **Supplementary** add explanations and runnable Python that are not in the lessons.
> **Review status.** Generated from the slides and transcripts, not yet reviewed by the note owner.

## Overview

Part-of-speech (POS) tagging assigns each word its lexical category in context. The first lesson introduces parts of speech, open and closed classes, the Penn Treebank tags, the uses of tagging, its accuracy and its baseline, and why it is hard (L1). The second revisits tagging as a sequence-labeling problem and shows which features matter: rich word-internal and neighbouring-word features account for most of the accuracy, while sequence information adds surprisingly little (L2). It applies the MEMMs of [[Library/natural-language-processing/coursera/named-entity-recognition|Coursera 4.2]].

**Learning objectives.** After this folder you should be able to:

- explain parts of speech, open vs. closed classes, and the POS tagging task;
- state typical accuracies, the most-frequent-tag baseline and why it is already high;
- explain why tagging is difficult (ambiguous common words) with examples;
- list useful tagger features (word, lowercase, prefix, suffix, capitalization, word shape, neighbouring words);
- compare the accuracies of baseline, HMM, maxent, MEMM and bidirectional taggers, and explain why sequence information adds little.

## 1. Parts of speech (L1)

**History** (L1 S2). In the West, the idea of parts of speech perhaps starts with Aristotle (384–322 BCE). They are also called lexical categories, word classes, "tags" or POS. The idea that there are **8 parts of speech** comes from Dionysius Thrax of Alexandria (c. 100 BCE), but his eight are not exactly today's:

| Thrax | School grammar |
| --- | --- |
| noun, verb, article, adverb, preposition, conjunction, participle, pronoun | noun, verb, adjective, adverb, preposition, conjunction, pronoun, interjection |

The transcript notes that Thrax worked on Ancient Greek, where adjectives behave much like nouns, so he had no adjective class but did have participles and articles; articles have always been controversial, since they behave differently from ordinary adjectives (*large green leather couch* but not \**the a book*).

**Finer classes** (L1 S3). NLP distinguishes many more categories:

- **Open class (lexical) words:** nouns (proper: *IBM*, *Italy*; common: *cat / cats*, *snow*), verbs (main: *see*, *registered*), adjectives (*old older oldest*), adverbs (*slowly*), numbers (*122,312*, *one*), …
- **Closed class (functional) words:** determiners (*the*, *some*), conjunctions (*and*, *or*), pronouns (*he*, *its*), modals (*can*, *had*), prepositions (*to*, *with*), particles (*off*, *up*), interjections (*Ow*, *Eh*), …

**Open vs. closed** (L1 S4). Closed classes — determiners (*a, an, the*), pronouns (*she, he, I*), prepositions (*on, under, over, near, by*, …) — are "closed" because they have a small set of members and rarely gain new ones. Open classes — nouns, verbs, adjectives, adverbs — have vast numbers of members and gain new ones easily (the transcript's example: *SSH* becomes a noun and then a verb, *I SSHed into my server*).

## 2. The POS tagging task (L1)

**Ambiguity** (L1 S5). Words often have more than one POS. *back*:

| Phrase | Tag |
| --- | --- |
| The **back** door | JJ |
| On my **back** | NN |
| Win the voters **back** | RB |
| Promised to **back** the bill | VB |

The POS tagging problem is to **determine the POS tag for a particular instance of a word** (L1 S5).

**Input and output** (L1 S6), with Penn Treebank tags:

| | Plays | well | with | others |
| --- | --- | --- | --- | --- |
| Ambiguity | NNS/VBZ | UH/JJ/NN/RB | IN | NNS |
| Output | VBZ | RB | IN | NNS |

The Penn Treebank tag set has **45 tags**, covering word classes and punctuation; NLP tag sets generally have between about 12 and 100 tags (transcript).

**Uses** (L1 S6):

- text-to-speech (how do we pronounce *lead*? as a verb or a noun);
- writing regular expressions over the output, like `(Det) Adj* N+`, to find phrases such as base noun phrases;
- as input to, or to speed up, a full parser;
- backing off to the tag when a word is rare in other tasks.

**Performance** (L1 S7). Tag accuracy is about **97%** today, but the **baseline is already 90%**. The baseline is the "stupidest possible method":

- tag every word with its most frequent tag;
- tag unknown words as nouns.

Tagging is partly easy because many words are unambiguous, and you get points for them (*the*, *a*, etc.) and for punctuation marks.

**Hard cases** (L1 S8). Deciding the correct POS can be difficult even for people. Consider *around*:

- *Mrs/NNP Shaefer/NNP never/RB got/VBD **around/RP** to/TO joining/VBG* — a particle;
- *All/DT we/PRP gotta/VBN do/VB is/VBZ go/VB **around/IN** the/DT corner/NN* — a preposition;
- *Chateau/NNP Petrus/NNP costs/VBZ **around/RB** 250/CD* — an adverb modifying the number.

**How difficult?** (L1 S9). About **11% of the word types** in the Brown corpus are ambiguous, but they tend to be very common words, e.g. *that*:

- *I know **that** he is honest* = IN
- *Yes, **that** play was nice* = DT
- *You can't go **that** far* = RB

So **40% of the word tokens** are ambiguous.

## 3. Features and models for POS tagging (L2)

**Sources of information** (L2 S2):

- **Knowledge of neighbouring words.** In *Bill saw that man yesterday*, each word has candidate tags (Bill NNP/VB, saw NN/VB(D), that DT/IN, man NN/VB, yesterday NN), and some sequences are impossible (a determiner *that* followed by a verb).
- **Knowledge of word probabilities.** *man* is rarely used as a verb.

**The latter proves the most useful, but the former also helps.** Early work assumed sequence context was the main evidence; it turns out word–tag statistics are the biggest source (transcript).

**A feature-based tagger** (L2 S3). One can do surprisingly well just looking at a word by itself:

| Feature | Example |
| --- | --- |
| Word | *the* → DT |
| Lowercased word | *Importantly* → *importantly* → RB |
| Prefixes | *unfathomable*: *un-* → JJ |
| Suffixes | *Importantly*: *-ly* → RB |
| Capitalization | *Meridian*: CAP → NNP |
| Word shapes | *35-year*: `d-x` → JJ |

Then build a maxent (or other) model to predict the tag. **Maxent $P(t \mid w)$** with these features alone reaches **93.7% overall / 82.6% on unknown words** (L2 S3). The word shape here collapses runs of the same character class: digits → `d`, then the hyphen, then lower-case letters → `x` (transcript).

**Accuracies** (L2 S4), overall / unknown words:

| Model | Overall | Unknown |
| --- | --- | --- |
| Most frequent tag | ~90% | ~50% |
| Trigram HMM | ~95% | ~55% |
| Maxent $P(t \mid w)$ | 93.7% | 82.6% |
| TnT (HMM++) | 96.2% | 86.0% |
| MEMM tagger | 96.9% | 86.9% |
| Bidirectional dependencies | 97.2% | 90.0% |
| Upper bound (human agreement) | ~98% | |

Most errors are on unknown words. The ~98% ceiling exists because humans themselves disagree on some cases and gold standards contain errors (transcript). The transcript describes TnT as an HMM tagger that adds feature-based ideas for unknown words, and the bidirectional model as Stanford's MEMM-like tagger allowing dependencies in both directions.

**Improving supervised results: build better features** (L2 S5). Look at the errors and add features that would detect them:

- *They left **as** soon as he arrived.* The tagger chose IN for the first *as*; it should be RB (modifying *soon*). Fix: a feature that looks at the **next word**.
- ***Intrinsic** flaws remained undetected.* The tagger chose NNP for the sentence-initial capitalized *Intrinsic*; it should be JJ. Fix: link capitalized words to their **lowercase** versions, which were seen as adjectives in training.

Neither fix uses sequence (label) information (transcript).

**Tagging without sequence information** (L2 S6):

| Model | Features | Token | Unknown | Sentence |
| --- | --- | --- | --- | --- |
| Baseline ($t_0$ from $w_0$) | 56,805 | 93.69% | 82.61% | 26.74% |
| 3Words ($t_0$ from $w_{-1}, w_0, w_1$) | 239,767 | 96.57% | 86.78% | 48.27% |

**Using words only, in a straight classifier, works as well as a basic (HMM or discriminative) sequence model!** The 3Words classifier is almost as good as the MEMM (96.9 / 86.9) (L2 S6, transcript). Sentence accuracy is the share of sentences tagged entirely correctly.

**Summary of POS tagging** (L2 S7):

- For tagging, changing from a generative to a discriminative model does not by itself give a great improvement.
- One profits from models that can use **overlapping features of the observation**, such as spelling and suffix analysis.
- An MEMM integrates rich observation features, but can suffer strongly from assuming independence from **following** observations; adding dependence on following words relieves this.
- This additional power (of MEMM, CRF and perceptron models) improves accuracy.
- The higher accuracy of discriminative models comes at the price of **much slower training** (numerical optimization instead of counting; transcript).

> [!note] Supplementary — reading the 3Words result
> The 3Words model uses no tag features at all, so its decisions are independent. That it nearly matches the MEMM says that, for English POS tagging, most of the useful context is in the neighbouring *words*, not the neighbouring *tags*. Label sequence features still add a fraction of a point — and the bidirectional model, which lets later context influence earlier decisions, adds more.

## 4. Supplementary — baseline tagger and word features in Python

The program implements the L1 S7 baseline (most frequent tag; unknown → NN) on a tiny training set built from the *back* examples, and the word-internal features of L2 S3, including the collapsed word shape.

```python
import re
from collections import Counter, defaultdict

# L1 S7: the "stupidest possible" baseline - most frequent tag per word, unknown words -> NN
train = [("The", "DT"), ("back", "NN"), ("door", "NN"), ("is", "VBZ"), ("open", "JJ"),
         ("My", "PRP$"), ("back", "NN"), ("hurts", "VBZ"),
         ("Win", "VB"), ("the", "DT"), ("voters", "NNS"), ("back", "RB"),
         ("They", "PRP"), ("promised", "VBD"), ("to", "TO"), ("back", "VB"), ("the", "DT"), ("bill", "NN")]
tag_counts = defaultdict(Counter)
for w, t in train:
    tag_counts[w.lower()][t] += 1

def baseline(words):
    return [tag_counts[w.lower()].most_common(1)[0][0] if w.lower() in tag_counts else "NN" for w in words]

test = [("They", "PRP"), ("back", "VB"), ("the", "DT"), ("bill", "NN"), ("Plays", "VBZ")]
guess = baseline([w for w, _ in test])
print("baseline:", list(zip([w for w, _ in test], guess)))
print(f"accuracy {sum(g == t for g, (_, t) in zip(guess, test))}/{len(test)}")

# L2 S3: word-internal features for a feature-based tagger
def shape(word):  # map to X/x/d, then collapse runs of the same class (L2 S3: 35-year -> d-x)
    mapped = "".join("X" if c.isupper() else "x" if c.islower() else "d" if c.isdigit() else c for c in word)
    return re.sub(r"(.)\1+", r"\1", mapped)

def word_features(word):
    return {"word": word, "lower": word.lower(), "prefix2": word[:2], "suffix2": word[-2:],
            "cap": word[0].isupper(), "shape": shape(word)}

for w in ["Importantly", "unfathomable", "Meridian", "35-year"]:
    print(w, word_features(w))
# baseline: [('They', 'PRP'), ('back', 'NN'), ('the', 'DT'), ('bill', 'NN'), ('Plays', 'NN')]
# accuracy 3/5
# Importantly {'word': 'Importantly', 'lower': 'importantly', 'prefix2': 'Im', 'suffix2': 'ly', 'cap': True, 'shape': 'Xx'}
# unfathomable {'word': 'unfathomable', 'lower': 'unfathomable', 'prefix2': 'un', 'suffix2': 'le', 'cap': False, 'shape': 'x'}
# Meridian {'word': 'Meridian', 'lower': 'meridian', 'prefix2': 'Me', 'suffix2': 'an', 'cap': True, 'shape': 'Xx'}
# 35-year {'word': '35-year', 'lower': '35-year', 'prefix2': '35', 'suffix2': 'ar', 'cap': False, 'shape': 'd-x'}
```

Reading the output:

- The baseline gets *They*, *the* and *bill* right but tags *back* as NN (its most frequent tag in training) where the verb is needed, and the unknown *Plays* as NN where VBZ is correct — the two typical error sources: ambiguous frequent words and unknown words.
- The features show why *Importantly* (lowercase form, suffix *-ly*), *unfathomable* (prefix *un-*), *Meridian* (capitalized) and *35-year* (shape `d-x`) can be tagged without context.

## Common misconceptions and important distinctions

- **97% is not "nearly solved".** The most-frequent-tag baseline already gets 90%, and about 40% of tokens are ambiguous; per-sentence accuracy is much lower (48% for 3Words) (L1 S7, S9; L2 S6).
- **Word types vs. tokens.** Only ~11% of types are ambiguous, but they are frequent words, so ~40% of tokens are (L1 S9).
- **Sequence information is not the main source.** Word–tag statistics and features of neighbouring words do most of the work (L2 S2, S6).
- **Discriminative ≠ automatically better.** The gain comes from rich overlapping features, not from the generative → discriminative switch itself (L2 S7).
- **Two different "word shape" schemes.** The NER lesson (4.2) keeps the first and last two characters; the tagger example here collapses runs of the same class (*35-year* → `d-x`). Both are valid ways of building equivalence classes.

## Summary

- Parts of speech are lexical categories; NLP tag sets (Penn Treebank: 45 tags) distinguish many more than the traditional eight, divided into open and closed classes (L1 S2–S4).
- POS tagging resolves the tag of each word instance in context; it is used for text-to-speech, shallow phrase finding, parsing and back-off (L1 S5–S6).
- Accuracy is about 97% against a 90% baseline; difficulty comes from frequent ambiguous words (L1 S7–S9).
- Rich word features (lowercase, affixes, capitalization, shape) and neighbouring words give most of the accuracy; MEMMs and bidirectional models reach 96.9–97.2%, near the ~98% human ceiling, at the cost of slower training (L2 S2–S7).

## Review questions

1. How do Thrax's eight parts of speech differ from the school-grammar eight?
2. Why are determiners and pronouns called closed classes? Give an example of an open class gaining a member.
3. Tag *back* in four different phrases.
4. What is the baseline tagger, and why does it already reach about 90%?
5. Why can 11% ambiguous word types produce 40% ambiguous tokens?
6. Name five word-internal features for a tagger and what each suggests.
7. What does the comparison of the Baseline and 3Words classifiers show?
8. What two errors in L2 S5 can be fixed with better features, and how?

> [!question]- Short answers
> 1. Thrax has article and participle but no adjective or interjection; the school list has adjective and interjection instead.
> 2. They have a small, fixed membership that rarely changes. *SSH* entered the open classes as a noun and then a verb.
> 3. *The back door* JJ; *on my back* NN; *win the voters back* RB; *promised to back the bill* VB.
> 4. Tag each word with its most frequent training tag and unknown words as nouns. Many words are unambiguous, and frequent function words and punctuation count as tokens.
> 5. The ambiguous types are very common words (*that*, *back*, *around*), so they make up a large share of running text.
> 6. Lowercase form (link *Importantly* to *importantly*), prefix (*un-* → JJ), suffix (*-ly* → RB), capitalization (→ NNP), word shape (*35-year* → `d-x` → JJ); also the word itself.
> 7. Adding the previous and next words as features (no tags) raises accuracy from 93.69% to 96.57% (unknown 86.78%), close to an MEMM sequence model.
> 8. *as* in *as soon as* (IN → RB): add a next-word feature. Sentence-initial *Intrinsic* (NNP → JJ): add a lowercase-word feature.

## References

- Coursera NLP (Christopher Manning), Week 5.2 decks `slides 05-05-Pos Tagging Intro (local teaching source)`, `slides 05-06-Pos Tagging Models (local teaching source)` and transcripts (private course material, not published).

Back to [[Library/natural-language-processing/coursera/index|Natural Language Processing Coursera]] · [[Library/natural-language-processing/index|Natural Language Processing]].
