---
title: Coursera 1.1 — Course Introduction to NLP
note_id: natural-language-processing-coursera-course-introduction
lang: en
type: article
order: 11
sources:
  - slides intro (local teaching source) (slides 1–14)
  - coursera/[1-1]Week 1 - Course Introduction/Course Introduction/1 - 1 - Course Introduction (14_11).txt
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - natural-language-processing
  - coursera
  - nlp
  - introduction
  - ambiguity
  - lecture
publish: true
subject: natural-language-processing
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** Stanford Coursera NLP Week 1, Lecture 1.1 (*Course Introduction*, taught by Dan Jurafsky; `slides intro (local teaching source)` and transcript). A reference such as **(S5)** points to slide 5.
> **Original vs. supplementary.** Normal paragraphs restate the lecture content and spoken explanations with slide references. Blocks titled **Supplementary** contain extra conceptual explanations, mathematical framing, and runnable Python code added for study; they are not part of the slides.
> **Review status.** Generated from the slides and transcript, and not yet reviewed by the note owner.

## Overview

This opening lecture introduces **Natural Language Processing (NLP)**: what NLP systems do in practice, which subproblems are largely solved versus still open, why human language is fundamentally difficult for machines to understand, and why modern NLP relies on **probabilistic models** learned from language data **(S1–S13)**. It also previews the statistical methods, applications, and mathematical prerequisites covered across the course **(S12–S13)**.

**Learning objectives.** After this lecture you should be able to:

- Identify core NLP applications—including question answering, information extraction, sentiment analysis, and machine translation—and classify representative tasks by technical maturity.
- Explain why ambiguity (lexical, syntactic, and referential) is pervasive in ordinary text as well as humorous "crash blossom" headlines.
- Recognize additional real-world challenges in natural language understanding: non-standard text, segmentation, idioms, neologisms, world knowledge, and tricky entity names.
- Describe why statistical NLP combines linguistic and world knowledge through probabilistic models over text features rather than brittle hand-written rules alone.

## 1. Real-World Applications of NLP

Rapid growth in Web and social media text has enabled large-scale, data-driven NLP applications across four flagship areas **(S2–S5, transcript)**.

### 1.1 Question Answering (QA)

A milestone example is **IBM's Watson**, which won the *Jeopardy!* challenge on February 16, 2011 **(S2)**. Given a complex natural-language clue—*"William Wilkinson's 'An Account of the Principalities of Wallachia and Moldovia' inspired this author's most famous novel"*—the system must connect historical facts and literary references to produce the entity answer **Bram Stoker** (author of *Dracula*) **(S2, transcript)**.

### 1.2 Information Extraction (IE)

**Information Extraction** automatically converts unstructured text into structured records **(S3)**. In the email calendar-creation example **(S3)**:

- **Input email:** `Subject: curriculum meeting`, `Date: January 15, 2012`, `To: Dan Jurafsky`, body: *"Hi Dan, we've now scheduled the curriculum meeting. It will be in Gates 159 tomorrow from 10:00-11:30. -Chris"*.
- **Extracted structured entry:** `Event: Curriculum mtg`, `Date: Jan-16-2012`, `Start: 10:00am`, `End: 11:30am`, `Where: Gates 159`.

Notice that the system must not only detect the span `"Gates 159 tomorrow from 10:00-11:30"`, but also resolve relative time expressions (`"tomorrow"` relative to the email timestamp January 15, 2012 $\rightarrow$ `Jan-16-2012`) and normalize event titles and locations **(S3, transcript)**.

### 1.3 Aspect-Based Sentiment Analysis

Combining IE and **sentiment analysis**, a system mines collections of online product reviews (e.g., digital cameras) to **(S4, transcript)**:

1. **Extract product attributes** that customers care about (`zoom`, `affordability`, `size and weight`, `flash`, `ease of use`).
2. **Classify sentence-level sentiment** toward each attribute and aggregate scores across reviews.

