---
title: Coursera 5.3 — Introduction to Parsing
note_id: natural-language-processing-coursera-parsing-introduction
lang: en
type: article
order: 53
sources:
  - slides Parsing-01-Constituency-Dependency (local teaching source) (L1, slides 1–8) & transcript
  - slides Parsing-02-Why-Empirical (local teaching source) (L2, slides 1–7) & transcript
  - slides Parsing-03-Exponential-Problems (local teaching source) (L3, slides 1–8) & transcript
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - natural-language-processing
  - coursera
  - parsing
  - constituency
  - dependency
  - treebank
  - lecture
publish: true
subject: natural-language-processing
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** The three lessons of the Coursera folder `[5-3]Week 5 - Parsing Introduction` (Christopher Manning): slides and transcripts. **(L3 S4)** = lesson 3, slide 4.
> **Original vs. supplementary.** Normal paragraphs restate the slides and the spoken explanation. Blocks titled **Supplementary** add explanations and runnable Python that are not in the lessons.
> **Review status.** Generated from the slides and transcripts, not yet reviewed by the note owner.

## Overview

This short folder opens the parsing weeks. It presents the two views of syntactic structure, constituency and dependency (L1); explains why parsing moved from hand-written grammars to treebanks and statistics (L2); and shows where the huge number of parses comes from — attachment ambiguities, counted by the Catalan numbers — and the two problems this creates: repeated work and choosing the right parse (L3). The following folders (6.1–6.3) solve those problems with PCFGs, lexicalization and dependency parsers.

**Learning objectives.** After this folder you should be able to:

- describe constituency (phrase structure) and dependency structure, and give tests for constituents;
- explain why classical grammar-based parsing failed and what treebanks provide;
- count the parses created by PP-attachment ambiguity and relate them to Catalan numbers;
- name the two problems that exponential ambiguity creates for a parser and how statistics helps with the second.

## 1. Two views of syntactic structure (L1)

**Constituency (phrase structure)** (L1 S2–S3) organizes words into **nested constituents**. How do we know what is a constituent? (Linguists still argue about some cases.)

- **Distribution:** a constituent behaves as a unit that can appear in different places:
  - *John talked [to the children] [about drugs].*
  - *John talked [about drugs] [to the children].*
  - \**John talked drugs to the children about* — splitting the phrases is ungrammatical.
- **Substitution/expansion/pro-forms:** *I sat [on the box / right on top of the box / there].*
- Other tests: coordination, regular internal structure, no intrusion, fragments, semantics, …

**A treebank tree** (L1 S4). The slide shows a full Penn Treebank-style tree for *Analysts said Mr. Stronach wants to resume a more influential role in running the company*, with phrase labels (S, NP-SBJ, VP, SBAR, NP, PP-LOC, S-NOM, ADJP), POS tags (NNS, VBD, NNP, VBZ, TO, VB, DT, RBR, JJ, NN, IN, VBG) and empty elements (-NONE-, traces such as \*-1).

**Headed phrase structure** (L1 S5). Each phrase type has a head of a characteristic category:

- VP → … VB\* …
- NP → … NN\* …
- ADJP → … JJ\* …
- ADVP → … RB\* …
- SBAR(Q) → S|SINV|SQ → … NP VP …
- plus minor phrase types: QP (quantifier phrase in NP), CONJP (multi-word constructions: *as well as*), INTJ (interjections), etc.

**Dependency structure** (L1 S6–S7) shows **which words depend on (modify or are arguments of) which other words**. For *The boy put the tortoise on the rug*:

```mermaid
flowchart TD
  put --> boy
  put --> tortoise
  put --> on
  boy --> The1["The"]
  tortoise --> the2["the"]
  on --> rug
  rug --> the3["the"]
```

*put* is the root; *boy* (subject), *tortoise* (object) and *on* (the locative phrase) depend on it; each *the* depends on its noun, and *rug* on *on*.

> [!note] Supplementary — the two views are related
> In a headed phrase-structure tree, each phrase has a head word; linking each non-head constituent's head to the head of its phrase turns the constituency tree into a dependency tree. Coursera 6.2 (lexicalized parsing) uses heads in exactly this way.

## 2. Parsing: the rise of data and statistics (L2)

**Pre-1990 ("classical") NLP parsing** (L2 S2). Researchers wrote a symbolic grammar (a CFG or often something richer) and a lexicon, for example

