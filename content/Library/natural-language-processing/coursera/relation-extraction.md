---
title: Coursera 4.3 — Relation Extraction
note_id: natural-language-processing-coursera-relation-extraction
lang: en
type: article
order: 43
sources:
  - slides 06-06-What-Is-Relation-Extraction-v2 (local teaching source) (L1, slides 1–13) & transcript
  - slides 06-07-Using-Patterns-To-Extract-Relations-v2 (local teaching source) (L2, slides 1–11) & transcript
  - slides 06-08-Supervised-Relation-Extraction-v2 (local teaching source) (L3, slides 1–14) & transcript
  - slides 06-09-Semi-Supervised-and-Unsupervised-Relation-Extraction-v2 (local teaching source) (L4, slides 1–12) & transcript
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - natural-language-processing
  - coursera
  - information-extraction
  - relation-extraction
  - bootstrapping
  - distant-supervision
  - lecture
publish: true
subject: natural-language-processing
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** The four lessons of the Coursera folder `[4-3]Week 4 - Relation Extraction` (Dan Jurafsky): slides and transcripts. **(L3 S6)** = lesson 3, slide 6.
> **Original vs. supplementary.** Normal paragraphs restate the slides and the spoken explanation. Blocks titled **Supplementary** add explanations and runnable Python that are not in the lessons.
> **Review status.** Generated from the slides and transcripts, not yet reviewed by the note owner.

## Overview

Relation extraction is the second core task of information extraction, after named entity recognition ([[Library/natural-language-processing/coursera/named-entity-recognition|Coursera 4.2]]). The folder defines the task and the relation inventories used in practice (L1), then presents the three families of extractors in turn: hand-written patterns (L2), supervised classifiers with rich features (L3), and semi-supervised and unsupervised methods — bootstrapping, distant supervision and open information extraction (L4).

**Learning objectives.** After this folder you should be able to:

- define relation extraction as extracting relation triples, and give example relation sets (ACE, UMLS, Wikipedia infoboxes/RDF, WordNet);
- write Hearst patterns for IS-A and combine patterns with named-entity types for richer relations;
- describe the supervised pipeline and its feature types (words, entity types, mention levels, parse paths, gazetteers and trigger words);
- explain bootstrapping (Hearst, DIPRE, Snowball), distant supervision and open IE, and how each is evaluated.

## 1. What is relation extraction? (L1)

**From complex relations to triples** (L1 S2). From a company report — *"International Business Machines Corporation (IBM or the company) was incorporated in the State of New York on June 16, 1911, as the Computing-Tabulating-Recording Co. (C-T-R)…"* — one could extract a complex **Company-Founding** relation (Company: IBM; Location: New York; Date: June 16, 1911; Original-Name: Computing-Tabulating-Recording Co.). The lessons focus on the simpler task of extracting **relation triples**: `Founding-year(IBM, 1911)`, `Founding-location(IBM, New York)`.

**Example** (L1 S3). From the Wikipedia text about Stanford University (*"The Leland Stanford Junior University, commonly referred to as Stanford University or Stanford, is an American private research university located in Stanford, California … near Palo Alto, California… Leland Stanford…founded the university in 1891"*):

| Subject | Relation | Object |
| --- | --- | --- |
| Stanford | EQ | Leland Stanford Junior University |
| Stanford | LOC-IN | California |
| Stanford | IS-A | research university |
| Stanford | LOC-NEAR | Palo Alto |
| Stanford | FOUNDED-IN | 1891 |
| Stanford | FOUNDER | Leland Stanford |

**Why relation extraction** (L1 S4): to create new structured knowledge bases, useful for any application; to augment current ones (adding words to the WordNet thesaurus, facts to FreeBase or DBPedia); and to support question answering. For *"The granddaughter of which actor starred in the movie 'E.T.'?"* the system needs `(acted-in ?x "E.T.")(is-a ?y actor)(granddaughter-of ?x ?y)`. But which relations should we extract?

**Relation inventories:**

