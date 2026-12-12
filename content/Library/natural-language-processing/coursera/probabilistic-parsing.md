---
title: "Coursera 6.1 — Probabilistic Parsing: PCFGs and CKY"
note_id: natural-language-processing-coursera-probabilistic-parsing
lang: en
type: article
order: 61
sources:
  - slides Parsing-04-CFG-PCFG (local teaching source) (L1, slides 1–14) & transcript
  - slides Parsing-05-Grammar-Transforms (local teaching source) (L2, slides 1–18) & transcript
  - slides Parsing-06-CKY-introduction (local teaching source) (L3, slides 1–10) & transcript
  - "CKY Example (L4): transcript only — the slide files slides_Parsing-07-CKY-example.pdf/.pptx in the archive are damaged"
  - slides Parsing-08-Constituency-Evaluation (local teaching source) (L5, slides 1–5) & transcript
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - natural-language-processing
  - coursera
  - parsing
  - pcfg
  - cky
  - chomsky-normal-form
  - lecture
publish: true
subject: natural-language-processing
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** The five lessons of the Coursera folder `[6-1]Week 6 - Probabilistic Parsing` (Christopher Manning). **(L3 S7)** = lesson 3, slide 7. The slide files of lesson 4 (*CKY Example*) are damaged in the archive (both PDF and PPTX are unreadable), and its `.txt` transcript is corrupt too; that lesson is restated from the `.srt` subtitles and recomputed.
> **Original vs. supplementary.** Normal paragraphs restate the slides and the spoken explanation. Blocks titled **Supplementary** add recomputed numbers, corrections and runnable Python that are not in the lessons.
> **Review status.** Generated from the slides and transcripts, not yet reviewed by the note owner.

## Overview

[[Library/natural-language-processing/coursera/parsing-introduction|Coursera 5.3]] left two problems: an exponential number of parses, and choosing the right one. This folder solves both for context-free grammars:

1. **PCFGs** attach probabilities to grammar rules, giving a probability to every tree and string (L1);
2. **grammar transforms** (Chomsky normal form, above all binarization) put the grammar in a form suitable for efficient parsing (L2);
3. the **CKY algorithm** finds the most probable parse in time cubic in the sentence length, by dynamic programming over a chart (L3), worked through on *fish people fish tanks* (L4);
4. **evaluation** uses labeled precision, recall and $F_1$ over constituents; a plain treebank PCFG scores about 73 $F_1$ (L5).

**Learning objectives.** After this folder you should be able to:

- define a CFG and a PCFG, and compute the probability of a tree and of a string;
- convert a grammar toward Chomsky normal form (remove empties and unaries, binarize) and explain why binarization is essential;
- run CKY by hand on a small PCFG, including unary rules, and recover the best tree with back-pointers;
- state the complexity of CKY and why it is cubic;
- compute labeled precision, recall and $F_1$ for a candidate parse, and explain the weaknesses of plain PCFGs.

## 1. CFGs and PCFGs (L1)

**A phrase structure grammar** (L1 S2) for sentences like *people fish tanks* and *people fish with rods*:

| Rules | Lexicon |
| --- | --- |
| S → NP VP | N → people |
| VP → V NP | N → fish |
| VP → V NP PP | N → tanks |
| NP → NP NP | N → rods |
| NP → NP PP | V → people |
| NP → N | V → fish |
| NP → e | V → tanks |
| PP → P NP | P → with |

**Context-free grammars** (L1 S3). A phrase structure grammar is a CFG $G = (T, N, S, R)$:

- $T$ is a set of terminal symbols;
- $N$ is a set of nonterminal symbols;
- $S \in N$ is the start symbol;
- $R$ is a set of rules/productions $X \to \gamma$ with $X \in N$ and $\gamma \in (N \cup T)^*$.

A grammar $G$ generates a language $L$.

**In NLP** (L1 S4) we usually separate the lexicon: $G = (T, C, N, S, L, R)$, where $C$ is a set of **preterminal** (POS) symbols, $L$ is the **lexicon** of items $X \to x$ with $X \in C$ and $x \in T$, and $R$ is the **grammar** of items $X \to \gamma$ with $X \in N$ and $\gamma \in (N \cup C)^*$. By convention $S$ is the start symbol, but in statistical NLP there is usually an extra node at the top (ROOT, TOP). We write $e$ for an empty sequence.