| Grammar | Lexicon |
| --- | --- |
| S → NP VP | NN → interest |
| NP → (DT) NN | NNS → rates |
| NP → NN NNS | NNS → raises |
| NP → NNP | VBP → interest |
| VP → V NP | VBZ → rates |

and used grammar/proof systems to prove parses from words. This **scaled very badly and did not give coverage**. For the sentence *Fed raises interest rates 0.5% in effort to control inflation*:

| Grammar | Parses |
| --- | --- |
| Minimal grammar | 36 |
| Simple 10-rule grammar | 592 |
| Real-size broad-coverage grammar | millions |

**The problem and its solution** (L2 S3).

- Categorical constraints can be added to grammars to limit unlikely or weird parses, but that makes the grammars **not robust**: in traditional systems, commonly **30% of sentences** in even an edited text would have **no parse**.
- A less constrained grammar parses more sentences, but simple sentences end up with ever more parses and no way to choose between them.
- We need mechanisms to find the **most likely parse(s)**. **Statistical parsing** lets us work with very loose grammars that admit millions of parses but still quickly find the best one(s).

**The Penn Treebank** (L2 S4; Marcus et al. 1993, *Computational Linguistics*). Sentences are annotated with bracketed trees, for example:

```text
( (S
    (NP-SBJ (DT The) (NN move))
    (VP (VBD followed)
      (NP
        (NP (DT a) (NN round))
        (PP (IN of)
          (NP
            (NP (JJ similar) (NNS increases))
            (PP (IN by)
              (NP (JJ other) (NNS lenders)))
            (PP (IN against)
              (NP (NNP Arizona) (JJ real) (NN estate) (NNS loans))))))
      (, ,)
      (S-ADV
        (NP-SBJ (-NONE- *))
        (VP (VBG reflecting)
          (NP
            (NP (DT a) (VBG continuing) (NN decline))
            (PP-LOC (IN in)
              (NP (DT that) (NN market)))))))
    (. .)))
```

**The rise of annotated data** (L2 S5). Starting off, building a treebank seems a lot slower and less useful than building a grammar. But a treebank gives us many things:

- **reusability of the labor** — many parsers, POS taggers, etc. can be built from it; a valuable resource for linguistics;
- **broad coverage**;
- **frequencies and distributional information**;
- **a way to evaluate systems**.

**Applications** (L2 S6). Statistical parsers are now robust and widely used in larger NLP applications: high-precision question answering (Pasca and Harabagiu, SIGIR 2001); improving biological named entity finding (Finkel et al., JNLPBA 2004); syntactically based sentence compression (Lin and Wilbur 2007); extracting opinions about products (Bloom et al., NAACL 2007); improved interaction in computer games (Gorniak and Roy 2005); helping linguists find data (Resnik et al., BLS 2005); source-sentence analysis for machine translation (Xu et al. 2009); relation extraction systems (Fundel et al., *Bioinformatics* 2006).

## 3. An exponential number of attachments (L3)

**Attachment ambiguities** (L3 S2–S3). A key parsing decision is how we **attach** constituents: PPs, adverbial or participial phrases, infinitives, coordinations, etc. In

*The board approved [its acquisition] [by Royal Trustco Ltd.] [of Toronto] [for \$27 a share] [at its monthly meeting].*

the four PPs attach as follows (transcript):

| PP | Attaches to |
| --- | --- |
| by Royal Trustco Ltd. | *acquisition* |
| of Toronto | *Royal Trustco Ltd.* |
| for \$27 a share | *acquisition* |
| at its monthly meeting | *approved* |

Each PP can attach to the verb or to any preceding noun, and later PPs have more candidate sites (inside earlier PPs). But choices are not fully independent: once *for \$27 a share* attaches to *acquisition*, the PP after it can no longer attach to the nouns "hidden behind" that attachment, because the structure must remain a tree (no crossing dependencies).

The number of such structures grows as the **Catalan numbers**

$$C_n = \frac{(2n)!}{(n+1)!\, n!}$$

an exponentially growing series that arises in many tree-like contexts — e.g. the number of possible triangulations of a polygon with $n + 2$ sides, which turns up in triangulating probabilistic graphical models (L3 S2–S3).

