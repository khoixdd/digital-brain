---
title: Coursera 1.2 — Basic Text Processing
note_id: natural-language-processing-coursera-basic-text-processing
lang: en
type: article
order: 12
sources:
  - slides 01-02-regexp (local teaching source) (slides 1–12)
  - 1. Regular Expressions/2 - 1 - Regular Expressions (11_25).txt
  - 2. Regular Expressions in Practical NLP/2 - 2 - Regular Expressions in Practical NLP (6_04).txt
  - slides 01-02-wordtok (local teaching source) (slides 1–16)
  - 3. Word Tokenization/2 - 3 - Word Tokenization (14_26).txt
  - slides 01-02-normalization (local teaching source) (slides 1–11)
  - 4. Word Normalization and Stemming/2 - 4 - Word Normalization and Stemming (11_47).txt
  - slides 01-02-sentsegment (local teaching source) (slides 1–7)
  - 5. Sentence Segmentation/2 - 5 - Sentence Segmentation (5_31).txt
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - natural-language-processing
  - coursera
  - nlp
  - regex
  - tokenization
  - normalization
  - stemming
  - sentence-segmentation
  - lecture
publish: true
subject: natural-language-processing
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** Five sub-lessons in Coursera Week 1 (`[1-2]Week 1 - Basic Text Processing`): four slide decks (`slides 01-02-regexp (local teaching source)`, `slides 01-02-wordtok (local teaching source)`, `slides 01-02-normalization (local teaching source)`, `slides 01-02-sentsegment (local teaching source)`) and five lecture transcripts (`1.`–`5.`). Citations use **(L1 S3)** for Sub-lesson 1 Slide 3, and **(L2)** for the code-walkthrough sub-lesson (`2. Regular Expressions in Practical NLP`), which has a transcript without a separate slide PDF.
> **Original vs. supplementary.** Normal paragraphs restate the lecture content with inline citations. Blocks or sections titled **Supplementary** add clarifications, diagrams, and runnable Python code for study; they are not part of the original slides.
> **Review status.** Generated from the course materials and not yet reviewed by the note owner.

## Overview

Before any statistical model or machine learning classifier can process raw text, an NLP pipeline must solve three foundational **text normalization** tasks: segmenting/tokenizing words in running text, normalizing word formats, and segmenting sentences in running text **(L3 S2)**. This module introduces **regular expressions** as the formal and practical pattern-matching backbone behind these tasks, examines how real-world tokenizers (such as the Stanford English Tokenizer) use deterministic regex lexers, defines core vocabulary concepts (**lemma**, **wordform**, **type**, **token**), contrasts **lemmatization** with **Porter stemming**, and frames **sentence boundary detection** as a binary classification problem **(L1–L5)**.

**Learning objectives.** After this module you should be able to:

- Construct and refine regular expressions using character disjunctions, ranges, negation, pipe alternation, quantifiers (`?`, `*`, `+`), wildcards (`.`), escapes, and line anchors (`^`, `$`), and analyze errors in terms of **Type I (false positive)** and **Type II (false negative)** tradeoffs **(L1 S3–S10)**.
- Explain how practical NLP tokenizers compile large sets of regular expressions into deterministic lexers (e.g., JFlex), balancing pattern coverage against false-positive numeric matches **(L2)**.
- Distinguish **lemmas**, **wordforms**, **word types** ($V$), and **word tokens** ($N$), and explain why tokenization differs across English clitics/compounds, French apostrophes, German noun compounds, and unspaced CJK scripts **(L3 S3–S15)**.
- Trace the **Maximum Matching (MaxMatch)** greedy segmentation algorithm and explain why it succeeds better on Chinese than on space-removed English **(L3 S13–S15)**.
- Contrast **case folding**, **asymmetric expansion**, **lemmatization**, and **stemming** (including Porter's cascade rules and corpus verification via UNIX tools) **(L4 S2–S10)**.
- Formulate **sentence segmentation** as binary classification on ambiguous periods using decision trees and feature sets usable by downstream classifiers **(L5 S2–S6)**.

## 1. Regular Expressions

A **regular expression** is a formal language for specifying text strings **(L1 S2)**. Even when searching for a single word such as `woodchuck`, surface variation—singular vs. plural (`woodchuck` vs. `woodchucks`) and uppercase vs. lowercase initials (`Woodchuck` vs. `woodchuck`)—requires expressive pattern operators rather than literal string matching **(L1 S2)**.

### 1.1 Disjunctions, ranges, and negation

Square brackets `[]` denote a **character disjunction**: the pattern matches any single character listed inside the brackets **(L1 S3)**.

| Pattern | Matches | Lecture example | Citation |
| --- | --- | --- | --- |
| `[wW]oodchuck` | `Woodchuck` or `woodchuck` | Case-variant initial | **(L1 S3)** |
| `[1234567890]` | Any single digit | Explicit digit disjunction | **(L1 S3)** |
| `[A-Z]` | Any uppercase ASCII letter | `Drenched Blossoms` | **(L1 S3)** |
| `[a-z]` | Any lowercase ASCII letter | `my beans were impatient` | **(L1 S3)** |
| `[0-9]` | Any single digit (range shorthand) | `Chapter 1: Down the Rabbit Hole` | **(L1 S3)** |

The caret `^` inside square brackets expresses **negation**, but **only when it appears as the very first character** after `[` **(L1 S4)**. Anywhere else, `^` matches a literal caret character:

- `[^A-Z]` matches any character that is *not* an uppercase letter (e.g., `y` in `Oyfn pripetchik`) **(L1 S4)**.
- `[^Ss]` matches neither `S` nor `s` (e.g., `I` in `I have no exquisite reason"`) **(L1 S4)**.
- `[^e^]` matches neither `e` nor literal `^` (e.g., `e` is skipped, `h` or space matches; slide highlights `e` in `Look here` wait—on the slide, `here` has `h` and `r`, and the slide underlines the `e`? Let's look carefully at `l1/slide-04.png`: the `e` in `here` is underlined in blue—a minor slide typo in the original deck where `e` was highlighted in `Look here`, while the transcript confirms `[^e^]` means "not an `e`, and not a `^`") **(L1 S4)**.
- `a^b` matches the literal substring `a^b` (e.g., `Look up a^b now`) **(L1 S4)**.

### 1.2 Pipe disjunction, quantifiers, wildcard, and anchors

When choosing between multi-character strings rather than single characters, the **pipe** operator `|` denotes disjunction **(L1 S5)**:

- `groundhog|woodchuck` matches either `groundhog` or `woodchuck` **(L1 S5)**.
- `yours|mine` matches `yours` or `mine` **(L1 S5)**.
- `a|b|c` is equivalent to `[abc]` **(L1 S5)**.
- `[gG]roundhog|[Ww]oodchuck` combines character classes with string alternation **(L1 S5)**.

Four special operators control repetition and wildcard matching **(L1 S6)**:

| Operator | Meaning | Example pattern | Matches | Citation |
| --- | --- | --- | --- | --- |
| `?` | Optional previous character ($0$ or $1$) | `colou?r` | `color`, `colour` | **(L1 S6)** |
| `*` | **Kleene star**: $0$ or more of previous char | `oo*h!` | `oh!`, `ooh!`, `oooh!`, `ooooh!` | **(L1 S6)** |
| `+` | **Kleene plus**: $1$ or more of previous char | `o+h!`, `baa+` | `oh!`, `ooh!`, ...; `baa`, `baaa`, ... | **(L1 S6)** |
| `.` | Wildcard: any single character | `beg.n` | `begin`, `begun`, `beg3n` | **(L1 S6)** |

Stephen C. Kleene introduced the Kleene `*` and Kleene `+` operators **(L1 S6)**.

**Anchors** constrain where a pattern may match relative to line boundaries, and backslashes escape metacharacters so they match literally **(L1 S7)**:

- `^[A-Z]` matches an uppercase letter at the **start of a line** (e.g., `Palo Alto`) **(L1 S7)**.
- `^[^A-Za-z]` matches a non-alphabetic character at the **start of a line** (e.g., `1`, `"Hello"`) **(L1 S7)**.
- `\.$` matches a **literal period** at the **end of a line** (e.g., `The end.`), whereas unescaped `.$` matches *any* character at the end of a line (e.g., `The end?`, `The end!`) **(L1 S7)**.

### 1.3 Iterative pattern refinement and Type I vs. Type II errors

To find all instances of the word `"the"` in running text (illustrated in the lecture on `"the other one there, the Blithe one"`), a pattern typically evolves through iterative error analysis **(L1 S8, transcript)**:

1. `the` — finds lowercase `"the"` in the middle of a line, but misses capitalized `"The"` (**false negatives**) **(L1 S8)**.
2. `[tT]he` — captures capitalized `"The"`, increasing coverage, but incorrectly matches substrings inside `other`, `theology`, `there`, and `blithe` (**false positives**) **(L1 S8, transcript)**.
3. `[^a-zA-Z][tT]he[^a-zA-Z]` — requires non-alphabetic characters on both sides to exclude embedded substrings **(L1 S8)**.

This refinement cycle illustrates the two fundamental error classes in NLP **(L1 S9–S10)**:

- **False Positives (Type I errors):** matching strings that should *not* have been matched (`there`, `then`, `other`). Minimizing false positives improves **accuracy / precision** **(L1 S9–S10)**.
- **False Negatives (Type II errors):** failing to match strings that *should* have been matched (`The`). Minimizing false negatives improves **coverage / recall** **(L1 S9–S10)**.

Reducing overall error involves balancing these two **antagonistic efforts** **(L1 S10)**. Sophisticated sequences of regular expressions often serve as the first baseline model for text processing tasks, and even when machine learning classifiers are used for harder problems, regexes remain valuable as features that capture linguistic generalizations **(L1 S11)**.

> [!note] Supplementary — Precision, Recall, and Line-Boundary Edge Case
> In standard evaluation terminology corresponding to **(L1 S10)**:
>
> $$
> \text{Precision} = \frac{\text{TP}}{\text{TP} + \text{FP}}, \qquad \text{Recall} = \frac{\text{TP}}{\text{TP} + \text{FN}}
> $$
>
> where $\text{TP}$ is true positives, $\text{FP}$ is false positives (Type I), and $\text{FN}$ is false negatives (Type II).
> Notice also a subtle edge case in `[^a-zA-Z][tT]he[^a-zA-Z]` from **(L1 S8)**: because `[^a-zA-Z]` must consume one character before and one character after `"the"`, it fails to match `"The"` at the very beginning of a string/line or `"the"` at the very end! In practical regex engines (such as Python's `re`), using word boundaries `\b[tT]he\b` or `(?:^|[^a-zA-Z])[tT]he(?:$|[^a-zA-Z])` handles line boundaries cleanly without consuming adjacent characters.

## 2. Regular Expressions in Practical NLP

Although modern NLP places heavy emphasis on probabilistic models and machine learning, inspecting real production NLP pipelines reveals extensive reliance on regular expressions under the hood **(L2)**.

### 2.1 Deterministic lexers and JFlex in the Stanford English Tokenizer

The Stanford English tokenizer (used across the Stanford POS tagger, parser, and CoreNLP suite) is implemented as a large **deterministic regular expression** using **JFlex**, a Java-compatible descendant of the classic UNIX lexer generators `lex` and `flex` **(L2)**. A **lexer** (another name for a tokenizer in computer science) reads an input character stream and slices off one token at a time from the front of the string according to deterministic pattern rules **(L2)**.

### 2.2 Word-list alternations and complex phone-number patterns

Many practical regexes in the Stanford tokenizer are straightforward lists joined by pipe alternation `|`—for example, abbreviated months, abbreviated days of the week, US state abbreviations, personal titles, and acronyms **(L2)**.

More intricate patterns arise for structured entities such as **phone numbers** **(L2)**. In the Stanford tokenizer walkthrough, the phone-number rule uses a top-level alternation `|` splitting two major branches **(L2)**:

1. **Dot-separated branch (right-hand side):** matches an optional international `+` prefix and a $2$-to-$4$-digit country code, followed by a $2$-to-$4$-digit area code, `.`, a $3$-to-$5$-digit exchange, `.`, and a $3$-to-$4$-digit subscriber number. Keeping dot-separated phone numbers in their own branch ensures consistent `.` separators and prevents the pattern from falsely matching arbitrary decimal numbers **(L2)**.
2. **General separator branch (left-hand side):** similarly allows an optional country code, permits parenthesized area codes via escaped parentheses `\(...\)`, and uses a character class of allowed separators—escaped hyphen `\-`, space, or non-breaking space **(L2)**.

This rule captures most US, UK, and Australian phone numbers, yet misses formats such as standard French phone numbers (pairs of digits separated by spaces) **(L2)**. Crucially, the obstacle is *not* that writing a regex for digit pairs is difficult, but that doing so without introducing false positives on ordinary space-separated numbers in text is hard—echoing the precision-versus-recall tradeoff from **(L1 S10)** **(L2)**. More broadly, regexes are used throughout NLP systems at both the character/word level and the part-of-speech tag level **(L2)**.

## 3. Word Tokenization

Every NLP task performs **text normalization** consisting of three steps: (1) segmenting/tokenizing words in running text, (2) normalizing word formats, and (3) segmenting sentences in running text **(L3 S2)**.

### 3.1 Counting words: lemmas, wordforms, types, and tokens

Counting "how many words" appear in text immediately raises definitional questions **(L3 S3–S4)**. Spoken transcripts contain **fragments** (e.g., `main-`) and **filled pauses** (e.g., `uh`) in `"I do uh main- mainly business data processing"`, which may or may not count as words depending on whether the task is speech recognition/synthesis or text analysis **(L3 S3)**.

Even in clean written text (`"Seuss's cat in the hat is different from other cats!"`), we distinguish two notions of word identity **(L3 S3)**:

- **Lemma:** a group of words sharing the same stem, part of speech, and rough word sense (`cat` and `cats` belong to the same lemma) **(L3 S3)**.
- **Wordform:** the full inflected surface form as it appears in text (`cat` and `cats` are distinct wordforms) **(L3 S3)**.

When measuring corpus statistics on running text (e.g., `"they lay back on the San Francisco grass and looked at the stars and their"`), we distinguish **(L3 S4)**:

- **Type:** a distinct element of the vocabulary $V$ **(L3 S4)**.
- **Token:** an individual instance of a type occurring in running text **(L3 S4)**.

In the 15-word example above, there are $15$ tokens (or $14$ if `San Francisco` is treated as a single token) and $13$ types (or $12$ if `San Francisco` is one type, or $11$ if `they` and `their` are collapsed under one lemma) **(L3 S4)**.

Standard notation denotes the total number of tokens by $N$, the vocabulary (set of types) by $V$, and the vocabulary size by $|V|$ **(L3 S5)**. Across real corpora, vocabulary size grows continually with corpus size—**Church and Gale (1990)** observed that vocabulary size grows faster than the square root of the token count **(L3 S5)**:

$$
|V| > O(N^{1/2})
$$

| Corpus | Tokens ($N$) | Types ($|V|$) | Citation |
| --- | --- | --- | --- |
| Switchboard phone conversations | $2.4\text{ million}$ | $20\text{ thousand}$ | **(L3 S5)** |
| Shakespeare | $884{,}000$ | $31\text{ thousand}$ | **(L3 S5)** |
| Google N-grams | $1\text{ trillion}$ | $13\text{ million}$ | **(L3 S5)** |

Proper names, URLs, email addresses, and new coinages keep $|V|$ growing even at web scale **(L3 transcript)**.

### 3.2 Simple UNIX tokenization pipelines

Inspired by Ken Church's *UNIX for Poets*, a classic three-command UNIX pipeline extracts word types and counts from a corpus (`shakes.txt`) **(L3 S6–S8)**:

```bash
tr -sc 'A-Za-z' '\n' < shakes.txt | sort | uniq -c
```

Here `tr -sc 'A-Za-z' '\n'` replaces every maximal run (`-s` squeeze) of characters *not* in `A-Za-z` (`-c` complement) with a newline `\n`, producing one word per line; `sort` orders lines alphabetically; and `uniq -c` merges adjacent identical lines and counts occurrences **(L3 S6–S8, transcript)**.

Because this treats uppercase and lowercase separately (`1945 A`, `72 AARON`, `25 Aaron`), adding a case-folding stage and sorting numerically in reverse frequency order produces a frequency-ranked lexicon **(L3 S9)**:

```bash
tr 'A-Z' 'a-z' < shakes.txt | tr -sc 'A-Za-z' '\n' | sort | uniq -c | sort -n -r
```

This reveals `23243 the`, `22225 i`, `18618 and`, ..., and at rank 10: `8954 d`! **(L3 S9)**. Asking *"What happened here?"* highlights a classic tokenization artifact: `tr -sc 'A-Za-z' '\n'` treats the apostrophe `'` as a non-alphabetic separator, splitting contractions such as `I'd`, `he'd`, and `you'd` into `I` + `d`, inflating the frequency of standalone `d` (and similarly `s`) **(L3 S9, transcript)**.

### 3.3 Tokenization challenges across English and other languages

In English, tokenization choices depend directly on downstream NLP goals **(L3 S10)**:

- **Apostrophes and possessives:** `Finland's capital` $\to$ `Finland`, `Finlands`, or `Finland's`? **(L3 S10)**
- **Contractions:** `what're`, `I'm`, `isn't` $\to$ expanding to `What are`, `I am`, `is not` is crucial for tasks like sentiment analysis or negation detection **(L3 S10, transcript)**.
- **Hyphenation and spacing variants:** `Hewlett-Packard` $\to$ `Hewlett Packard`?; `state-of-the-art` $\to$ `state of the art`?; `Lowercase` vs. `lower-case`, `lowercase`, `lower case` **(L3 S10)**.
- **Multiword expressions:** `San Francisco` — one token or two? **(L3 S10)**
- **Internal periods:** `m.p.h.`, `PhD.` — removing periods carelessly interferes with sentence boundary detection **(L3 S10, transcript)**.

Cross-linguistically, tokenization becomes even more varied **(L3 S11–S12)**:

- **French clitics:** `L'ensemble` — should it be one token or two (`L` / `L'` / `Le` + `ensemble`)? Splitting allows `l'ensemble` to match `un ensemble` in retrieval, at the cost of introducing detached article clitics **(L3 S11)**.
- **German noun compounds:** long compound nouns such as `Lebensversicherungsgesellschaftsangestellter` (*'life insurance company employee'*) are written without spaces; German information retrieval therefore requires a **compound splitter** **(L3 S11)**.
- **Chinese and Japanese:** written **without spaces between words**—e.g., `莎拉波娃现在居住在美国东南部的佛罗里达。` must be segmented into `莎拉波娃 现在 居住 在 美国 东南部 的 佛罗里达` (*Sharapova now lives in US southeastern Florida*) **(L3 S12)**.
- **Mixed scripts in Japanese:** a single sentence interleaves **Katakana** (`フォーチュン`), **Hiragana** (`ため`), **Kanji** (`時間`), and **Romaji** (`K`), alongside numbers and currencies (`500`, `$500K`, `約6,000万円`), while an end-user may submit a search query written entirely in Hiragana **(L3 S12)**.

### 3.4 Chinese word segmentation and the Maximum Matching algorithm

In Chinese, word tokenization is commonly called **word segmentation** **(L3 S13)**. Individual Chinese characters generally correspond to $1$ syllable and $1$ morpheme, and the average word length is about $2.4$ characters **(L3 S13)**.

The standard baseline segmentation algorithm is **Maximum Matching** (also called **MaxMatch** or **Greedy**), which takes a Chinese word list (dictionary) and an unspaced string **(L3 S13–S14)**:

1. Start a pointer at the beginning of the string **(L3 S14)**.
2. Find the **longest word** in the dictionary that matches the substring starting at the pointer **(L3 S14)**.
3. Advance the pointer past that matched word **(L3 S14)**.
4. Repeat from step 2 until the end of the string is reached **(L3 S14)**.

To illustrate why greedy longest-match behaves differently across languages, consider space-removed English **(L3 S15)**:

- `Thecatinthehat` $\to$ `the cat in the hat` (succeeds) **(L3 S15)**.
- `Thetabledownthere` $\to$ `theta bled own there` instead of `the table down there` (fails!), because English has both very short and long words mixed together, so `theta` greedily swallows `the` + `ta` **(L3 S15, transcript)**.

Thus, MaxMatch does not generally work in English, yet works astonishingly well in Chinese because Chinese words cluster tightly around $2$–$3$ characters; modern **probabilistic segmentation** algorithms achieve even higher accuracy **(L3 S15)**.

## 4. Word Normalization and Stemming

Once words are tokenized, **word normalization** maps surface variants into canonical forms so that queries and documents—or training and test tokens—match consistently **(L4 S2)**.

### 4.1 Equivalence classes, asymmetric expansion, and case folding

In Information Retrieval (IR), indexed text and query terms must share a representation—for instance, matching `U.S.A.` with `USA` **(L4 S2)**. Normalization implicitly defines **equivalence classes** of terms (e.g., deleting periods in acronyms) **(L4 S2)**.

An alternative to symmetric normalization is **asymmetric expansion** **(L4 S2)**:

- Enter `window` $\to$ search `{window, windows}` **(L4 S2)**.
- Enter `windows` $\to$ search `{Windows, windows, window}` **(L4 S2)**.
- Enter `Windows` $\to$ search `{Windows}` (preserving proper-noun specificity for the software product) **(L4 S2, transcript)**.

While asymmetric expansion is potentially more powerful, it is less efficient and more complex, so systems typically rely on symmetric normalization **(L4 S2)**.

**Case folding** reduces all letters to lowercase, which works well in IR because users usually type lowercase queries **(L4 S3)**. Possible exceptions arise when uppercase occurs mid-sentence (e.g., `General Motors`), or distinguishes distinct lexical items such as `Fed` (Federal Reserve) vs. `fed`, or `SAIL` (Stanford Artificial Intelligence Lab) vs. `sail` **(L4 S3)**. For tasks like **sentiment analysis**, **machine translation (MT)**, and **information extraction (IE)**, preserving case is actively helpful (e.g., distinguishing `US` from `us`) **(L4 S3)**.

### 4.2 Lemmatization and morphological structure

**Lemmatization** reduces inflectional or variant forms to their true dictionary headword (**lemma**) **(L4 S4)**:

- `am, are, is` $\to$ `be` **(L4 S4)**
- `car, cars, car's, cars'` $\to$ `car` **(L4 S4)**
- `the boy's cars are different colors` $\to$ `the boy car be different color` **(L4 S4)**

Lemmatization is vital in machine translation—for example, recognizing that Spanish `quiero` (*'I want'*) and `quieres` (*'you want'*) share the dictionary lemma `querer` (*'to want'*) **(L4 S4)**.

Analyzing word variants draws on **morphology** **(L4 S5)**:

- **Morphemes:** the smallest meaningful units that make up words **(L4 S5)**.
- **Stems:** the core meaning-bearing units **(L4 S5)**.
- **Affixes:** bits and pieces adhering to stems, often carrying grammatical functions **(L4 S5)**.

### 4.3 Stemming and Porter's algorithm

**Stemming** (originating largely in IR) is a language-dependent, **crude chopping off of affixes** to map related terms to a common prefix/stem—even if that stem is not a valid dictionary word **(L4 S6)**:

- `automate(s), automatic, automation` $\to$ `automat` **(L4 S6)**.
- Sample passage transformation: *"for example compressed and compression are both accepted as equivalent to compress."* $\to$ *"for exampl compress and compress ar both accept as equival to compress"* **(L4 S6)**.

The most common English stemmer is **Porter's algorithm**, an iterated cascade of ordered rewrite rules across steps **(L4 S7)**:

- **Step 1a:**
  - `sses` $\to$ `ss` (`caresses` $\to$ `caress`) **(L4 S7)**
  - `ies` $\to$ `i` (`ponies` $\to$ `poni`) **(L4 S7)**
  - `ss` $\to$ `ss` (`caress` $\to$ `caress`) **(L4 S7)**
  - `s` $\to$ $\varnothing$ (`cats` $\to$ `cat`) **(L4 S7)**
- **Step 1b:**
  - `(*v*)ing` $\to$ $\varnothing$ (`walking` $\to$ `walk`, whereas `sing` $\to$ `sing`) **(L4 S7)**
  - `(*v*)ed` $\to$ $\varnothing$ (`plastered` $\to$ `plaster`) **(L4 S7)**
- **Step 2 (for long stems):**
  - `ational` $\to$ `ate` (`relational` $\to$ `relate`) **(L4 S7)**
  - `izer` $\to$ `ize` (`digitizer` $\to$ `digitize`) **(L4 S7)**
  - `ator` $\to$ `ate` (`operator` $\to$ `operate`) **(L4 S7)**
- **Step 3 (for longer stems):**
  - `al` $\to$ $\varnothing$ (`revival` $\to$ `reviv`) **(L4 S7)**
  - `able` $\to$ $\varnothing$ (`adjustable` $\to$ `adjust`) **(L4 S7)**
  - `ate` $\to$ $\varnothing$ (`activate` $\to$ `activ`) **(L4 S7)**

### 4.4 Corpus-driven rule checking and complex agglutinative morphology

Why does Porter's Step 1b require `(*v*)`—a vowel preceding `-ing`—before stripping `-ing` **(L4 S8–S9)**? Running a quick corpus check on Shakespeare with `grep` shows why **(L4 S9)**:

```bash
tr -sc 'A-Za-z' '\n' < shakes.txt | grep 'ing$' | sort | uniq -c | sort -nr
```

The top hits include `1312 King`, `548 being`, `541 nothing`, `388 king`, `375 bring`, `358 thing`, `307 ring`, `152 something`, `145 coming`, `130 morning`—many monosyllabic stems (`king`, `bring`, `thing`, `ring`) where stripping `-ing` would destroy the root (`k`, `br`, `th`, `r`) **(L4 S9, transcript)**. Restricting the pattern to require a preceding vowel via `grep '[aeiou].*ing$'` filters out those short roots and surfaces genuine `-ing` forms (`being`, `coming`, `having`, `living`, `loving`, `Being`, `going`), though lexicalized words like `nothing`, `something`, and `morning` still remain **(L4 S9)**.

Finally, simple suffix chopping does not suffice for morphologically rich agglutinative languages such as **Turkish**, where a single word stacks many productive morphemes **(L4 S10)**:

`Uygarlastiramadiklarimizdanmissinizcasina` (*"(behaving) as if you are among those whom we could not civilize"*) decomposes into **(L4 S10)**:

`Uygar` (*civilized*) + `las` (*become*) + `tir` (*cause*) + `ama` (*not able*) + `dik` (*past*) + `lar` (*plural*) + `imiz` (*p1pl*) + `dan` (*abl*) + `mis` (*past*) + `siniz` (*2pl*) + `casina` (*as if*) **(L4 S10)**.

Such languages require full morphological analysis / morpheme segmentation rather than crude English-style stemming **(L4 S10)**.

## 5. Sentence Segmentation

The third component of text normalization is segmenting running text into sentences **(L3 S2, L5 S2)**.

### 5.1 Ambiguity of punctuation and binary classification

Exclamation marks (`!`) and question marks (`?`) are relatively unambiguous end-of-sentence indicators **(L5 S2)**. By contrast, the **period** (`.`) is highly ambiguous: it can mark a true **sentence boundary**, an **abbreviation** (`Inc.`, `Dr.`), or a **number** (`.02%`, `4.3`) **(L5 S2)**.

Sentence segmentation is therefore framed as a **binary classification** problem: inspect each period (or candidate word ending in punctuation) and decide `EndOfSentence` vs. `NotEndOfSentence` using hand-written rules, regular expressions, or machine-learned classifiers **(L5 S2)**.

### 5.2 Decision trees, engineered features, and learned classifiers

A simple **decision tree** models this decision as a sequence of `if-then-else` questions **(L5 S3, S5)**:

```mermaid
flowchart TD
    Q1["Lots of blank lines after me?"] -->|YES| EOS1["E-O-S"]
    Q1 -->|NO| Q2["Final punctuation is ?, !, or :?"]
    Q2 -->|YES| EOS2["E-O-S"]
    Q2 -->|NO| Q3["Final punctuation is period?"]
    Q3 -->|NO| NEOS1["Not E-O-S"]
    Q3 -->|YES| Q4["I am etc or other abbreviation?"]
    Q4 -->|YES| NEOS2["Not E-O-S"]
    Q4 -->|NO| EOS3["E-O-S"]
```

*(Tree structure from **(L5 S3)**.)*

More sophisticated decision trees incorporate both categorical word-shape features and corpus-derived numeric features **(L5 S4)**:

- **Case / word shape of the word with `.`:** `Upper`, `Lower`, `Cap` (all caps, strongly indicative of abbreviations), or `Number` **(L5 S4, transcript)**.
- **Case / word shape of the word after `.`:** `Upper`, `Lower`, `Cap`, or `Number` (an uppercase next word strongly favors a sentence boundary) **(L5 S4, transcript)**.
- **Numeric features:** length of the word containing `.` (abbreviations and acronyms tend to be short), and corpus probabilities **(L5 S4, transcript)**:

$$
P(\text{word with ``.'' occurs at end-of-}s), \qquad P(\text{word after ``.'' occurs at beginning-of-}s)
$$

While a decision tree is conceptually just an `if-then-else` statement, hand-crafting its tree structure and numeric thresholds from scratch is practical only for tiny feature sets **(L5 S5)**. In practice, machine learning algorithms learn both the tree structure and numeric thresholds from an annotated training corpus **(L5 S5)**. Moreover, the core research contribution lies in **choosing good features**—the same questions/features devised for a decision tree can be passed directly into **logistic regression**, **SVMs**, **neural networks**, or any other classifier **(L5 S5–S6)**.

## 6. Supplementary — Worked Python Implementation

> [!note] Supplementary — Python stdlib demonstration of Week 1 pipelines
> The following self-contained standard-library Python script brings together five core mechanisms from this week's lectures: (1) iterative regex refinement for `"the"` **(L1 S8–S10)**, (2) Penn Treebank-style tokenization heuristics preserving acronyms and titles **(L2, L3 S10)**, (3) Maximum Matching greedy segmentation on `thecatinthehat` vs. `thetabledownthere` **(L3 S14–S15)**, (4) simplified Porter Step 1a/1b/2/3 stemming showing the `(*v*)ing` vowel guard **(L4 S7–S9)**, and (5) rule-based sentence boundary detection handling abbreviations and decimals **(L5 S2–S4)**.

```python
import re

# 1. Iterative regex refinement for word "the" (L1 S8-S10)
sample = "The other one there, the blithe one."
print("naive [tT]he:", re.findall(r"[tT]he", sample))
print("word-boundary \\b[tT]he\\b:", re.findall(r"\b[tT]he\b", sample))

# 2. Penn Treebank-style tokenization heuristics (L2, L3 S10)
ABBREV_WORDS = {"dr.", "mr.", "ms.", "inc.", "etc."}
PTB_RULES = [
    (r"(?i)\b(can)(not)\b", r"\1 \2"),
    (r"(?i)\b([a-z]+)(n't)\b", r"\1 \2"),
    (r"(?i)\b([a-z]+)('re|'ve|'ll|'d|'m|'s)\b", r"\1 \2"),
    (r"([,;:\?!\"()])", r" \1 "),
]

def ptb_tokenize(text):
    for pat, repl in PTB_RULES:
        text = re.sub(pat, repl, text)
    tokens = []
    for tok in text.split():
        # Split trailing period unless it is an acronym (U.S.A., m.p.h.) or known abbreviation (Dr.)
        if (
            len(tok) > 1
            and tok.endswith(".")
            and tok.lower() not in ABBREV_WORDS
            and not re.match(r"^(?:[A-Za-z]\.){2,}$", tok)
        ):
            tokens.extend([tok[:-1], "."])
        else:
            tokens.append(tok)
    return tokens

print("ptb:", ptb_tokenize("Finland's Dr. Smith isn't going to U.S.A. at 60 m.p.h."))

# 3. Maximum Matching (MaxMatch) greedy segmentation (L3 S14-S15)
def max_match(text, vocab):
    tokens, i = [], 0
    while i < len(text):
        match = next((text[i:j] for j in range(len(text), i, -1) if text[i:j] in vocab), text[i])
        tokens.append(match)
        i += len(match)
    return tokens

vocab = {"the", "cat", "in", "hat", "table", "down", "there", "theta", "bled", "own"}
print("max_match ok:", max_match("thecatinthehat", vocab))
print("max_match fail:", max_match("thetabledownthere", vocab))

# 4. Normalization & Porter-style suffix stripping (L4 S2, S7)
HAS_VOWEL = re.compile(r"[aeiouy]")

def porter_mini(word):
    w = word.lower()
    if w.endswith("sses"):
        w = w[:-2]
    elif w.endswith("ies"):
        w = w[:-2]
    elif w.endswith("ss"):
        pass
    elif w.endswith("s"):
        w = w[:-1]
    if w.endswith("ing") and HAS_VOWEL.search(w[:-3]):
        w = w[:-3]
    elif w.endswith("ed") and HAS_VOWEL.search(w[:-2]):
        w = w[:-2]
    for suf, rep, min_stem in [
        ("ational", "ate", 3), ("izer", "ize", 3), ("ator", "ate", 3),
        ("able", "", 4), ("ate", "", 4), ("al", "", 4),
    ]:
        if w.endswith(suf) and len(w) - len(suf) >= min_stem:
            w = w[:-len(suf)] + rep
            break
    return w

words = ["caresses", "ponies", "cats", "walking", "sing", "plastered", "relational", "revival"]
print("stems:", [porter_mini(x) for x in words])

# 5. Sentence boundary heuristics (L5 S2-S4)
def segment_sentences(text):
    tokens = text.split()
    sents, cur = [], []
    for i, tok in enumerate(tokens):
        cur.append(tok)
        nxt = tokens[i + 1] if i + 1 < len(tokens) else ""
        if tok[-1] in "!?":
            sents.append(" ".join(cur))
            cur = []
        elif tok.endswith(".") and not re.match(r"^\d*\.\d+%?$", tok):
            if tok.lower() not in ABBREVS and (not nxt or nxt[0].isupper()):
                sents.append(" ".join(cur))
                cur = []
    if cur:
        sents.append(" ".join(cur))
    return sents

ABBREVS = ABBREV_WORDS | {"u.s.a."}
doc = "Dr. Lee works at Acme Inc. and earned 4.3% or .02% more. Did she leave? Yes!"
print("sents:", segment_sentences(doc))
# naive [tT]he: ['The', 'the', 'the', 'the', 'the']
# word-boundary \b[tT]he\b: ['The', 'the']
# ptb: ['Finland', "'s", 'Dr.', 'Smith', 'is', "n't", 'going', 'to', 'U.S.A.', 'at', '60', 'm.p.h.']
# max_match ok: ['the', 'cat', 'in', 'the', 'hat']
# max_match fail: ['theta', 'bled', 'own', 'there']
# stems: ['caress', 'poni', 'cat', 'walk', 'sing', 'plaster', 'relate', 'reviv']
# sents: ['Dr. Lee works at Acme Inc. and earned 4.3% or .02% more.', 'Did she leave?', 'Yes!']
```

## Common misconceptions and important distinctions

- **`^` inside vs. outside `[]`:** At the very start of a character class (`[^A-Z]`), `^` means negation; anywhere else inside `[]` (`[a^b]`) it matches a literal caret, and outside `[]` (`^[A-Z]`) it anchors the pattern to the beginning of a line **(L1 S4, S7)**.
- **`.` vs. `\.`:** An unescaped `.` matches *any* character; to match a literal period at the end of a line, you must escape it (`\.$`) **(L1 S6–S7)**.
- **Types vs. tokens, and lemmas vs. wordforms:** A **token** is an occurrence in running text ($N$), whereas a **type** is a unique entry in the vocabulary ($|V|$). Two distinct **wordforms** (`cat`, `cats`) can share the same **lemma**, while `US` and `us` differ in case and meaning **(L3 S3–S5, L4 S3)**.
- **Lemmatization vs. stemming:** **Lemmatization** uses vocabulary/morphological analysis to return the true dictionary headword (`am, is, are` $\to$ `be`), whereas **stemming** crudely chops off suffixes (`revival` $\to$ `reviv`, `ponies` $\to$ `poni`) and does not guarantee valid dictionary words **(L4 S4, S6–S7)**.
- **Why MaxMatch fails in English yet works well in Chinese:** MaxMatch fails on unspaced English because English word lengths vary widely (`the` + `table` gets swallowed by `theta`), whereas Chinese words average $2.4$ characters with tight length variance **(L3 S13–S15)**.
- **Regexes are not obsolete in ML-based NLP:** Even large probabilistic/ML NLP toolkits rely on deterministic regex lexers (e.g., JFlex in Stanford CoreNLP) and use regexes as generalizing features inside classifiers **(L1 S11, L2)**.

## Summary

- **Regular expressions** provide a formal pattern language (`[]`, `[^]`, `|`, `?`, `*`, `+`, `.`, `^`, `$`) whose design constantly balances **precision** (minimizing Type I false positives) and **recall** (minimizing Type II false negatives) **(L1 S2–S11)**.
- **Practical NLP lexers** such as the Stanford English Tokenizer (`JFlex`) combine long alternation lists with structured multi-branch regexes (e.g., for phone numbers) while guarding against false positives on ordinary numbers **(L2)**.
- **Word tokenization** segments running text into tokens while deciding how to handle clitics, contractions, hyphens, multiword names, compound nouns (German), and unspaced scripts (Chinese/Japanese, where **MaxMatch** serves as a greedy baseline) **(L3 S2–S15)**.
- **Word normalization** aligns query and document forms via equivalence classes, case folding, **lemmatization**, or **Porter stemming** (with corpus checks like `grep '[aeiou].*ing$'` preventing over-stemming of roots like `sing` and `king`) **(L4 S2–S10)**.
- **Sentence segmentation** treats ambiguous periods (sentence end vs. abbreviations vs. numbers) as a **binary classification** task powered by decision-tree features that generalize to logistic regression, SVMs, and neural networks **(L5 S2–S6)**.

## Review questions

1. Why does searching with `[^a-zA-Z][tT]he[^a-zA-Z]` improve on `[tT]he`, and what limitation does it still have at line boundaries? **(L1 S8–S10)**
2. In the Stanford English Tokenizer's phone-number regex, why are dot-separated phone numbers placed in a separate top-level alternation branch, and why are French space-separated digit pairs omitted? **(L2)**
3. In the UNIX command `tr 'A-Z' 'a-z' < shakes.txt | tr -sc 'A-Za-z' '\n' | sort | uniq -c | sort -n -r`, why does the single letter `d` appear in the top 10 most frequent tokens? **(L3 S9)**
4. Why does the greedy **Maximum Matching** algorithm segment `Thetabledownthere` incorrectly in English while performing well on Chinese text? **(L3 S13–S15)**
5. Why does Porter's Step 1b require a preceding vowel (`(*v*)ing -> ø`), and how would you verify its necessity on a corpus using UNIX tools? **(L4 S7–S9)**
6. Contrast **case folding**, **lemmatization**, and **stemming**—when might preserving uppercase or performing full morphological segmentation (as in Turkish) be essential? **(L4 S3–S10)**
7. Why is sentence segmentation cast as binary classification on periods, and why are decision tree thresholds usually learned from a corpus rather than hand-tuned? **(L5 S2–S5)**

> [!question]- Short answers
> 1. `[tT]he` introduces Type I false positives (`other`, `there`, `theology`, `blithe`); requiring non-alphabetic characters on both sides eliminates those embedded matches. However, `[^a-zA-Z]` must match a character, so it misses `"The"` at the start of a line/string and `"the"` at the very end—where anchors (`^`, `$`) or word boundaries (`\b`) are needed.
> 2. Isolating dot-separated formats ensures consistent `.` separators throughout the number so the pattern does not over-match arbitrary decimals. French phone numbers (digit pairs separated by spaces) are omitted not because the pattern is hard to write, but because it would trigger excessive false positives on ordinary space-separated numbers in text.
> 3. `tr -sc 'A-Za-z' '\n'` replaces every non-alphabetic character—including apostrophes—with a newline. Contractions like `I'd`, `he'd`, and `you'd` are therefore split into `I` + `d`, `he` + `d`, `you` + `d`, creating thousands of standalone `d` tokens.
> 4. English mixes short words (`the`) with longer words (`theta`) whose prefixes collide, causing greedy longest-match to output `theta bled own there`. Chinese words average $2.4$ characters with much more uniform length, so greedy longest-match rarely overshoots boundaries.
> 5. Without the `(*v*)` preceding-vowel condition, `-ing` would be stripped from monosyllabic roots such as `sing`, `king`, `bring`, `thing`, and `ring`. Comparing `grep 'ing$'` against `grep '[aeiou].*ing$'` on a tokenized Shakespeare corpus immediately shows those roots disappearing while genuine inflected forms (`being`, `coming`, `having`) remain.
> 6. Case folding lowercases everything (helpful in IR, harmful in MT/IE/SA where `US` vs. `us` or `Fed` vs. `fed` matters); lemmatization maps words to valid dictionary headwords (`am, is, are` $\to$ `be`); stemming crudely strips suffixes (`revival` $\to$ `reviv`). Agglutinative languages like Turkish stack many grammatical affixes onto one stem, requiring full morpheme segmentation rather than English-style suffix chopping.
> 7. Unlike `!` and `?`, a period `.` is ambiguous between sentence boundaries, abbreviations (`Inc.`, `Dr.`), and numbers (`.02%`, `4.3`). While simple categorical trees can be hand-written, real feature sets include numeric features (word length, boundary probabilities) whose optimal split thresholds and tree structure are too hard to tune manually and are therefore learned from an annotated corpus.

## References

- Coursera NLP Week 1 slides (private course material, not published): `slides 01-02-regexp (local teaching source)`, `slides 01-02-wordtok (local teaching source)`, `slides 01-02-normalization (local teaching source)`, `slides 01-02-sentsegment (local teaching source)`.
- Coursera NLP Week 1 transcripts (private course material, not published): Sub-lessons `1.` through `5.` (`2 - 1` through `2 - 5`).

Back to [[Library/natural-language-processing/coursera/index|Natural Language Processing Coursera]] · [[Library/natural-language-processing/index|Natural Language Processing]].