**Probabilistic (stochastic) CFGs** (L1 S6). A PCFG is $G = (T, N, S, R, P)$, where $P: R \to [0, 1]$ is a probability function such that the rules for each left-hand side form a distribution:

$$\forall X \in N: \sum_{X \to \gamma \in R} P(X \to \gamma) = 1$$

A PCFG generates a **language model**: $\sum_{\gamma \in T^*} P(\gamma) = 1$.

**A PCFG** (L1 S7), with the empty NP removed so it is less ambiguous:

| Rule | P | Lexical rule | P |
| --- | --- | --- | --- |
| S → NP VP | 1.0 | N → people | 0.5 |
| VP → V NP | 0.6 | N → fish | 0.2 |
| VP → V NP PP | 0.4 | N → tanks | 0.2 |
| NP → NP NP | 0.1 | N → rods | 0.1 |
| NP → NP PP | 0.2 | V → people | 0.1 |
| NP → N | 0.7 | V → fish | 0.6 |
| PP → P NP | 1.0 | V → tanks | 0.3 |
| | | P → with | 1.0 |

**Tree and string probabilities** (L1 S8):

- $P(t)$, the probability of a tree, is the **product** of the probabilities of the rules used to generate it;
- $P(s)$, the probability of a string, is the **sum** of the probabilities of the trees that have that string as their yield:

$$P(s) = \sum_j P(s, t_j) = \sum_j P(t_j) \quad \text{where the } t_j \text{ are the parses of } s$$

**Example** (L1 S9–S11): *people fish tanks with rods* has two parses.

- **$t_1$, verb attachment** — S → NP VP; NP → N → *people*; VP → V NP PP with V → *fish*, NP → N → *tanks*, PP → P NP → *with* N → *rods*:

$$P(t_1) = 1.0 \times 0.7 \times 0.4 \times 0.5 \times 0.6 \times 0.7 \times 1.0 \times 0.2 \times 1.0 \times 0.7 \times 0.1 = 0.0008232$$

- **$t_2$, noun attachment** — VP → V NP with NP → NP PP (*tanks with rods*):

$$P(t_2) = 1.0 \times 0.7 \times 0.6 \times 0.5 \times 0.6 \times 0.2 \times 0.7 \times 1.0 \times 0.2 \times 1.0 \times 0.7 \times 0.1 = 0.00024696$$

$$P(s) = P(t_1) + P(t_2) = 0.0008232 + 0.00024696 = 0.00107016$$

The PCFG prefers the verb attachment (the man used rods to fish tanks).

## 2. Grammar transforms (L2)

**Chomsky normal form (CNF)** (L2 S2). All rules have the form $X \to Y\,Z$ or $X \to w$, with $X, Y, Z \in N$ and $w \in T$. Transforming to CNF does not change the **weak generative capacity** of a CFG — it recognizes the same language, though perhaps with different trees. Empties and unaries are removed recursively, and $n$-ary rules ($n > 2$) are divided by introducing new nonterminals.

**The steps on the L1 S2 grammar** (L2 S3–S11, transcript):

1. **Remove the empty rule** NP → e. Every rule with NP on the right gets a copy without it: S → NP VP adds S → VP; VP → V NP adds VP → V; VP → V NP PP adds VP → V PP; NP → NP NP adds NP → NP; NP → NP PP adds NP → PP; PP → P NP adds PP → P.
2. **Remove unaries recursively.** S → VP is replaced by copying VP's expansions up to S (S → V NP, S → V, S → V NP PP, S → V PP); the new unary S → V is removed by adding lexical entries S → people, S → fish, S → tanks; VP → V likewise adds VP → people/fish/tanks; NP → NP is simply dropped (it adds nothing); NP → N, where N appears nowhere else on a right-hand side, renames the lexical entries to NP → people, … ; NP → PP becomes NP → P NP; PP → P becomes PP → with.
3. **Binarize** the remaining rules with three children by introducing new symbols with systematic names: VP → V NP PP becomes VP → V @VP_V and @VP_V → NP PP; S → V NP PP becomes S → V @S_V and @S_V → NP PP.

The final grammar (L2 S9) contains only binary rules and lexical rules (e.g. S → NP VP, VP → V @VP_V, @VP_V → NP PP, NP → NP PP, NP → P NP, PP → P NP, S → people, VP → fish, NP → rods, PP → with, …).