**Quiz** (L3 S4). How many distinct parses does *John wrote the book with a pen in the room.* have due to PP-attachment ambiguities? A PP can attach to any preceding V or N within the verb phrase, subject only to the parse still being a tree — equivalently, no crossing dependencies (if $d_2$ depends on $d_1$ and $d_3$ on $d_2$, the line $d_2$–$d_3$ begins at $d_2$ under the line from $d_1$ to $d_2$).

> [!example]- Supplementary — answer to the L3 S4 quiz
> *with a pen* can attach to *wrote* or *book*; *in the room* can attach to *wrote*, *book* or *pen*.
>
> | *with a pen* → | *in the room* → | Allowed? |
> | --- | --- | --- |
> | wrote | wrote | yes |
> | wrote | book | **no** — the arc book→in would cross wrote→with |
> | wrote | pen | yes |
> | book | wrote | yes |
> | book | book | yes |
> | book | pen | yes |
>
> **5 parses** — the Catalan number $C_3$ for two PPs after a verb and its object (the lecturer confirms the answer, 5).

**Two problems to solve** (L3 S5–S7).

1. **Repeated work** (L3 S5–S6). The slides show the five parses of *cats scratch people with cats with claws*. There are only two basic decisions (where to attach *with cats* and *with claws*), but naive top-down or bottom-up parsers — the kind used for unambiguous programming languages — build each whole tree separately. The same pieces are rebuilt again and again: the PP *with claws*, the larger PP *with cats with claws*, the VP *scratch people*, the NP *people with cats*. The secret of efficient parsing is to **find each possible piece of structure only once**, which turns parsing from an exponential into a polynomial-time problem (transcript).
2. **Choosing the correct parse** (L3 S7). How do we work out the correct attachment in *She saw the man with a telescope*? In general the problem is "AI complete", **but words are good predictors of attachment, even absent full understanding**:
   - *Moscow sent more than 100,000 soldiers into Afghanistan …* — *sent … into* is a common pattern, while *soldiers into Afghanistan* as a noun phrase is very unlikely, so the PP attaches to the verb;
   - *Sydney Water breached an agreement with NSW Health …* — *breach with* is odd, while *an agreement with* someone is normal, so the PP attaches to the noun.

   Statistical parsers try to exploit such statistics about which prepositions go with which nouns and verbs.

## 4. Supplementary — counting attachments in Python

The program enumerates the quiz parses with a non-crossing check; prints the Catalan numbers; and counts attachments for $k$ PPs after "V NP", both by naive recursion and with memoization — the counts match $C_{k+1}$.

```python
from functools import lru_cache
from math import comb

# L3 S4 quiz: "John wrote the book with a pen in the room."
# Each PP attaches to a preceding V or N inside the VP; arcs may not cross.
words = ["John", "wrote", "the", "book", "with", "a", "pen", "in", "the", "room"]
heads = {"with": ["wrote", "book"], "in": ["wrote", "book", "pen"]}

def crossing(a, b):
    (h1, d1), (h2, d2) = sorted(a), sorted(b)
    return h1 < h2 < d1 < d2 or h2 < h1 < d2 < d1

parses = []
for h_with in heads["with"]:
    for h_in in heads["in"]:
        arcs = [(words.index(h_with), words.index("with")), (words.index(h_in), words.index("in"))]
        if not crossing(arcs[0], arcs[1]):
            parses.append((h_with, h_in))
print(len(parses), "parses:", parses)

# L3 S2: Catalan numbers C_n = (2n)! / ((n+1)! n!)
catalan = [comb(2 * n, n) // (n + 1) for n in range(9)]
print("Catalan:", catalan)

# L3 S5-S6: count non-crossing attachments for k PPs after "V NP" without and with memoization
def count_naive(k):
    def go(i, stack):  # stack = open attachment sites, rightmost last
        if i == k:
            return 1
        # PP i may attach to any site still visible; attaching to site j closes sites after j
        return sum(go(i + 1, stack[: j + 1] + ["PP%d" % i]) for j in range(len(stack)))
    return go(0, ["V", "NP"])

@lru_cache(maxsize=None)
def count_memo(i, open_sites, k):
    if i == k:
        return 1
    return sum(count_memo(i + 1, j + 2, k) for j in range(open_sites))

for k in range(1, 7):
    print(f"{k} PPs: {count_naive(k)} attachments (memoized {count_memo(0, 2, k)}), Catalan C_{k + 1} = {catalan[k + 1]}")
# 5 parses: [('wrote', 'wrote'), ('wrote', 'pen'), ('book', 'wrote'), ('book', 'book'), ('book', 'pen')]
# Catalan: [1, 1, 2, 5, 14, 42, 132, 429, 1430]
# 1 PPs: 2 attachments (memoized 2), Catalan C_2 = 2
# 2 PPs: 5 attachments (memoized 5), Catalan C_3 = 5
# 3 PPs: 14 attachments (memoized 14), Catalan C_4 = 14
# 4 PPs: 42 attachments (memoized 42), Catalan C_5 = 42
# 5 PPs: 132 attachments (memoized 132), Catalan C_6 = 132
# 6 PPs: 429 attachments (memoized 429), Catalan C_7 = 429
```