For the attribute **Size and weight**, the lecture contrasts positive and negative sentences **(S4)**:

- Positive ($\checkmark$): *"nice and compact to carry!"*
- Positive ($\checkmark$): *"since the camera is small and light, I won't need to carry around those heavy, bulky professional cameras either!"*
- Negative ($\times$): *"the camera feels flimsy, is plastic and very light in weight you have to be very delicate in the handling of this camera"*

> [!note] Supplementary — Why aspect sentiment is harder than keyword spotting
> Notice that both the second and third review sentences use the word *"light"*. In the second sentence, *"small and light"* contrasts favorably with *"heavy, bulky"* cameras (positive); in the third, *"very light in weight"* appears alongside *"flimsy"*, *"plastic"*, and *"delicate"* (negative). Accurate sentiment analysis therefore requires modeling surrounding lexical context and discourse framing rather than a static positive/negative word list.

### 1.4 Machine Translation (MT)

Machine translation serves two complementary roles **(S5)**:

- **Fully automatic translation:** Translating raw source text directly into a target language—for example, Stanford's *Phrasal* system translating Chinese `这不过是一个时间的问题.` into *"This is only a matter of time."* **(S5)**.
- **Computer-assisted human translation:** Assisting human translators by predicting ranked candidate continuations as they type. Given an Arabic news passage and the translator's English prefix `"lebanese "`, the MT interface suggests likely next words or phrases (`president`, `suffered`, `exposed`, `president emile`, `before`, `presented`, `offer`) **(S5, transcript)**.

## 2. State of the Art in Language Technology

NLP tasks span a spectrum from mature, near-solved components to open research frontiers **(S6)**.

| Maturity tier | Task | Lecture example & notes |
| :--- | :--- | :--- |
| **Mostly solved** | Spam detection | `"Let's go to Agra!"` ($\checkmark$) vs. `"Buy V1AGRA ..."` ($\times$); relatively easy classification task **(S6, transcript)** |
| **Mostly solved** | Part-of-speech (POS) tagging | `Colorless/ADJ green/ADJ ideas/NOUN sleep/VERB furiously/ADV`; ~97% accuracy, key upstream input for parsing **(S6, transcript)** |
| **Mostly solved** | Named entity recognition (NER) | `Einstein/PERSON met with UN/ORG officials in Princeton/LOC` **(S6)** |
| **Making good progress** | Sentiment analysis | `"Best roast chicken in San Francisco!"` (thumbs up) vs. `"The waiter ignored us for 20 minutes."` (thumbs down) **(S6)** |
| **Making good progress** | Coreference resolution | `"Carter told Mubarak he shouldn't run again."` — determining whether `he` refers to `Carter` or `Mubarak` **(S6)** |
| **Making good progress** | Word sense disambiguation (WSD) | `"I need new batteries for my mouse."` — computer pointing device vs. rodent **(S6)** |
| **Making good progress** | Parsing | `"I can see Alcatraz from the window!"` — recovering syntactic tree structure **(S6)** |
| **Making good progress** | Machine translation (MT) | Chinese news headline to *"The 13th Shanghai International Film Festival..."*; usable on the Web **(S6, transcript)** |
| **Making good progress** | Information extraction (IE) | `"You're invited to our dinner party, Friday May 27 at 8:30"` $\rightarrow$ calendar entry `Party / May 27` **(S6)** |
| **Still really hard** | Question answering (QA) | Open-ended synthesis such as *"How effective is ibuprofen in reducing fever in patients with acute febrile illness?"* **(S6)** |
| **Still really hard** | Paraphrase | Detecting general semantic equivalence, e.g., `"XYZ acquired ABC yesterday"` $\leftrightarrow$ `"ABC has been taken over by XYZ"` **(S6)** |
| **Still really hard** | Summarization | Aggregating multiple facts (`"The Dow Jones is up"`, `"The S&P500 jumped"`, `"Housing prices rose"`) into `"Economy is good"` **(S6)** |
| **Still really hard** | Dialog | Narrow tasks like booking a ticket (`"Where is Citizen Kane playing in SF?"` $\rightarrow$ `"Castro Theatre at 7:30..."`) work, but general human-machine conversation remains very hard **(S6, transcript)** |