**How to think of CNF** (L2 S12):

- as a **transformation for efficient parsing**, not as the linguist's grammar; with some book-keeping in symbol names you can even reconstruct the original trees with a detransform;
- in practice **full** CNF is a pain: reconstructing $n$-ary rules is easy, reconstructing unaries/empties is trickier;
- **binarization is crucial for cubic-time CFG parsing**; the rest isn't necessary — it just makes the algorithms cleaner and a bit quicker.

**Binarizing treebank trees** (L2 S13–S14). In statistical parsing we read the grammar off treebank trees, so we binarize the trees as we read them: in the tree for *people fish tanks with rods*, the node VP → V NP PP becomes VP → V @VP_V with @VP_V → NP PP.

**Treebank empties and unaries** (L2 S15). The Penn Treebank headline *Atone* is analysed as ROOT → S-HLN → NP-SUBJ (-NONE- *e*) VP → VB → *Atone*. Typical processing:

1. **PTB tree** — as annotated;
2. **NoFuncTags** — strip functional tags (S-HLN → S, NP-SUBJ → NP);
3. **NoEmpties** — delete empty elements and any node above them that dominates only empties;
4. **NoUnaries** — optionally collapse unary chains, keeping either the high node (ROOT → *Atone*) or, more usually, the **low** node so the lexicon keeps POS → word (ROOT → VB → *Atone*).

The transcript adds that it is perfectly fine to leave unaries in the grammar: the parsing algorithm becomes messier but reconstructing the trees is easier, and the parser of L3 works with unaries.

**Same-span reachability** (L2 S16–S17, "alchemy in the land of treebanks"). Treebank grammars have many unary rules between phrasal categories (VP → S, S → VP, …), some from questionable annotations. After removing empties, a diagram of which categories can be rewritten into which by unary chains shows one large strongly connected component containing all the main categories (S, SBAR, VP, NP, ADJP, ADVP, PP, …); only rare categories (e.g. NX, LST, RRC, SINV, WHADJP) lie outside. So almost any category can be turned into almost any other by a chain of unaries; only the probabilities of the unary rules discourage it (transcript).

## 3. CKY parsing (L3)

**The goal** (L3 S2). Given a sentence (*fish people fish tanks*) and a PCFG with rule probabilities $\theta_i$, find a sentence structure licensed by the grammar — for a PCFG normally the most probable one — **without doing an exponential amount of work**. The **Cocke–Kasami–Younger (CKY)** algorithm (1960/1965) does this in cubic time by dynamic programming, like the edit-distance algorithm of week 1 (transcript).

**The chart** (L3 S3). A **parse triangle** (chart) has one cell per span: the bottom cells hold what can be built over single words, the next row over pairs of words, and so on up to the top cell covering the whole sentence. There are $O(n^2)$ cells, and each is filled in $O(n)$ steps, so CKY is cubic. Cells are filled **row by row, by span length**.

**Filling a cell: Viterbi (max) scores** (L3 S4–S5). With the binarized grammar

| Rule | P | Rule | P |
| --- | --- | --- | --- |
| S → NP VP | 0.9 | @VP_V → NP PP | 1.0 |
| S → VP | 0.1 | NP → NP NP | 0.1 |
| VP → V NP | 0.5 | NP → NP PP | 0.2 |
| VP → V | 0.1 | NP → N | 0.7 |
| VP → V @VP_V | 0.3 | PP → P NP | 1.0 |
| VP → V PP | 0.1 | | |

and the lexicon of L1 S7, the cell for *people* holds N 0.5, V 0.1, NP 0.35 ($0.7 \times 0.5$) and the cell for *fish* holds N 0.2, V 0.6, NP 0.14, VP 0.06 ($0.1 \times 0.6$). To fill the cell for *people fish*, combine one constituent from each cell with a binary rule, multiplying the three probabilities (transcript):

- NP → NP NP: $0.35 \times 0.14 \times 0.1 = 0.0049$
- VP → V NP: $0.1 \times 0.14 \times 0.5 = 0.007$
- S → NP VP: $0.35 \times 0.06 \times 0.9 = 0.0189$

Then apply unaries: S → VP gives $0.007 \times 0.1 = 0.0007$. Because of the PCFG independence assumptions, only the **best** way of building each category over a span can matter for the best overall parse, so the cell keeps S = 0.0189 and discards 0.0007 (transcript).