- **ACE** (Automated Content Extraction, 2008 Relation Extraction Task; L1 S5–S6): 17 relations grouped into 6 classes.

  | Class | Sub-relations |
  | --- | --- |
  | PERSON-SOCIAL | Family, Lasting Personal, Business |
  | PHYSICAL | Located, Near |
  | GENERAL AFFILIATION | Citizen-Resident-Ethnicity-Religion, Org-Location-Origin |
  | PART-WHOLE | Subsidiary, Geographical |
  | ORG AFFILIATION | Founder, Ownership, Membership, Sports-Affiliation, Employment, Student-Alum, Investor |
  | ARTIFACT | User-Owner-Inventor-Manufacturer |

  Examples with their argument types (L1 S6): Physical-Located (PER–GPE) *He was in Tennessee*; Part-Whole-Subsidiary (ORG–ORG) *XYZ, the parent company of ABC*; Person-Social-Family (PER–PER) *John's wife Yoko*; Org-AFF-Founder (PER–ORG) *Steve Jobs, co-founder of Apple*.
- **UMLS** (Unified Medical Language System; L1 S7–S8): 134 entity types and 54 relations, e.g. Injury *disrupts* Physiological Function; Bodily Location *location-of* Biologic Function; Anatomical Structure *part-of* Organism; Pharmacologic Substance *causes* / *treats* Pathological Function. From *"Doppler echocardiography can be used to diagnose left anterior descending artery stenosis in patients with type 2 diabetes"* we get `Echocardiography, Doppler DIAGNOSES Acquired stenosis`.
- **Wikipedia infoboxes and RDF databases** (L1 S9–S10): infobox relations such as `Stanford state California`; RDF triples *subject predicate object* (`Golden Gate Park location San Francisco`, i.e. `dbpedia:Golden_Gate_Park dbpedia-owl:location dbpedia:San_Francisco`). DBPedia has 1 billion RDF triples, 385 million from English Wikipedia; frequent Freebase relations include `people/person/nationality`, `people/person/profession`, `location/location/contains`, `people/person/place-of-birth`, `biology/organism_higher_classification`, `film/film/genre`.
- **Ontological relations** (L1 S11), e.g. from WordNet: **IS-A (hypernym)**, subsumption between classes (*Giraffe IS-A ruminant IS-A ungulate IS-A mammal IS-A vertebrate IS-A animal…*), and **instance-of**, between an individual and a class (*San Francisco instance-of city*).

**How to build relation extractors** (L1 S12):

1. hand-written patterns;
2. supervised machine learning;
3. semi-supervised and unsupervised: bootstrapping (using seeds), distant supervision, unsupervised learning from the web.

## 2. Hand-written patterns (L2)

**Hearst's intuition** (L2 S2–S3; Hearst 1992). *"Agar is a substance prepared from a mixture of red algae, such as Gelidium, for laboratory or industrial use."* What does *Gelidium* mean? We can tell it is a kind of red alga from the phrase *red algae, such as Gelidium*.

**Hearst's patterns for IS-A** (L2 S4–S5), "Automatic Acquisition of Hyponyms":

| Pattern | Example occurrence |
| --- | --- |
| X and other Y | …temples, treasuries, and other important civic buildings. |
| X or other Y | Bruises, wounds, broken bones or other injuries… |
| Y such as X | The bow lute, such as the Bambara ndang… |
| such Y as X | …such authors as Herrick, Goldsmith, and Shakespeare. |
| Y including X | …common-law countries, including Canada and England… |
| Y, especially X | European countries, especially France, England, and Spain… |

The full form of the first pattern allows lists: `Y such as X ((, X)* (, and|or) X)`. In every case X is the hyponym and Y the hypernym (X IS-A Y).

**Richer relations with named entities** (L2 S6–S9). Relations often hold between specific entity types: *located-in* (ORGANIZATION, LOCATION), *founded* (PERSON, ORGANIZATION), *cures* (DRUG, DISEASE). So we start from named-entity tags. But types alone are not enough: a DRUG and a DISEASE may stand in *cure*, *prevent* or *cause*; a PERSON and an ORGANIZATION in *founder*, *investor*, *member*, *employee* or *president* (L2 S7–S8). So patterns combine entity types with words. For *who holds what office in what organization?* (L2 S9):

| Pattern | Example |
| --- | --- |
| PERSON, POSITION of ORG | *George Marshall, Secretary of State of the United States* |
| PERSON (named\|appointed\|chose\|etc.) PERSON Prep? POSITION | *Truman appointed Marshall Secretary of State* |
| PERSON [be]? (named\|appointed\|etc.) Prep? ORG POSITION | *George Marshall was named US Secretary of State* |

**Pros and cons** (L2 S10):

| Plus | Minus |
| --- | --- |
| human patterns tend to be **high precision** | human patterns are often **low recall** |
| can be tailored to specific domains | a lot of work to think of all possible patterns; we don't want to do this for every relation; we would like better accuracy |

## 3. Supervised relation extraction (L3)