### 2.1 Mostly Solved Tasks

Spam detection, POS tagging, and NER already achieve high accuracy on standard text **(S6)**. Although no spam filter catches 100% of spam without false positives, binary spam filtering is comparatively straightforward; meanwhile, POS tagging (~97% accuracy) and NER provide reliable foundational features for deeper tasks like syntactic parsing **(S6, transcript)**.

### 2.2 Tasks Making Good Progress

Sentiment analysis, coreference resolution, WSD, parsing, Web-scale MT, and IE are mature enough for widespread commercial deployment, even though substantial errors still occur on ambiguous or out-of-domain inputs **(S6, transcript)**. For example, resolving `"he"` in `"Carter told Mubarak he shouldn't run again"` requires world and discourse knowledge beyond local grammar **(S6)**.

### 2.3 Tasks That Remain Very Hard

Deep semantic reasoning and multi-document synthesis—open-domain/biomedical QA, general paraphrase detection, abstractive multi-document summarization, and unconstrained conversational dialog—remain genuinely difficult **(S6, transcript)**.

## 3. Why Natural Language Understanding Is Hard

### 3.1 Ambiguity and "Crash Blossoms"

**Ambiguity** occurs whenever a single surface form admits multiple valid linguistic interpretations **(transcript)**. Real newspaper headlines—nicknamed **"crash blossoms"**—illustrate how syntactic and lexical ambiguity can produce unintended, humorous readings **(S7, transcript)**:

1. **"Violinist Linked to JAL Crash Blossoms"** (the headline that coined the term):
   - *Humorous misparse:* `linked` is taken as the main verb, linking the violinist to an object called `"JAL crash blossoms"`.
   - *Intended parse:* `blossoms` is the main verb ("flourishes"), and `"linked to JAL crash"` is a reduced relative clause modifying `Violinist` **(transcript)**.
2. **"Teacher Strikes Idle Kids"** (POS / syntactic ambiguity):
   - *Intended:* `strikes` (noun, subject) + `idle` (transitive verb) + `kids` (object) — teacher strikes cause students to be out of class **(transcript)**.
   - *Humorous:* `Teacher` (subject) + `strikes` (verb, "hits") + `idle kids` (object) **(transcript)**.
3. **"Red Tape Holds Up New Bridges"** (word sense & idiom ambiguity):
   - *Intended:* bureaucratic `red tape` `holds up` (= delays) bridge construction **(transcript)**.
   - *Humorous:* literal red adhesive tape `holds up` (= physically supports) new bridges **(transcript)**.
4. **"Hospitals Are Sued by 7 Foot Doctors"** (noun-compound bracketing ambiguity):
   - `[7] [foot doctors]` (seven podiatrists) vs. `[7-foot] [doctors]` (physicians who are seven feet tall) **(S7)**.
5. **"Juvenile Court to Try Shooting Defendant"** (lexical + participial ambiguity):
   - Put a defendant charged in a shooting case on trial vs. attempt to shoot the defendant **(S7)**.
6. **"Local High School Dropouts Cut in Half"** (idiomatic vs. literal sense ambiguity):
   - Dropout rate reduced by 50% vs. dropouts physically sliced into two pieces **(S7)**.

### 3.2 Pervasive Structural Ambiguity

Ambiguity is not restricted to quirky headlines; it is **pervasive** even in dry, ordinary newspaper prose **(S8, transcript)**. Consider the *New York Times* headline (17 May 2000): `"Fed raises interest rates"` (and its full form `"Fed raises interest rates 0.5%"`) **(S8)**.

Human readers immediately perceive only the financial meaning, yet a syntactic parser sees multiple grammatically licensed analyses **(S8, transcript)**:

1. **Intended parse** (`raises` = main verb):
   - *Phrase structure:* `[S [NP Fed] [VP [V raises] [NP interest rates]]]`.
   - *Dependency structure:* `raises` is the root verb, with subject `Fed` and object `rates` (modified by `interest`) **(transcript)**.
2. **Alternative parse on the short headline** (`interest` = main verb):
   - `[S [NP Fed raises] [VP [V interest] [NP rates]]]` — i.e., salary raises by the Federal Reserve "interest" (fascinate) the rates **(transcript)**.
3. **Alternative parse on `"Fed raises interest rates 0.5%"`** (`rates` = main verb):
   - `[S [NP Fed raises interest] [VP [V rates] [NP 0.5%]]]` — i.e., public interest in Fed raises "rates" (evaluates) 0.5% **(transcript)**.

```mermaid
flowchart TD
  subgraph "Parse 1 (Intended): raises = root verb"
    R1["raises (VBZ, root)"] -->|subj| F1["Fed (NNP)"]
    R1 -->|obj| RT1["rates (NNS)"]
    RT1 -->|nn| I1["interest (NN)"]
  end
  subgraph "Parse 2 (Implausible): interest = root verb"
    I2["interest (VBP, root)"] -->|subj| RS2["raises (NNS)"]
    RS2 -->|nn| F2["Fed (NNP)"]
    I2 -->|obj| RT2["rates (NNS)"]
  end
  subgraph "Parse 3 (5-word headline): rates = root verb"
    RT3["rates (VBZ, root)"] -->|subj| I3["interest (NN)"]
    I3 -->|nn| RS3["raises (NNS)"]
    RS3 -->|nn| F3["Fed (NNP)"]
    RT3 -->|obj| P3["0.5% (CD)"]
  end
```

As sentences grow longer, the number of grammatically possible parses multiplies rapidly, so a parser must use learned statistical preferences to rule out implausible analyses **(transcript)**.

### 3.3 Other Linguistic and Data Challenges

Beyond ambiguity, natural language understanding faces six recurring real-world hurdles **(S10, transcript)**:

- **Non-standard English:** Social media posts (e.g., tweets such as *"Great job @justinbieber! Were SOO PROUD of what youve accomplished! U taught us 2 #neversaynever & you yourself should never give up either♥"*) mix irregular capitalization, letter elongation (`SOO`), omitted apostrophes (`Were`, `youve`), shorthand (`U`, `2`), hashtags, user handles, and symbols—breaking taggers and parsers trained on clean newswire text **(S10, transcript)**.
- **Segmentation issues:** In `"the New York-New Haven Railroad"`, a tokenizer must group `[New York]` and `[New Haven]` across the hyphen rather than erroneously splitting `[New] [York-New] [Haven]` (which treats `York-New` like a single hyphenated word such as `in-law`) **(S10, transcript)**.
- **Idioms:** Non-compositional expressions such as `dark horse`, `get cold feet`, `lose face`, and `throw in the towel` cannot be interpreted by combining literal word meanings **(S10)**.
- **Neologisms:** Newly coined words like `unfriend`, `Retweet`, and `bromance` are absent from fixed dictionaries **(S10)**.
- **World knowledge:** Understanding the contrast between *"Mary and Sue are sisters."* (sisters to one another) and *"Mary and Sue are mothers."* (each is a mother of someone else, not mothers to each other) relies on commonsense knowledge about kinship and biology **(S10)**.
- **Tricky entity names:** Proper names composed of ordinary English words—movie and song titles (*"Where is A Bug's Life playing ..."*, *"Let It Be was recorded ..."*) or biological genes (*"... a mutation on the for gene ..."*)—make entity boundary detection difficult **(S10, transcript)**.

## 4. Probabilistic Models and Course Roadmap

### 4.1 Combining Language and World Knowledge Probabilistically

To overcome ambiguity and noise, NLP systems require three ingredients **(S11)**:

1. **Knowledge about language** (syntax, morphology, word usage).
2. **Knowledge about the world** (facts, plausible events, commonsense relations).
3. **A principled mechanism to combine knowledge sources.**

Modern statistical NLP achieves this via **probabilistic models built from language data** **(S11)**. For example, corpus statistics make a translation model assign high probability to standard equivalents and near-zero probability to literal nonsense **(S11)**:

- $P(\text{"maison"} \rightarrow \text{"house"})$ is **high**.
- $P(\text{"L'avocat général"} \rightarrow \text{"the general avocado"})$ is **low** (even though *avocat* in isolation can mean "avocado" as well as "lawyer", and *général* can mean "general").

Crucially, as a practical engineering principle, **rough text features can often do half the job**—simple surface cues and statistical regularities carry tremendous predictive signal even without complete semantic understanding **(S11, transcript)**.

> [!note] Supplementary — Probabilistic disambiguation as argmax
> Across many statistical NLP tasks (POS tagging, parsing, WSD, machine translation), ambiguity resolution is formulated as selecting the highest-probability candidate interpretation $\hat{y}$ from the set of grammatically or lexically possible analyses $\mathcal{Y}(x)$ given observed text $x$:
>
> $$\hat{y} = \arg\max_{y \in \mathcal{Y}(x)} P(y \mid x)$$
>
> By estimating $P(y \mid x)$ (or a joint/log-linear score over linguistic and contextual features) from large annotated or raw corpora, the model systematically prefers `"Fed/NNP raises/VBZ interest/NN rates/NNS"` over `"Fed/NNP raises/NNS interest/VBP rates/NNS"`.

> [!example] Supplementary — Python demo: Rule-based ambiguity vs. statistical POS disambiguation
> The stdlib-only script below models the `"Fed raises interest rates"` ambiguity from **(S8)**. First, a purely rule-based tagger enumerates all lexical-category combinations that satisfy a simple `Subject + Verb + Object` template (`NP -> NNP | NN NNS | NNP NNS`, `VP -> V NP`). Next, a simple statistical bigram + lexical-prior model scores each valid sequence and selects the intended financial reading.
>
> ```python
> import math
>
> words = ["Fed", "raises", "interest", "rates"]
>
> # Ambiguous lexicon: candidate POS tags per word
> lexicon = {
>     "Fed": ["NNP"],
>     "raises": ["VBZ", "NNS"],
>     "interest": ["NN", "VBP"],
>     "rates": ["NNS", "VBZ"],
> }
>
> # Simple syntactic validator: must have exactly one finite verb (VBZ/VBP)
> # preceded by a noun-sequence subject and followed by a noun-sequence object.
> def is_valid_svo(tags):
>     verb_idx = [i for i, t in enumerate(tags) if t in ("VBZ", "VBP")]
>     if len(verb_idx) != 1:
>         return False
>     v = verb_idx[0]
>     # Must have non-empty subject before v and non-empty object after v
>     if v == 0 or v == len(tags) - 1:
>         return False
>     # Agreement check: singular subject head (NNP/NN) -> VBZ; plural (NNS) -> VBP
>     subj_head = tags[v - 1]
>     if subj_head in ("NNP", "NN") and tags[v] != "VBZ":
>         return False
>     if subj_head == "NNS" and tags[v] != "VBP":
>         return False
>     return True
>
> # Enumerate all rule-valid tag sequences
> def generate(idx=0, current=()):
>     if idx == len(words):
>         if is_valid_svo(current):
>             yield current
>         return
>     for tag in lexicon[words[idx]]:
>         yield from generate(idx + 1, current + (tag,))
>
> candidates = list(generate())
>
> # Toy corpus-derived probabilities: P(word | tag) and bigram P(tag_i | tag_{i-1})
> p_emit = {
>     ("Fed", "NNP"): 0.90,
>     ("raises", "VBZ"): 0.75,
>     ("raises", "NNS"): 0.25,
>     ("interest", "NN"): 0.88,
>     ("interest", "VBP"): 0.12,
>     ("rates", "NNS"): 0.85,
>     ("rates", "VBZ"): 0.15,
> }
> p_trans = {
>     ("<s>", "NNP"): 0.70,
>     ("NNP", "VBZ"): 0.55,
>     ("NNP", "NNS"): 0.15,
>     ("VBZ", "NN"): 0.35,
>     ("NNS", "VBP"): 0.30,
>     ("VBP", "NNS"): 0.40,
>     ("NN", "NNS"): 0.45,
> }
>
> def log_prob(tags):
>     prev = "<s>"
>     score = 0.0
>     for w, t in zip(words, tags):
>         score += math.log(p_trans[(prev, t)]) + math.log(p_emit[(w, t)])
>         prev = t
>     return score
>
> scored = sorted(((log_prob(c), c) for c in candidates), reverse=True)
> print(f"Rule-valid parses found: {len(candidates)}")
> for lp, tags in scored:
>     print(f"  {' '.join(f'{w}/{t}' for w, t in zip(words, tags))} -> logP={lp:.3f}")
> print(f"Selected: {scored[0][1]}")
> # Rule-valid parses found: 2
> #   Fed/NNP raises/VBZ interest/NN rates/NNS -> logP=-3.486
> #   Fed/NNP raises/NNS interest/VBP rates/NNS -> logP=-8.148
> # Selected: ('NNP', 'VBZ', 'NN', 'NNS')
> ```