> [!warning] Erratum in an overlay on L3 S4
> L3 S4 also carries two overlay formulas from another example: $i_{NP} = (0.13)(0.0023)(0.0014) = 1.87 \times 10^{-7}$ for NP → NN NNS, and $i_{NP} = (0.056)(0.001)(0.0014) = 7.84 \times 10^{-8}$ for NP → NNP NNS. The second product is right, but the first is $0.13 \times 0.0023 \times 0.0014 = 4.19 \times 10^{-7}$, not $1.87 \times 10^{-7}$. (The S score "1.87 × 10⁻⁷" written in the top cell belongs to the same overlay, not to the *people fish* example.)

**Extended CKY** (L3 S6):

- **unaries** can be incorporated — messy, but no increase in algorithmic complexity;
- **empties** can be incorporated by using **fenceposts** — also no increase in complexity, essentially like unaries;
- **binarization is vital**: without it parsing is not cubic in the sentence length and in the number of nonterminals. Binarization may be an explicit transformation or implicit in how the parser works (Earley-style dotted rules), but it is always there.

The transcript explains fenceposts: number the positions **between** words 0, 1, 2, 3 for *people fish tanks*; then cells $[i, i]$ hold only empty constituents, words have span 1 ($[0,1], [1,2], [2,3]$), and the top cell is $[0, 3]$.

**The CKY algorithm, extended to unaries** (L3 S7–S8):

```text
function CKY(words, grammar) returns [most_probable_parse, prob]
  score = new double[#(words)+1][#(words)+1][#(nonterms)]
  back = new Pair[#(words)+1][#(words)+1][#nonterms]
  for i = 0; i < #(words); i++
    for A in nonterms
      if A -> words[i] in grammar
        score[i][i+1][A] = P(A -> words[i])
    // handle unaries
    boolean added = true
    while added
      added = false
      for A, B in nonterms
        if score[i][i+1][B] > 0 && A -> B in grammar
          prob = P(A -> B) * score[i][i+1][B]
          if prob > score[i][i+1][A]
            score[i][i+1][A] = prob
            back[i][i+1][A] = B
            added = true
  for span = 2 to #(words)
    for begin = 0 to #(words) - span
      end = begin + span
      for split = begin+1 to end-1
        for A, B, C in nonterms
          prob = score[begin][split][B] * score[split][end][C] * P(A -> B C)
          if prob > score[begin][end][A]
            score[begin][end][A] = prob
            back[begin][end][A] = new Triple(split, B, C)
      // handle unaries
      boolean added = true
      while added
        added = false
        for A, B in nonterms
          prob = P(A -> B) * score[begin][end][B]
          if prob > score[begin][end][A]
            score[begin][end][A] = prob
            back[begin][end][A] = B
            added = true
  return buildTree(score, back)
```

Notes from the transcript:

- `score` holds, for each span and nonterminal, the best probability of building that nonterminal over that span (0 if impossible); `back` holds back-pointers to the best way of building it. Storing back-pointers is a time–space trade-off: the Stanford parser does not store them and reconstructs the tree from the scores.
- Unaries are applied repeatedly because chains (B → A, C → B, even A → C) may keep finding better ways to build a category.
- **Complexity:** loops over span, begin and split are each $O(n)$, and the loop over all triples of nonterminals is $O(|G|^3)$, so CKY is $O(n^3 |G|^3)$. A fast implementation should not naively iterate over all triples, but index the grammar rules by their left corner (e.g. all rules whose first child is NP).

**Quiz** (L3 S9). For *runs down*, the cell for *runs* holds NNS 0.0023 and VB 0.001; the cell for *down* holds PP 0.2, IN 0.0014 and NNS 0.0001. With the rules PP → IN 0.002, NP → NNS NNS 0.01, NP → NNS NP 0.005, NP → NNS PP 0.01, VP → VB PP 0.045 and VP → VB NP 0.015, what constituents (with what probability) can you make over *runs down*?