**The recipe** (L3 S2):

1. choose a set of relations to extract;
2. choose a set of relevant named entities;
3. find and label data: choose a representative corpus, label the named entities, hand-label the relations between them, and break the data into training, development and test sets;
4. train a classifier on the training set.

**Two-step classification** (L3 S3): (1) find all pairs of named entities, usually in the same sentence; (2) decide whether the two entities are related; (3) if yes, classify the relation. The extra step makes training faster by **eliminating most pairs** (most entity pairs are unrelated) and lets each step use **its own feature set** (L3 S3, transcript).

**The task** (L3 S4–S5) is to classify the relation between two entities in a sentence, using for example the ACE relation set (17 sub-relations of 6 relations): in *"**American Airlines**, a unit of AMR, immediately matched the move, spokesman **Tim Wagner** said."*, is the relation EMPLOYMENT, FAMILY, CITIZEN, INVENTOR, SUBSIDIARY, FOUNDER, … or NIL (unrelated)?

**Features** (L3 S6–S10), for mention 1 = *American Airlines* and mention 2 = *Tim Wagner*:

| Group | Feature | Value in the example |
| --- | --- | --- |
| Word | headwords of M1 and M2, and their combination | *Airlines*, *Wagner*, *Airlines-Wagner* |
| Word | bag of words and bigrams in M1 and M2 | {American, Airlines, Tim, Wagner, American Airlines, Tim Wagner} |
| Word | words or bigrams at particular positions left and right of M1/M2 | M2: −1 *spokesman*; M2: +1 *said*; before M1: none |
| Word | bag of words or bigrams between the two entities | {a, AMR, of, immediately, matched, move, spokesman, the, unit} |
| Entity | named-entity types | M1: ORG; M2: PERSON |
| Entity | concatenation of the two types | ORG-PERSON |
| Entity | entity level (NAME, NOMINAL, PRONOUN) | both NAME (*it* or *he* would be PRONOUN, *the company* NOMINAL) |
| Parse | base syntactic chunk sequence from one to the other | NP NP PP VP NP NP |
| Parse | constituent path through the tree | NP ↑ NP ↑ S ↑ S ↓ NP |
| Parse | dependency path | Airlines ←subj matched ←comp said →subj Wagner |
| Lexicon | trigger list, e.g. kinship terms for family | parent, wife, husband, grandparent (from WordNet) |
| Lexicon | gazetteer: lists of useful geo/geopolitical words | country names, other sub-entities |

The transcript notes that "gazetteer" is used loosely for any long list of useful proper nouns: for NER, a list of common person names is a useful "gazetteer" even though it is not geographical.

**Classifiers and evaluation** (L3 S11–S12). Any classifier works — MaxEnt, Naive Bayes, SVM, … — trained on the training set, tuned on the dev set and tested on the test set. Evaluation computes, for each relation,