### 4.2 Course Topics, Applications, and Prerequisites

The course teaches core **theory and methods for statistical NLP** applied to **practical, robust real-world applications** **(S12)**:

- **Core methods:** Viterbi algorithm, Naïve Bayes and Maximum Entropy (Maxent) classifiers, $N$-gram language modeling, statistical parsing, and inverted index / tf-idf / vector models of meaning **(S12)**.
- **Target applications:** Information extraction, spelling correction, information retrieval, and sentiment analysis **(S12)**.
- **Prerequisites & format:** Simple linear algebra (vectors and matrices), basic probability theory, and Java or Python programming for weekly programming assignments, supplemented by short, retakable multiple-choice in-video quizzes **(S9, S13)**.

## Common misconceptions and important distinctions

- **Misconception: "Ambiguity only happens in tricky jokes or poorly written headlines."** In fact, ambiguity is *pervasive* throughout normal, well-edited prose (like *The New York Times* headline `"Fed raises interest rates"`). Humans suppress implausible parses unconsciously using world knowledge, whereas parsers see all grammatically licensed combinations **(S8, transcript)**.
- **Distinction: Component task accuracy vs. end-to-end understanding.** High accuracy on a local component such as POS tagging (~97%) or spam filtering does not mean natural language understanding is solved; open-domain QA, paraphrase detection, multi-document summarization, and unconstrained dialog remain very hard **(S6)**.
- **Distinction: Surface lexical cues vs. contextual sentiment.** A word like `"light"` can indicate positive portability (`"small and light"`) or negative build quality (`"flimsy, is plastic and very light"`) depending on surrounding words and attributes **(S4)**.
- **Distinction: Tokenization/segmentation boundaries vs. punctuation.** Hyphens do not reliably mark single-word compounds; `"New York-New Haven"` requires recognizing multi-word named entities spanning across whitespace and punctuation rather than splitting purely on spaces **(S10)**.

## Summary