Reading the output:

- The five allowed pairs are exactly those of the quiz table.
- The counts 2, 5, 14, 42, 132, 429 for 1–6 PPs follow the Catalan numbers — exponential growth.
- The memoized count returns the same numbers but computes each sub-problem (how many ways remain from a given state) only once; the same idea makes chart parsers polynomial.

## Common misconceptions and important distinctions

- **Constituency vs. dependency.** Constituency groups words into nested phrases with labels; dependency links words directly to the words they modify or complement. They are two views of the same sentence (L1 S2, S6).
- **More rules ≠ better grammar.** Tight hand-written grammars fail on many sentences (no parse); loose ones give thousands to millions of parses. Statistics is what makes loose grammars usable (L2 S2–S3).
- **Exponential parses ≠ exponential parsing time.** The number of trees grows like the Catalan numbers, but a parser that shares sub-structures can find the best one in polynomial time (L3 S5–S6).
- **"AI complete" in theory, often easy in practice.** Lexical statistics resolve most attachments without full understanding (L3 S7).

## Summary

- Syntax can be described by constituency (nested, labelled phrases with heads) or by dependencies between words (L1).
- Classical grammar-based parsing scaled badly: constrained grammars lacked coverage and loose ones produced huge numbers of parses. Treebanks such as the Penn Treebank made statistical parsing possible and provide reusable, broad-coverage data with frequencies and an evaluation standard (L2).
- Attachment ambiguities make the number of parses grow like the Catalan numbers; parsers must avoid repeated work and use statistics (especially word statistics) to choose the right parse (L3).

## Review questions

1. Give two tests showing that *to the children* is a constituent.
2. What is the head of an NP, a VP and an ADJP in headed phrase structure?
3. Draw the dependency structure of *The boy put the tortoise on the rug*.
4. Why did pre-1990 grammar-based parsers either fail or overproduce?
5. List four benefits of a treebank.
6. How many parses does *John wrote the book with a pen in the room* have? Which combination is excluded and why?
7. What are the two problems caused by exponential ambiguity, and how is each addressed?
8. Explain how word statistics decide the attachment in *Moscow sent more than 100,000 soldiers into Afghanistan*.

> [!question]- Short answers
> 1. Distribution: it can move (*talked [about drugs] [to the children]*); and the phrase cannot be split (\**talked drugs to the children about*). Substitution with a pro-form is another test.
> 2. NP: a noun (NN\*); VP: a verb (VB\*); ADJP: an adjective (JJ\*).
> 3. *put* → *boy*, *tortoise*, *on*; *boy* → *The*; *tortoise* → *the*; *on* → *rug*; *rug* → *the*.
> 4. Constraining the grammar to avoid weird parses left many sentences (commonly 30%) unparsable; loosening it produced dozens to millions of parses with no way to choose.
> 5. Reusable labor (many tools from one resource), broad coverage, frequency/distribution information, and a standard for evaluation.
> 6. Five. *with a pen* → *wrote* together with *in the room* → *book* is excluded: the two arcs would cross, so the result would not be a tree.
> 7. Repeated work — solved by building each sub-structure once (dynamic programming, polynomial time); choosing the right parse — solved by statistical models that score parses.
> 8. *send X into Y* is a frequent verb pattern, while *soldiers into Afghanistan* is an unlikely noun phrase, so the PP attaches to *sent*.

## References

- Coursera NLP (Christopher Manning), Week 5.3 decks `slides_Parsing-01` to `slides_Parsing-03` and transcripts (private course material, not published).
- Works cited on the slides: Marcus et al. (1993), the Penn Treebank; application papers listed on L2 S6.

Back to [[Library/natural-language-processing/coursera/index|Natural Language Processing Coursera]] · [[Library/natural-language-processing/index|Natural Language Processing]].