> [!example]- Supplementary — answer to the L3 S9 quiz
> Combine *runs* (left) with *down* (right):
>
> | Rule | Product | Value |
> | --- | --- | --- |
> | NP → NNS NNS | $0.0023 \times 0.0001 \times 0.01$ | $2.3 \times 10^{-9}$ |
> | NP → NNS PP | $0.0023 \times 0.2 \times 0.01$ | $4.6 \times 10^{-6}$ |
> | VP → VB PP | $0.001 \times 0.2 \times 0.045$ | $9 \times 10^{-6}$ |
> | NP → NNS NP, VP → VB NP | no NP over *down* | — |
>
> Keeping the best way of making each category: **NP = 4.6 × 10⁻⁶** (via NP → NNS PP) and **VP = 9 × 10⁻⁶** (via VP → VB PP). The unary PP → IN would give PP over *down* only $0.002 \times 0.0014 = 2.8 \times 10^{-6}$, less than the PP 0.2 already in the cell.

## 4. CKY example: *fish people fish tanks* (L4)

The transcript works through the grammar above (with unaries S → VP and VP → V, no empties) on *fish people fish tanks*, drawing the triangle tilted into a rectangular table.

1. **Lexicon.** *fish*: N 0.2, V 0.6; *people*: N 0.5, V 0.1; *tanks*: N 0.2, V 0.3.
2. **Unaries on single words,** iterated until nothing improves: for *fish*, VP → V gives VP $= 0.1 \times 0.6 = 0.06$ and NP → N gives NP $= 0.7 \times 0.2 = 0.14$; a second pass then gives S → VP, S $= 0.1 \times 0.06 = 0.006$.
3. **Two-word spans.** Over *fish people* (positions 0–2): VP → V NP $= 0.6 \times 0.35 \times 0.5 = 0.105$, plus S → NP VP and NP → NP NP. In the unary phase S → VP gives $0.105 \times 0.1 = 0.0105$, which is better than the binary way of making S, so it replaces it. A better S through a unary is found in two cells of this row.
4. **Three-word spans** have two split points. Over *fish people fish* (0–3), NP can be built as [*fish people*][*fish*] or [*fish*][*people fish*]: both are $0.0049 \times 0.14 \times 0.1$ — a **tie**, since both use *fish* twice and *people* once; parsers just keep the first one found. The unary S → VP gives $0.1 \times 0.00147 = 0.000147$, less than the S already found (0.000882), so it is not kept.
5. **The top cell** has three split points; the best constituents over the whole sentence are S, VP and NP, and the highest-probability parse is an S.
6. **Reading off the tree.** `buildTree` follows back-pointers that record the cells used: S → NP[0,2] VP[2,4], and so on down.

> [!note] Supplementary — recomputing the example
> The Python in Section 6 reproduces every number above and completes the chart. Over the whole sentence the best scores are S = 1.85 × 10⁻⁴, VP = 2.06 × 10⁻⁵ and NP = 9.60 × 10⁻⁷, and the best S is
> `(S (NP (NP (N fish)) (NP (N people))) (VP (V fish) (NP (N tanks))))`
> — "fish people" (a noun–noun compound) fish tanks. One spoken slip: the lecturer reads $0.105 \times 0.1$ as "0.1005"; it is $0.0105$.

## 5. Constituency parser evaluation (L5)

**Labeled precision and recall** (L5 S2–S3). Rather than demanding the whole tree be exactly right, the standard (PARSEVAL-style) measure gives partial credit: convert the gold tree and the candidate tree into sets of **labeled constituency claims** (label, start, end) over fenceposts, excluding the root node and the POS level, treat each as an atom, and compute precision, recall and $F_1$. In the lecture's example (a sentence of 11 tokens, *Sales executives were examining the figures with great care yesterday.*):

- Gold: S-(0:11), NP-(0:2), VP-(2:9), VP-(3:9), NP-(4:6), PP-(6:9), NP-(7:9), NP-(9:10)
- Candidate: S-(0:11), NP-(0:2), VP-(2:10), VP-(3:10), NP-(4:6), PP-(6:10), NP-(7:10)

| Measure | Value |
| --- | --- |
| Labeled precision | 3/7 = 42.9 |
| Labeled recall | 3/8 = 37.5 |
| LP/LR $F_1$ | 40.0 |
| Tagging accuracy (reported separately) | 11/11 = 100.0 |

The candidate's only mistake is attaching *yesterday* inside the NP *great care* instead of as a separate temporal NP; but that one error makes four other brackets wrong (both VPs, the PP and the NP extend one word too far). Such **cascading errors** are why many people, including Manning, argue for dependency-based evaluation even for constituency parsers; unlabeled precision/recall also exists but is less used (transcript).