- NLP powers practical systems in question answering (IBM Watson), information extraction (email-to-calendar, attribute extraction), aspect-based sentiment analysis, and both automatic and human-assisted machine translation **(S2–S5)**.
- Language technologies span three tiers: **mostly solved** (spam detection, POS tagging, NER), **making good progress** (sentiment analysis, coreference, WSD, parsing, MT, IE), and **still really hard** (complex QA, paraphrase, summarization, open dialog) **(S6)**.
- NLP is difficult because **ambiguity is pervasive** (exemplified by "crash blossoms" and ordinary headlines like `"Fed raises interest rates 0.5%"`) and because real text exhibits non-standard orthography, segmentation pitfalls, idioms, neologisms, world-knowledge dependencies, and tricky entity names **(S7–S8, S10)**.
- Statistical NLP addresses these challenges by combining linguistic and world knowledge in **probabilistic models** learned from language data, where even rough text features often solve half the problem **(S11–S12)**.

## Review questions

1. Give an example from the lecture of how **Information Extraction** turns unstructured text into structured data, and name one implicit inference required beyond keyword matching.
2. Why does the lecture place **spam detection** and **POS tagging** in "mostly solved," **MT** and **parsing** in "making good progress," and **summarization** and **dialog** in "still really hard"?
3. Explain the two competing syntactic interpretations of the headline *"Teacher Strikes Idle Kids"* and the two competing readings of *"Fed raises interest rates"*.
4. Name four challenges other than syntactic/lexical ambiguity (from **S10**) that make natural language understanding difficult, with one concrete example for each.
5. Why can a purely rule-based parser fail on ordinary headlines even when its grammar rules are linguistically accurate, and how do probabilistic models resolve this?

> [!question]- Short answers
> 1. In **(S3)**, an email (`"It will be in Gates 159 tomorrow from 10:00-11:30"`) is mapped to a structured calendar event (`Event`, `Date`, `Start`, `End`, `Where`). Beyond spotting entities, the system must resolve the relative temporal expression `"tomorrow"` using the email's header date (`January 15, 2012` $\rightarrow$ `Jan-16-2012`).
> 2. Spam detection is a relatively easy binary classification problem, and POS tagging achieves ~97% accuracy on standard text. MT, parsing, coreference, WSD, sentiment, and IE work well enough for commercial use but still make mistakes on ambiguous or out-of-domain inputs. Open-domain QA, paraphrase detection, abstractive multi-document summarization, and general human-machine dialog require deep semantic equivalence, synthesis across sources, and broad world knowledge.
> 3. In *"Teacher Strikes Idle Kids"*, either `idle` is the main verb (teacher strikes cause kids to be idle) or `strikes` is the main verb and `idle` is an adjective (a teacher hits idle kids). In *"Fed raises interest rates"*, either `raises` is the main verb (the Federal Reserve increases interest rates) or `interest` is the main verb (`Fed raises`—salary raises by the Fed—interest the rates).
> 4. Any four of: (a) **Non-standard English** (e.g., Twitter text `"SOO PROUD"`, `"U taught us 2"`, `"#neversaynever"`); (b) **Segmentation issues** (e.g., `"New York-New Haven"` must split into `New York` and `New Haven`, not `York-New`); (c) **Idioms** (`"dark horse"`, `"get cold feet"`); (d) **Neologisms** (`"unfriend"`, `"Retweet"`, `"bromance"`); (e) **World knowledge** (`"Mary and Sue are sisters"` vs. `"Mary and Sue are mothers"`); (f) **Tricky entity names** (*"A Bug's Life"*, *"Let It Be"*, *"for gene"*).
> 5. A rule-based grammar admits every grammatically well-formed parse, including semantically absurd garden-path readings (such as treating `interest` or `rates` as the main verb in `"Fed raises interest rates 0.5%"`). Probabilistic models trained on corpora assign probabilities to lexical categories, syntactic transitions, and semantic preferences, ranking the plausible reading far above implausible alternatives.

## References

- Course slides: `slides intro (local teaching source)` (slides 1–14, Dan Jurafsky, Stanford NLP).
- Course transcript: `coursera/[1-1]Week 1 - Course Introduction/Course Introduction/1 - 1 - Course Introduction (14_11).txt`.

Back to [[Library/natural-language-processing/coursera/index|Natural Language Processing Coursera]] · [[Library/natural-language-processing/index|Natural Language Processing]].