$$P = \frac{\#\text{ correctly extracted relations}}{\text{total }\#\text{ extracted relations}}, \qquad R = \frac{\#\text{ correctly extracted relations}}{\text{total }\#\text{ gold relations}}, \qquad F_1 = \frac{2PR}{P + R}$$

**Summary of supervised extraction** (L3 S13): it can reach **high accuracy with enough hand-labeled training data, if the test set is similar enough to the training data**; but labeling a large training set is **expensive**, and supervised models are **brittle** and do not generalize well to different genres.

## 4. Semi-supervised and unsupervised relation extraction (L4)

**Seeds** (L4 S2). With no training set, you may still have a few **seed tuples** or a few **high-precision patterns**. **Bootstrapping** uses the seeds to directly learn to populate a relation.

**Relation bootstrapping** (L4 S3; Hearst 1992). Gather a set of seed pairs that have relation R, then iterate:

1. find sentences with these pairs;
2. look at the context between or around the pair and generalize it to create patterns;
3. use the patterns to grep for more pairs.

```mermaid
flowchart LR
  S["Seed pairs, e.g. Mark Twain, Elmira"] --> F["Find sentences with the pairs"]
  F --> P["Generalize contexts into patterns"]
  P --> G["Grep the corpus or web with the patterns"]
  G --> N["New pairs"]
  N --> F
```

**Example** (L4 S4). From the seed `<Mark Twain, Elmira>` (where an author is buried), searching finds *"Mark Twain is buried in Elmira, NY."* → `X is buried in Y`; *"The grave of Mark Twain is in Elmira"* → `The grave of X is in Y`; *"Elmira is Mark Twain's final resting place"* → `Y is X's final resting place`. Use those patterns to find new tuples, and iterate.

**DIPRE** (L4 S5; Brin 1998) extracts `<author, book>` pairs. Start with five seeds (Isaac Asimov – *The Robots of Dawn*; David Brin – *Startide Rising*; James Gleick – *Chaos: Making a New Science*; Charles Dickens – *Great Expectations*; William Shakespeare – *The Comedy of Errors*). Find instances:

- *The Comedy of Errors, by William Shakespeare, was*
- *The Comedy of Errors, by William Shakespeare, is*
- *The Comedy of Errors, one of William Shakespeare's earliest attempts*
- *The Comedy of Errors, one of William Shakespeare's most*

Extract patterns by **grouping by the middle** and taking the **longest common prefix/suffix** of the surrounding text: `?x , by ?y ,` and `?x , one of ?y 's`. Then iterate, finding new seeds that match the patterns.

**Snowball** (L4 S6; Agichtein and Gravano 2000) is a similar iterative algorithm, here for ⟨Organization, Location of headquarters⟩ (Microsoft – Redmond, Exxon – Irving, IBM – Armonk). It groups instances with similar prefix, middle and suffix to extract patterns, but **requires X and Y to be named entities** and **computes a confidence for each pattern**:

- .69 `ORGANIZATION {'s, in, headquarters} LOCATION`
- .75 `LOCATION {in, based} ORGANIZATION`

**Distant supervision** (L4 S7–S9; Snow, Jurafsky and Ng 2005; Wu and Weld 2007; Mintz, Bills, Snow and Jurafsky 2009) **combines bootstrapping with supervised learning**: instead of five seeds, use a **large database** to get a huge number of seed examples, create lots of features from all these examples, and combine them in a supervised classifier.

- *Like supervised classification:* it uses a classifier with lots of features, supervised by detailed hand-created knowledge, and does not require iteratively expanding patterns.
- *Like unsupervised classification:* it uses very large amounts of unlabeled data and is not sensitive to genre issues in the training corpus.

The procedure for learning extraction patterns (L4 S9):

1. for each relation, e.g. **Born-In**;
2. for each tuple in a big database, e.g. `<Edwin Hubble, Marshfield>`, `<Albert Einstein, Ulm>`;
3. find sentences in a large corpus with both entities: *Hubble was born in Marshfield*; *Einstein, born (1879), Ulm*; *Hubble's birthplace in Marshfield*;
4. extract frequent features (parse, words, etc.): `PER was born in LOC`, `PER, born (XXXX), LOC`, `PER's birthplace in LOC`;
5. train a supervised classifier using thousands of patterns: $P(\text{born-in} \mid f_1, f_2, f_3, \ldots, f_{70000})$.

The transcript adds that the classifier needs negative as well as positive examples; the positives come from the tuples in the database.

**Unsupervised relation extraction: open IE** (L4 S10; Banko, Cafarella, Soderland, Broadhead and Etzioni 2007, the TextRunner system per the transcript) extracts relations from the web with **no training data and no list of relations**:

1. use parsed data to train a "trustworthy tuple" classifier;
2. in a single pass, extract all relations between NPs, keeping them if trustworthy;
3. an assessor ranks relations based on text redundancy.

It yields tuples such as `(FCI, specializes in, software development)` and `(Tesla, invented, coil transformer)`.

**Evaluating semi-supervised and unsupervised extraction** (L4 S11). These methods extract totally new relations, so there is **no gold set**: we cannot compute precision (we don't know which outputs are correct) or recall (we don't know what was missed). Instead we **approximate precision only**, by drawing a random sample of output relations and checking it manually:

$$\hat{P} = \frac{\#\text{ correctly extracted relations in the sample}}{\text{total }\#\text{ extracted relations in the sample}}$$

We can also compute precision at different levels of recall — for the top 1,000, top 10,000 and top 100,000 new relations, each time on a random sample of that set — but there is **no way to evaluate recall**.

> [!note] Supplementary — the danger in iterating
> Bootstrapping feeds its own output back in. One over-general pattern (say, `?x , one of ?y 's`, which also matches *"Hamlet, one of William Shakespeare's tragedies"* — correct here, but equally *"the meeting, one of the committee's worst"*) can bring in wrong pairs, whose contexts produce more wrong patterns. This is often called **semantic drift**. Snowball's two additions in L4 S6 — requiring named-entity arguments and scoring each pattern's confidence — are defences against it.

## 5. Supplementary — Hearst patterns and DIPRE in Python

The program applies regular-expression versions of Hearst's patterns to example sentences from L2, then re-creates the DIPRE step of L4 S5: it induces patterns from the four *Comedy of Errors* occurrences and applies them to a small made-up corpus.

```python
import re
from os.path import commonprefix

# L2 S4-S5: Hearst (1992) lexico-syntactic patterns for IS-A (hyponym X, hypernym Y)
NP = r"([A-Za-z][\w-]*(?: [a-z][\w-]*)?)"            # crude one- or two-word noun phrase
HEARST = [
    (NP + r",? such as " + NP, "Y X"),
    (r"such " + NP + r" as " + NP, "Y X"),
    (NP + r",? (?:and|or) other (\w+)", "X Y"),
    (NP + r",? including " + NP, "Y X"),
    (NP + r", especially " + NP, "Y X"),
]

def hearst(sentence):
    pairs = []
    for pattern, order in HEARST:
        for m in re.finditer(pattern, sentence):
            a, b = m.group(1), m.group(2)
            x, y = (b, a) if order == "Y X" else (a, b)
            pairs.append(f"IS-A({x}, {y})")
    return pairs

for s in ["Agar is prepared from a mixture of red algae, such as Gelidium, for laboratory use.",
          "Bruises, wounds, broken bones or other injuries were treated.",
          "They visited European countries, especially France.",
          "The firm sells to common-law countries, including Canada."]:
    print(hearst(s))

# L4 S5: DIPRE (Brin 1998) - induce patterns from occurrences of a seed <author, book>
occurrences = [  # (text before x, x, middle, y, text after y) for x = book, y = author
    ("", "The Comedy of Errors", ", by ", "William Shakespeare", ", was"),
    ("", "The Comedy of Errors", ", by ", "William Shakespeare", ", is"),
    ("", "The Comedy of Errors", ", one of ", "William Shakespeare", "'s earliest attempts"),
    ("", "The Comedy of Errors", ", one of ", "William Shakespeare", "'s most"),
]

def induce(occs):
    groups = {}
    for before, _, middle, _, after in occs:            # group by the middle string
        groups.setdefault(middle, []).append((before, after))
    patterns = []
    for middle, ctx in groups.items():
        prefix = commonprefix([b[::-1] for b, _ in ctx])[::-1]   # longest common suffix of "before"
        suffix = commonprefix([a for _, a in ctx]).rstrip()      # longest common prefix of "after"
        patterns.append((prefix, middle, suffix))
    return patterns

patterns = induce(occurrences)
print([f"{p}?x{m}?y{s}" for p, m, s in patterns])

corpus = "Great Expectations, by Charles Dickens, was serialized in 1860. " \
         "Startide Rising, by David Brin, is a science fiction novel. " \
         "Hamlet, one of William Shakespeare's tragedies, is long."
title = r"([A-Z][\w']*(?: [A-Z][\w']*)*)"
found = set()
for prefix, middle, suffix in patterns:
    rx = re.escape(prefix) + title + re.escape(middle) + title + re.escape(suffix)
    found |= {(m.group(2), m.group(1)) for m in re.finditer(rx, corpus)}
print(sorted(found))
# ['IS-A(Gelidium, red algae)']
# ['IS-A(broken bones, injuries)']
# ['IS-A(France, European countries)']
# ['IS-A(Canada, common-law countries)']
# ['?x, by ?y,', "?x, one of ?y's"]
# [('Charles Dickens', 'Great Expectations'), ('David Brin', 'Startide Rising'), ('William Shakespeare', 'Hamlet')]
```

Reading the output:

- Each Hearst pattern yields the expected hyponym–hypernym pair. The noun-phrase matching is deliberately crude; a real system would use a chunker or parser.
- The induced patterns are exactly the slide's `?x , by ?y ,` and `?x , one of ?y 's`.
- Applied to the toy corpus, they recover three new ⟨author, book⟩ pairs, which would become seeds for the next iteration.

## Common misconceptions and important distinctions

- **Relation extraction vs. NER.** NER finds and types the entities; relation extraction decides what relation, if any, holds between pairs of them. Entity types constrain the possible relations but do not determine them (L2 S6–S8).
- **IS-A vs. instance-of.** IS-A relates two classes (*giraffe* ⊂ *ruminant*); instance-of relates an individual to a class (*San Francisco* ∈ *city*) (L1 S11).
- **High precision, low recall.** Hand-written patterns rarely fire wrongly but miss many phrasings (L2 S10).
- **Bootstrapping vs. distant supervision.** Bootstrapping starts from a handful of seeds and iteratively grows patterns; distant supervision starts from a whole database of tuples and trains one supervised classifier, without iteration (L4 S3, S7–S8).
- **Distant supervision is not hand-labeled supervision.** Its labels come automatically from aligning database tuples with sentences; a sentence containing both entities need not express the relation.
- **No recall for open-ended extraction.** Without a gold set, only sampled precision (possibly at several output sizes) can be measured (L4 S11).

## Summary

- Relation extraction pulls relation triples (subject, relation, object) out of text, using inventories such as ACE's 17 relations, UMLS, Wikipedia infoboxes/RDF and WordNet's IS-A (L1).
- Hand-written patterns (Hearst's IS-A patterns; patterns over named-entity types) are precise but low-recall and laborious (L2).
- Supervised extraction first filters related pairs, then classifies the relation using word, entity, parse and gazetteer/trigger features; it is accurate in-domain but expensive and brittle (L3).
- Semi-supervised methods bootstrap from seeds (Hearst, DIPRE, Snowball) or from a whole database (distant supervision); open IE extracts arbitrary relations without training data. These are evaluated by sampled precision, since recall cannot be measured (L4).

## Review questions

1. Turn the IBM founding sentence into relation triples. Why does the lecture prefer triples to the complex relation?
2. Name the six ACE relation classes and give one sub-relation and its argument types for two of them.
3. Write three Hearst patterns and apply one to *"Agar is … red algae, such as Gelidium …"*.
4. Why are named-entity types useful but not sufficient for extracting relations?
5. Why does supervised extraction use a two-step classifier? List features of four different kinds for the *American Airlines … Tim Wagner* example.
6. Describe how DIPRE induces patterns from instances.
7. How does distant supervision combine ideas from supervised and unsupervised learning?
8. Why can't recall be computed for open IE, and what is measured instead?

> [!question]- Short answers
> 1. `Founding-year(IBM, 1911)`, `Founding-location(IBM, New York)` (plus original name and date in the complex relation). Triples are a simpler, uniform target that fits relation databases such as RDF.
> 2. PERSON-SOCIAL, PHYSICAL, GENERAL AFFILIATION, PART-WHOLE, ORG AFFILIATION, ARTIFACT; e.g. Physical-Located (PER–GPE), Org-AFF-Founder (PER–ORG), Part-Whole-Subsidiary (ORG–ORG), Person-Social-Family (PER–PER).
> 3. `Y such as X`, `X or other Y`, `Y including X` (also `such Y as X`, `X and other Y`, `Y, especially X`); *red algae, such as Gelidium* gives Gelidium IS-A red algae.
> 4. Types restrict which relations are possible (a person can't *cure* a disease), but many relations share the same type pair (drug–disease: cure, prevent, cause; person–organization: founder, investor, member, employee, president), so words between and around the entities are needed.
> 5. A fast related/unrelated filter removes most pairs and lets each classifier use its own features. Features: headwords *Airlines*, *Wagner*; words between the mentions; entity types ORG-PERSON and entity levels NAME; parse paths (chunk sequence, constituent path, dependency path); trigger words and gazetteers.
> 6. Find occurrences of seed pairs, group them by the string between the two arguments, take the longest common suffix of the text before and the longest common prefix of the text after, and use the result as a pattern to find new pairs.
> 7. Like supervised learning it trains a feature-rich classifier supervised by hand-created knowledge (a database), without iterative pattern growth; like unsupervised learning it uses huge amounts of unlabeled text and is not tied to the genre of a labeled corpus.
> 8. There is no gold list of all relations on the web, so missed relations are unknown. One estimates precision on random samples of the output, possibly for the top 1,000 / 10,000 / 100,000 extractions.

## References

- Coursera NLP (Dan Jurafsky), Week 4.3 decks `slides_06-06` to `slides_06-09` and transcripts (private course material, not published).
- Works cited on the slides: Hearst (1992), automatic acquisition of hyponyms; Brin (1998), DIPRE; Agichtein and Gravano (2000), Snowball; Snow, Jurafsky and Ng (2005); Wu and Weld (2007); Mintz, Bills, Snow and Jurafsky (2009), distant supervision; Banko, Cafarella, Soderland, Broadhead and Etzioni (2007), open information extraction.

Back to [[Library/natural-language-processing/coursera/index|Natural Language Processing Coursera]] · [[Library/natural-language-processing/index|Natural Language Processing]].