**How good are PCFGs?** (L5 S4):

- Penn WSJ parsing accuracy: about **73 LP/LR $F_1$** — over a quarter of brackets wrong, i.e. attachment errors in most sentences (transcript);
- **robust**: they usually admit everything, but with low probability;
- a **partial solution for grammar ambiguity**: a PCFG gives some idea of a parse's plausibility, but not a very good one, because the **independence assumptions are too strong**;
- they give a **probabilistic language model**, but in the simple case it performs worse than a trigram model: **PCFGs lack the lexicalization** of a trigram model (only preterminal → word rules mention words). Lexicalization is the topic of Coursera 6.2.

## 6. Supplementary — CKY, inside probabilities and evaluation in Python

The program implements the L3 pseudocode (Viterbi max over fenceposts, unaries applied until no improvement) and, with `combine=sum`, the corresponding inside algorithm that sums over parses. It checks the L1 tree and string probabilities, the L3/L4 chart for *fish people fish tanks*, the L3 S9 quiz and the L5 evaluation.

```python
from collections import defaultdict

def cky(words, lexicon, unary, binary, combine=max):
    """CKY over fenceposts 0..n (L3 S7-S8). combine=max gives Viterbi scores, combine=sum inside scores.
    lexicon[(A, w)], unary[(A, B)], binary[(A, B, C)] are rule probabilities."""
    n = len(words)
    score = defaultdict(float)
    back = {}
    def unaries(i, j):
        if combine is sum:                    # inside scores: this grammar's unaries are acyclic,
            for (a, b), p in unary.items():   # so applying each rule once is enough
                score[i, j, a] += p * score[i, j, b]
            return
        added = True                          # Viterbi: repeat until no better unary chain is found
        while added:
            added = False
            for (a, b), p in unary.items():
                prob = p * score[i, j, b]
                if prob > score[i, j, a]:
                    score[i, j, a], back[i, j, a] = prob, (b,)
                    added = True
    for i, w in enumerate(words):
        for (a, word), p in lexicon.items():
            if word == w:
                score[i, i + 1, a] = p
                back[i, i + 1, a] = (w,)
        unaries(i, i + 1)
    for span in range(2, n + 1):
        for begin in range(0, n - span + 1):
            end = begin + span
            for split in range(begin + 1, end):
                for (a, b, c), p in binary.items():
                    prob = score[begin, split, b] * score[split, end, c] * p
                    if prob == 0:
                        continue
                    if combine is max:
                        if prob > score[begin, end, a]:
                            score[begin, end, a], back[begin, end, a] = prob, (split, b, c)
                    else:
                        score[begin, end, a] += prob
            unaries(begin, end)
    return score, back

def build_tree(back, i, j, a):
    b = back[i, j, a]
    if len(b) == 1 and (i, j, b[0]) not in back:
        return f"({a} {b[0]})"                           # lexical
    if len(b) == 1:
        return f"({a} {build_tree(back, i, j, b[0])})"   # unary
    split, left, right = b
    return f"({a} {build_tree(back, i, split, left)} {build_tree(back, split, j, right)})"

# L1 S7 PCFG, with VP -> V NP PP binarized as VP -> V @VP_V, @VP_V -> NP PP (L2 S9)
lex1 = {("N", "people"): .5, ("N", "fish"): .2, ("N", "tanks"): .2, ("N", "rods"): .1,
        ("V", "people"): .1, ("V", "fish"): .6, ("V", "tanks"): .3, ("P", "with"): 1.0}
un1 = {("NP", "N"): .7}
bin1 = {("S", "NP", "VP"): 1.0, ("VP", "V", "NP"): .6, ("VP", "V", "@VP_V"): .4, ("@VP_V", "NP", "PP"): 1.0,
        ("NP", "NP", "NP"): .1, ("NP", "NP", "PP"): .2, ("PP", "P", "NP"): 1.0}
s = "people fish tanks with rods".split()
best, back = cky(s, lex1, un1, bin1)
inside, _ = cky(s, lex1, un1, bin1, combine=sum)
print(f"best parse P={best[0, 5, 'S']:.7f}:", build_tree(back, 0, 5, "S"))
print(f"P(string) = sum over parses = {inside[0, 5, 'S']:.8f}")

# L3 S5 grammar (with unaries S -> VP, VP -> V) on "fish people fish tanks" (L3-L4)
lex3 = {**lex1}
un3 = {("S", "VP"): .1, ("VP", "V"): .1, ("NP", "N"): .7}
bin3 = {("S", "NP", "VP"): .9, ("VP", "V", "NP"): .5, ("VP", "V", "@VP_V"): .3, ("VP", "V", "PP"): .1,
        ("@VP_V", "NP", "PP"): 1.0, ("NP", "NP", "NP"): .1, ("NP", "NP", "PP"): .2, ("PP", "P", "NP"): 1.0}
s = "fish people fish tanks".split()
sc, bk = cky(s, lex3, un3, bin3)
for (i, j) in [(0, 1), (1, 2), (0, 2), (1, 3), (0, 3)]:
    cell = {a: f"{sc[i, j, a]:.6g}" for a in ["S", "NP", "VP", "N", "V"] if sc[i, j, a] > 0}
    print(f"cell {i}-{j} {' '.join(s[i:j])}: {cell}")
print(f"top: S={sc[0, 4, 'S']:.4g} NP={sc[0, 4, 'NP']:.4g} VP={sc[0, 4, 'VP']:.4g}")
print("best S:", build_tree(bk, 0, 4, "S"))

# L3 S9 quiz: "runs down" with the cell contents given on the slide
cell = {"runs": {"NNS": .0023, "VB": .001}, "down": {"PP": .2, "IN": .0014, "NNS": .0001}}
rules = {("NP", "NNS", "NNS"): .01, ("NP", "NNS", "NP"): .005, ("NP", "NNS", "PP"): .01,
         ("VP", "VB", "PP"): .045, ("VP", "VB", "NP"): .015}
top = {}
for (a, b, c), p in rules.items():
    prob = cell["runs"].get(b, 0) * cell["down"].get(c, 0) * p
    if prob > top.get(a, (0,))[0]:
        top[a] = (prob, f"{a} -> {b} {c}")
print("runs down:", {a: (f"{p:.3g}", r) for a, (p, r) in top.items()})

# L5 S3: labeled precision / recall / F1
gold = {("S", 0, 11), ("NP", 0, 2), ("VP", 2, 9), ("VP", 3, 9), ("NP", 4, 6), ("PP", 6, 9), ("NP", 7, 9), ("NP", 9, 10)}
cand = {("S", 0, 11), ("NP", 0, 2), ("VP", 2, 10), ("VP", 3, 10), ("NP", 4, 6), ("PP", 6, 10), ("NP", 7, 10)}
lp, lr = len(gold & cand) / len(cand), len(gold & cand) / len(gold)
print(f"LP={100 * lp:.1f} LR={100 * lr:.1f} F1={100 * 2 * lp * lr / (lp + lr):.1f}")
# best parse P=0.0008232: (S (NP (N people)) (VP (V fish) (@VP_V (NP (N tanks)) (PP (P with) (NP (N rods))))))
# P(string) = sum over parses = 0.00107016
# cell 0-1 fish: {'S': '0.006', 'NP': '0.14', 'VP': '0.06', 'N': '0.2', 'V': '0.6'}
# cell 1-2 people: {'S': '0.001', 'NP': '0.35', 'VP': '0.01', 'N': '0.5', 'V': '0.1'}
# cell 0-2 fish people: {'S': '0.0105', 'NP': '0.0049', 'VP': '0.105'}
# cell 1-3 people fish: {'S': '0.0189', 'NP': '0.0049', 'VP': '0.007'}
# cell 0-3 fish people fish: {'S': '0.000882', 'NP': '6.86e-05', 'VP': '0.00147'}
# top: S=0.0001852 NP=9.604e-07 VP=2.058e-05
# best S: (S (NP (NP (N fish)) (NP (N people))) (VP (V fish) (NP (N tanks))))
# runs down: {'NP': ('4.6e-06', 'NP -> NNS PP'), 'VP': ('9e-06', 'VP -> VB PP')}
# LP=42.9 LR=37.5 F1=40.0
```

Reading the output:

- The best parse of *people fish tanks with rods* is $t_1$ with probability 0.0008232, and the inside algorithm's $P(s) = 0.00107016$ confirms that the two trees of L1 S11 are the only parses.
- The chart cells match the transcript (0.0049, 0.007, 0.0189; 0.105 and 0.0105; 0.000882 vs. 0.000147).
- The quiz and the evaluation give NP $4.6 \times 10^{-6}$, VP $9 \times 10^{-6}$ and LP 42.9 / LR 37.5 / $F_1$ 40.0.

## Common misconceptions and important distinctions

- **Tree vs. string probability.** $P(t)$ multiplies rule probabilities; $P(s)$ sums $P(t)$ over all parses of $s$. Viterbi CKY finds $\max_t P(t)$; the inside algorithm (sum instead of max) gives $P(s)$ (L1 S8).
- **CNF is for the parser, not the linguist.** It preserves the language (weak capacity), not the trees; binarization is the essential part, while removing unaries and empties is optional (L2 S2, S12).
- **Keeping only the best per cell is exact** for a PCFG, because of its context-freeness (independence assumptions); it would not be exact for models where constituents interact non-locally (L3, transcript).
- **Cubic in two things.** CKY is $O(n^3)$ in sentence length and $O(|G|^3)$ in the number of nonterminals; without binarization the exponent grows with rule length (L3 S6).
- **Bracket $F_1$ punishes one attachment error several times** (L5 S3).
- **A PCFG is not a better language model than a trigram** without lexicalization (L5 S4).

## Summary

- A PCFG assigns each rule a probability (rules for each left-hand side sum to 1); a tree's probability is the product of its rules, a string's the sum over its trees (L1).
- Chomsky normal form (remove empties and unaries, binarize with new symbols like @VP_V) is a parsing convenience; binarization is what makes cubic parsing possible. Treebank trees are cleaned (functional tags, empties, optionally unaries) and binarized before reading off a grammar (L2).
- CKY fills a chart by span length, combining two sub-spans with binary rules and then applying unaries, keeping the best score and a back-pointer per category; it runs in $O(n^3|G|^3)$ (L3–L4).
- Parsers are evaluated by labeled precision/recall/$F_1$ over brackets; a plain treebank PCFG reaches about 73 $F_1$, held back by strong independence assumptions and lack of lexicalization (L5).

## Review questions

1. Define a PCFG and the constraint on its rule probabilities.
2. Compute $P(t_1)$, $P(t_2)$ and $P(s)$ for *people fish tanks with rods*.
3. What are the three steps of conversion to Chomsky normal form? Which one is essential for cubic parsing?
4. Binarize VP → V NP PP and show the new rules.
5. Fill the CKY cell for *people fish* using the L3 S5 grammar. Why is S → VP not kept there?
6. What are fenceposts used for in CKY?
7. What is the time complexity of CKY and where does each factor come from?
8. Compute labeled precision, recall and $F_1$ for the L5 example. Why is the score so low when the parse is "mostly right"?

> [!question]- Short answers
> 1. $G = (T, N, S, R, P)$ with $P: R \to [0,1]$ and, for every nonterminal $X$, $\sum_{\gamma} P(X \to \gamma) = 1$.
> 2. $P(t_1) = 0.0008232$, $P(t_2) = 0.00024696$, $P(s) = 0.00107016$.
> 3. Remove empties, remove unaries (recursively), binarize $n$-ary rules. Binarization is the essential one.
> 4. VP → V @VP_V and @VP_V → NP PP.
> 5. NP → NP NP $= 0.0049$, VP → V NP $= 0.007$, S → NP VP $= 0.0189$; the unary S → VP gives $0.0007 < 0.0189$, so only the better S is kept.
> 6. Numbering positions between words so that empty constituents have their own cells $[i, i]$; words then span $[i, i+1]$.
> 7. $O(n^3 |G|^3)$: three nested loops over span, begin and split ($n^3$) and the combination of three nonterminals $A \to B\,C$ ($|G|^3$).
> 8. 3 matching brackets of 7 proposed and 8 gold: LP 42.9, LR 37.5, $F_1$ 40.0. The single misattachment of *yesterday* lengthens four other brackets, each counted as wrong.

## References

- Coursera NLP (Christopher Manning), Week 6.1 decks `slides_Parsing-04` to `slides_Parsing-08` and transcripts (private course material, not published; lesson 4 slides damaged in the archive).
- Works cited on the slides: the CKY algorithm (Cocke, Kasami, Younger; 1960/1965).

Back to [[Library/natural-language-processing/coursera/index|Natural Language Processing Coursera]] · [[Library/natural-language-processing/index|Natural Language Processing]].
