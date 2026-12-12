---
title: Seminar Vietnamese Sense Tagging — Sense Tagger for Vietnamese via English and WordNet
note_id: natural-language-processing-research-seminars-vietnamese-sense-tagger
lang: en
type: article
order: 206
sources:
  - Sense Tagger (local teaching source) (slides 1–12)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - natural-language-processing
  - seminar
  - wsd
  - wordnet
  - vietnamese-nlp
  - cross-lingual
  - lecture
publish: true
subject: natural-language-processing
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** Group seminar presentation `Sense Tagger (local teaching source)` (12 slides). A reference such as **(S4)** points to slide 4.
> **Original vs. supplementary.** Normal paragraphs, tables, and lists restate the seminar slides with inline slide references. Blocks titled **Supplementary** contain background explanations, mathematical formalizations, worked examples, and runnable Python code added for study; they are not part of the original slides.
> **Privacy.** Student names and IDs from the title slide are omitted.
> **Review status.** Generated from the seminar slides and not yet reviewed by the note owner.

## Overview

This seminar presents a cross-lingual architecture for **Vietnamese Word Sense Disambiguation (WSD)** — a **Sense Tagger for Vietnamese** that follows the pathway $\text{VI} \rightarrow \text{EN} \rightarrow \text{SYNSET}$ **(S1)**. Rather than training a supervised Vietnamese sense classifier directly on scarce Vietnamese sense-annotated corpora, the proposed pipeline uses English as a semantic pivot: translate Vietnamese into English, tokenize and POS-tag both sides, align bilingual word pairs, and disambiguate the aligned English word against **Princeton WordNet** synsets before projecting the selected synset back to the Vietnamese token **(S1, S4–S5)**.

**Learning objectives.** After studying this seminar note you should be able to:

- Define Word Sense Disambiguation (WSD) and explain why sense tagging is particularly challenging for Vietnamese.
- Distinguish between **homonymy** (*từ đồng âm*) and **polysemy** (*từ nhiều nghĩa*) and explain which stage of a $\text{VI} \rightarrow \text{EN} \rightarrow \text{SYNSET}$ pipeline resolves each phenomenon.
- Trace the five-step cross-lingual tagging pipeline (**Translate $\rightarrow$ Tokenize $\rightarrow$ POS tag $\rightarrow$ Align $\rightarrow$ Tag**) and identify the recommended Vietnamese and English NLP tools at each stage.
- Analyze how errors compound across pipeline stages and how domain mismatch (news vs. subtitles) affects component accuracy.
- Compare sense-selection baselines (Most Frequent Sense, gloss similarity, contextual models) and evaluate WSD systems using **Precision**, **Recall**, **F1**, and **Coverage**.

## 1. Task Motivation and Challenges for Vietnamese

### 1.1 Motivating Example: Disambiguating "đá"

A single surface form in Vietnamese can carry completely different meanings depending on context **(S2)**:

| Surface form | Example sentence | Meaning |
| --- | --- | --- |
| *Đá* | *Hòn đá nằm bên đường.* | `stone` |
| *đá* | *Minh đá quả bóng.* | `kick` |
| *đá* | *Tôi uống cà phê đá.* | `ice` |

Automatically selecting the contextually appropriate meaning of a word occurrence is the task of **Word Sense Disambiguation (WSD)** **(S2)**.

> [!note] Supplementary — Syntactic category and lexical structure in the "đá" example
> Notice that the three occurrences of *đá* span different grammatical roles and lexical patterns: in *Hòn đá nằm bên đường* ("The stone lies by the road"), *đá* is a concrete noun; in *Minh đá quả bóng* ("Minh kicks the ball"), *đá* is a transitive verb; and in *Tôi uống cà phê đá* ("I drink iced coffee"), *đá* modifies *cà phê* (forming a multiword beverage expression where *đá* denotes ice). Distinguishing these three meanings already highlights why both **part-of-speech (POS) identification** and **word boundary segmentation** matter before assigning a WordNet synset.

### 1.2 Why WSD Is Difficult for Vietnamese

The seminar identifies three core obstacles for Vietnamese WSD **(S3)**:

1. **Few tagged examples.** Sense-annotated Vietnamese corpora are small and domain-specific, making direct supervised training brittle across general domains **(S3)**.
2. **Word boundaries.** Vietnamese contains many multi-syllable words written with spaces between syllables; tokenization (word segmentation) errors directly change which lexical units get tagged **(S3)**.
3. **Translation ambiguity.** Parallel data used to bridge languages often comes from informal registers such as subtitles, which are short, conversational, and frequently omit disambiguating context **(S3)**.

As a concrete empirical dataset setting, the slides highlight **50,000 English–Vietnamese sentence pairs** drawn from **OPUS-100**, noting that the corpus consists mostly of **subtitles** with an average length of roughly **$\approx 6$ words per sentence** **(S3)**.

> [!note] Supplementary — Why short subtitle sentences amplify WSD difficulty
> In OPUS-100, subtitle lines such as *"Đi thôi!"* ("Let's go!") or *"Cho thêm đá."* ("Add more ice.") lack rich surrounding paragraphs. With only $\approx 6$ words per sentence, contextual encoders and word aligners receive minimal lexical cues, and conversational ellipsis (dropping subjects or objects) can cause a machine translator to hallucinate or flatten distinctions that were implicit in the speaker's scene.

## 2. Core Approach: Tagging Through an English Bridge

### 2.1 Resolving Homonymy vs. Polysemy

The central idea is to **tag Vietnamese senses through English** **(S4)**:

- **Homonymy (*từ đồng âm*):** unrelated meanings sharing the same surface form — e.g., *đường* = `road` vs. `sugar` $\rightarrow$ **translation decides** which English lexical item is produced **(S4)**.
- **Polysemy (*từ nhiều nghĩa*):** related senses of the same word — e.g., *chạy* = `run` vs. `run away` $\rightarrow$ **WordNet decides** among the candidate synsets of the English translation **(S4)**.

> [!note] Supplementary — Why translation alone is insufficient
> Translation into English acts as a coarse cross-lingual sense filter: because English rarely uses the exact same word for unrelated Vietnamese homonyms (*đường* as street vs. sweetener; *đá* as stone vs. kick vs. ice), a strong NMT model automatically separates homonyms into distinct English lemmas (*road* vs. *sugar*). However, when a single English lemma itself preserves the polysemous spectrum (for example, *run* covering physical locomotion, operating software, or fleeing), translation leaves the ambiguity unresolved, so WordNet sense disambiguation on the English side is still required.

### 2.2 Five-Step Pipeline Overview

The seminar organizes the cross-lingual tagging workflow into five sequential steps **(S4–S5)**:

1. **01 · Translate** — Translate Vietnamese into English to create the English semantic bridge **(S4–S5)**.
2. **02 · Tokenize** — Segment words and punctuation on both the Vietnamese and English sentences **(S4–S5)**.
3. **03 · POS tag** — Identify word classes on both sides and keep compatible word classes **(S4–S5)**.
4. **04 · Align** — Connect bilingual word pairs across the Vietnamese and English sentences **(S4–S5)**.
5. **05 · Tag / Disambiguate** — Disambiguate the aligned English word by mapping it to a WordNet synset and transferring that tag back to Vietnamese **(S4–S5)**.

```mermaid
flowchart LR
  S1["01. Translate (VI to EN bridge)"] --> S2["02. Tokenize (split VI and EN)"]
  S2 --> S3["03. POS tag (compatible word classes)"]
  S3 --> S4["04. Align (link bilingual pairs)"]
  S4 --> S5["05. Tag (map to WordNet synset)"]
```

## 3. Pipeline Implementation and Error Propagation

### 3.1 Steps 1–3: Preparing the Text (Translation, Tokenization, POS Tagging)

Slide 6 compares classical vs. modern algorithms, recommended Vietnamese tools, and typical benchmark scores for Steps 1–3 **(S6)**:

| Step | Algorithms (old $\rightarrow$ new) | Best for Vietnamese | Accuracy |
| --- | --- | --- | --- |
| **1 · Translation** | phrase-based SMT $\rightarrow$ Transformer NMT | multilingual Transformer | $\approx 35\text{ BLEU}$ |
| **2 · Tokenization** | dictionary / CRF $\rightarrow$ neural segmenter | VnCoreNLP / RDRSegmenter | $97\text{–}98\%\text{ F1}$ |
| **3 · POS tagging** | HMM / CRF $\rightarrow$ BiLSTM / Transformer | VnCoreNLP POS | $94\text{–}96\%$ |

Importantly, these accuracy figures are measured on **news text** (**VLSP 2013** / **Penn Treebank**); performance is expected to be **lower on subtitles** due to short length, informal phrasing, and out-of-domain expressions **(S6)**.

> [!note] Supplementary — Why POS compatibility filtering matters before alignment
> WordNet organizes synsets separately by four open-class parts of speech: noun (`n`), verb (`v`), adjective (`a`/`s`), and adverb (`r`). If a Vietnamese noun is erroneously aligned to an English verb or function word due to a paraphrased translation (e.g., translating a verb phrase into a nominalization), querying WordNet with the wrong POS either returns no synset or selects an irrelevant sense. Enforcing compatible word classes in Step 3 prevents nonsensical cross-POS projections.

### 3.2 Steps 4–5: Aligning and Tagging

Slide 7 summarizes the algorithms, Vietnamese-suited tools, and accuracy ranges for Steps 4–5 **(S7)**:

| Step | Algorithms (old $\rightarrow$ new) | Best for Vietnamese | Accuracy |
| --- | --- | --- | --- |
| **4 · Alignment** | IBM models $\rightarrow$ neural alignment | `awesome-align` + sentence context | $\approx 85\text{–}90\%\text{ AER quality}$ |
| **5 · English WSD** | Lesk / classifiers $\rightarrow$ contextual LM | Gloss-aware Transformer | $\approx 75\text{–}80\%$ |

A critical architectural takeaway is **multiplicative error propagation**: *"Errors multiply across steps: final Vietnamese accuracy < English WSD accuracy"* **(S7)**.

> [!note] Supplementary — Mathematical model of compounding pipeline errors and AER
> Under an approximate independence upper bound, if each stage succeeds with probability $p_i$, the probability that a Vietnamese target token receives the correct WordNet synset is bounded by the product of stage reliabilities:
>
> $$P(\text{correct VI sense}) \le P(\text{trans}) \cdot P(\text{tok}) \cdot P(\text{POS}) \cdot P(\text{align}) \cdot P(\text{EN WSD})$$
>
> Even with optimistic news-domain numbers — say $0.90$ translation lexical adequacy, $0.975$ tokenization F1, $0.95$ POS accuracy, $0.88$ alignment quality, and $0.78$ English WSD accuracy — the compounded upper bound is $0.90 \times 0.975 \times 0.95 \times 0.88 \times 0.78 \approx 0.57$, well below the standalone $75\text{–}80\%$ English WSD score.
>
> Note also how **Alignment Error Rate (AER)** is defined in statistical and neural word alignment: given predicted alignment links $A$, "sure" gold links $S$, and "possible" gold links $P$ ($S \subseteq P$),
>
> $$\text{AER}(A; S, P) = 1 - \frac{|A \cap S| + |A \cap P|}{|A| + |S|}$$
>
> Thus an "$85\text{–}90\%$ AER quality" figure corresponds roughly to $10\text{–}15\%$ AER (or $1 - \text{AER}$ alignment quality). Using contextualized multilingual embeddings (`awesome-align`) captures many-to-many alignments (such as multi-syllable Vietnamese compounds matching single English words) far better than early statistical IBM Models 1–5.

## 4. Sense Selection and Evaluation Methodology

### 4.1 Sense Selection Strategies

Once candidate English WordNet synsets are retrieved for the aligned token, Slide 8 outlines three increasingly expressive ways to choose the sense **(S8)**:

1. **Most frequent sense (MFS)** — Serves as a strong baseline by picking the most common sense in WordNet/SemCor frequency rankings **(S8)**.
2. **Gloss similarity** — Compares the sentence context against WordNet synset definitions (glosses) **(S8)**.
3. **Contextual model** — Uses contextualized neural representations to rank candidate synsets given both the sentence and synset glosses **(S8)**.

### 4.2 Gold Evaluation, Metrics, and Error Analysis

To evaluate the end-to-end Vietnamese sense tagger rigorously, Slide 8 specifies three evaluation components **(S8)**:

- **Gold sample:** Manually tag a balanced subset of Vietnamese sentences with gold senses **(S8)**.
- **Metrics:** Report **Precision**, **Recall**, **F1**, and **Coverage** **(S8)**.
- **Error analysis:** Decompose failures along the pipeline stages: **Translation $\rightarrow$ alignment $\rightarrow$ sense** **(S8)**.

> [!note] Supplementary — Formal definitions of Coverage, Precision, Recall, and F1 in WSD
> In WSD systems that may abstain when alignment fails or a word has no compatible synset, **Coverage** must be reported alongside **Precision** and **Recall** **(S8, S11–S12)**. Let $N_{\text{total}}$ be the number of target tokens in the gold sample, $N_{\text{attempted}}$ be the number of tokens to which the tagger assigns a synset, and $N_{\text{correct}}$ be the number of correctly tagged tokens:
>
> $$\text{Coverage} = \frac{N_{\text{attempted}}}{N_{\text{total}}}, \qquad \text{Precision} = \frac{N_{\text{correct}}}{N_{\text{attempted}}}, \qquad \text{Recall} = \frac{N_{\text{correct}}}{N_{\text{total}}}$$
>
> $$F_1 = \frac{2 \cdot \text{Precision} \cdot \text{Recall}}{\text{Precision} + \text{Recall}}$$
>
> Notice the identity $\text{Recall} = \text{Precision} \times \text{Coverage}$. If a high-precision system refuses to tag $75\%$ of tokens, its recall and F1 collapse despite impressive precision.
>
> In simplified **Lesk** gloss-overlap WSD, each candidate synset $s$ of lemma $w$ in context $C$ is scored by token overlap between context words and the synset's gloss/examples:
>
> $$\text{score}_{\text{Lesk}}(s \mid w, C) = \left| \text{tokens}(\text{context}(C)) \cap \text{tokens}(\text{gloss}(s) \cup \text{examples}(s)) \right|$$

> [!example] Supplementary — Cross-lingual WSD and evaluation simulation in Python
> The stdlib-only Python simulation below models the core decision flow of the seminar: given aligned English lemmas and sentence contexts from a $\text{VI} \rightarrow \text{EN}$ bridge, it compares **Most Frequent Sense (MFS)** against **Lesk gloss similarity**, handles an alignment miss (`Coverage < 1.0`) and an upstream translation error, and reports **Coverage**, **Precision**, **Recall**, **F1**, and a stage-wise **error breakdown** (`trans_err`, `align_miss`, `sense_err`).
>
> ```python
> import re
> from collections import Counter
>
> # Toy English WordNet-style synsets: pos -> lemma -> list of (synset_id, gloss)
> # Ordered from most frequent sense (MFS) to least frequent sense.
> WORDNET = {
>     "n": {
>         "stone": [
>             ("stone.n.01", "a lump or mass of hard mineral rock lying on the ground by the road"),
>             ("stone.n.02", "a precious gem or jewel cut for jewelry"),
>         ],
>         "ice": [
>             ("ice.n.01", "frozen water cubes used to chill cold drinks coffee or beverages"),
>             ("ice.n.02", "a frozen dessert or flavored water"),
>         ],
>         "road": [
>             ("road.n.01", "an open way or paved path for travel vehicles and pedestrians"),
>         ],
>         "sugar": [
>             ("sugar.n.01", "a sweet crystalline substance added to tea coffee or food"),
>         ],
>         "rock": [
>             ("rock.n.01", "material consisting of the aggregate of minerals making up the earth crust"),
>         ],
>     },
>     "v": {
>         "kick": [
>             ("kick.v.01", "strike or propel a ball with the foot in a sport or game"),
>             ("kick.v.02", "give up or quit a habit"),
>         ],
>         "run": [
>             ("run.v.01", "move fast by using one's feet along a track or street"),
>             ("run.v.02", "operate or control a machine engine program or server"),
>             ("run.v.03", "flee or escape quickly from danger"),
>         ],
>     },
> }
>
> STOPWORDS = {"a", "an", "the", "on", "in", "by", "for", "or", "to", "of", "and", "is", "with", "from"}
>
> def tokenize(text):
>     return [w for w in re.findall(r"[a-z]+", text.lower()) if w not in STOPWORDS]
>
> def lesk_disambiguate(lemma, pos, en_context):
>     candidates = WORDNET.get(pos, {}).get(lemma, [])
>     if not candidates:
>         return None
>     ctx_tokens = Counter(tokenize(en_context))
>     best_synset = candidates[0][0]  # tie-breaker: most frequent sense (MFS)
>     best_score = -1
>     for synset_id, gloss in candidates:
>         gloss_tokens = set(tokenize(gloss))
>         overlap = sum(ctx_tokens[w] for w in gloss_tokens if w in ctx_tokens)
>         if overlap > best_score:
>             best_score = overlap
>             best_synset = synset_id
>     return best_synset
>
> def mfs_disambiguate(lemma, pos):
>     candidates = WORDNET.get(pos, {}).get(lemma, [])
>     return candidates[0][0] if candidates else None
>
> # (label, aligned_en_lemma, pos, en_context, gold_synset, upstream_status)
> TEST_CASES = [
>     ("stone (roadside)", "stone", "n", "A stone lies beside the road", "stone.n.01", "ok"),
>     ("kick (ball)", "kick", "v", "Minh kicks the ball with his foot", "kick.v.01", "ok"),
>     ("ice (coffee)", "ice", "n", "I drink coffee with cold ice", "ice.n.01", "ok"),
>     ("road (wide)", "road", "n", "This paved road is very wide for travel", "road.n.01", "ok"),
>     ("sugar (tea)", None, "n", "Add a little sweet substance to tea", "sugar.n.01", "align_miss"),
>     ("run (server)", "run", "v", "He runs the server engine all night", "run.v.02", "ok"),
>     ("run (track)", "run", "v", "She runs fast along the track", "run.v.01", "ok"),
>     ("run (escape)", "run", "v", "The group runs to escape quickly from fire", "run.v.03", "ok"),
>     ("ice -> rock (mistranslated)", "rock", "n", "Cold rock in the coffee glass", "ice.n.01", "trans_err"),
>     ("kick (habit)", "kick", "v", "He wants to quit and kick the habit", "kick.v.02", "ok"),
> ]
>
> def evaluate(mode):
>     total = len(TEST_CASES)
>     attempted = 0
>     correct = 0
>     errors = Counter()
>     for _, en_lemma, pos, en_ctx, gold, stage_note in TEST_CASES:
>         if en_lemma is None:
>             pred = None
>             errors[stage_note] += 1
>         elif mode == "MFS":
>             pred = mfs_disambiguate(en_lemma, pos)
>         else:
>             pred = lesk_disambiguate(en_lemma, pos, en_ctx)
>         if pred is not None:
>             attempted += 1
>             if pred == gold:
>                 correct += 1
>             else:
>                 errors["sense_err" if stage_note == "ok" else stage_note] += 1
>     cov = attempted / total
>     prec = correct / attempted if attempted else 0.0
>     rec = correct / total
>     f1 = (2 * prec * rec / (prec + rec)) if (prec + rec) else 0.0
>     return attempted, total, correct, cov, prec, rec, f1, dict(sorted(errors.items()))
>
> for mode in ("MFS", "Lesk"):
>     att, tot, cor, cov, prec, rec, f1, errs = evaluate(mode)
>     print(f"{mode:4s} | att={att}/{tot} | cor={cor} | cov={cov:.3f} | prec={prec:.3f} | rec={rec:.3f} | f1={f1:.3f} | errs={errs}")
> # MFS  | att=9/10 | cor=5 | cov=0.900 | prec=0.556 | rec=0.500 | f1=0.526 | errs={'align_miss': 1, 'sense_err': 3, 'trans_err': 1}
> # Lesk | att=9/10 | cor=8 | cov=0.900 | prec=0.889 | rec=0.800 | f1=0.842 | errs={'align_miss': 1, 'trans_err': 1}
> ```

## 5. Related Work and Vietnamese Resource Limits

### 5.1 Paradigms in Word Sense Disambiguation

Slide 9 categorizes existing WSD literature into three broad families **(S9)**:

| Paradigm | Representative methods | Strengths | Limitations |
| --- | --- | --- | --- |
| **Knowledge-based** | Lesk and graph methods | No tagged corpus required; transparent decisions | Lower peak accuracy without contextual tuning |
| **Supervised** | Sense classifiers | High accuracy | Requires labeled sense-annotated data |
| **Contextual** | Transformer + glosses | Strong cross-context/cross-lingual transfer | Compute-intensive |

The slide notes that strong WSD systems reach roughly **$80\%$ accuracy** — comparable to **human inter-annotator agreement** — but depend on tagged training data (**Bevilacqua et al., 2021**) **(S9)**.

> [!note] Supplementary — Why human agreement sits near 80% in fine-grained WordNet WSD
> Princeton WordNet makes fine-grained sense distinctions (e.g., closely related shades of verbs such as *run* or *make*). Even trained human lexicographers disagree roughly $15\text{–}20\%$ of the time on fine-grained sense boundaries, placing the practical human agreement ceiling on standard English all-words WSD benchmarks around $\sim 80\%$. Gloss-aware Transformers (such as bi-encoders/cross-encoders matching contextual token embeddings against WordNet gloss embeddings) approach this ceiling while generalizing better to rare or unseen senses than pure per-lemma classifiers.

### 5.2 Historical Evolution of Translation-Based WSD

Slide 10 traces four decades of using translations to perform WSD **(S10)**:

- **1990s · Parallel corpora:** Translations reveal lexical distinctions across languages (different target-language words correspond to distinct source senses) **(S10)**.
- **2000s · Sense projection:** Sense labels are transferred from a resource-rich language to another language through automatic word alignments **(S10)**.
- **2010s · Multilingual WSD:** Shared cross-lingual vector representations improve sense transfer across languages **(S10)**.
- **2020s · Contextual alignment:** Transformer models jointly connect contextualized word tokens and lexical glosses **(S10)**.

### 5.3 Vietnamese WordNet Projects and Coverage Limits

Slide 11 highlights the status and practical bottlenecks of Vietnamese lexical resources **(S11)**:

- **Vietnamese WordNet projects:** Existing Vietnamese WordNet initiatives map local lexical units to **Princeton WordNet** **(S11)**.
- **Varying inventories:** Coverage and sense inventories differ across releases **(S11)**.
- **Residual gaps:** Domain vocabulary and **multiword expressions (MWEs)** remain difficult to cover cleanly **(S11)**.
- **Precision–coverage trade-off:** Relying on **translation-based tagging alone** yields **$81\%$ precision** at only **$25\%$ coverage** (**Hauer & Kondrak, 2021**) **(S11)**.

> [!note] Supplementary — Interpreting the 81% precision / 25% coverage result
> Using our metric identities from Section 4.2, $81\%$ precision at $25\%$ coverage yields a recall of only:
>
> $$\text{Recall} = 0.81 \times 0.25 = 0.2025 \quad (20.25\%)$$
>
> and an $F_1$ score of $\frac{2 \times 0.81 \times 0.2025}{0.81 + 0.2025} \approx 0.324$ ($32.4\%$). Translation-only signals are highly reliable when a clear one-to-one lexical distinction appears in a parallel corpus (hence $81\%$ precision), but three quarters of tokens remain untagged due to polysemy preserved in translation, unaligned words, or missing lexicon entries. Combining translation projection with **English contextual WSD + WordNet glosses** is precisely how the seminar pipeline seeks to push coverage far above $25\%$ while preserving high precision **(S4–S5, S11–S12)**.

## Common misconceptions and important distinctions

- **Translation does not equal full WSD.** Translation resolves *homonymy* when distinct senses map to different English words (*đường* $\rightarrow$ *road* vs. *sugar*), but it does *not* resolve *polysemy* when the English translation itself remains polysemous (*chạy* $\rightarrow$ *run*, which still requires WordNet disambiguation) **(S4)**.
- **High precision alone does not imply a useful tagger.** Reporting $81\%$ precision at $25\%$ coverage (**Hauer & Kondrak, 2021**) means $75\%$ of tokens receive no sense tag at all; both **accuracy/F1** and **coverage** must be tracked **(S8, S11–S12)**.
- **Benchmark numbers from news corpora do not transfer directly to subtitles.** VnCoreNLP tokenization ($97\text{–}98\%$ F1) and POS tagging ($94\text{–}96\%$) are measured on **VLSP 2013 / Penn Treebank** news text; short ($\approx 6$ words), informal OPUS-100 subtitles suffer higher error rates **(S3, S6)**.
- **Final Vietnamese accuracy cannot exceed English WSD accuracy in a pure projection pipeline.** Because translation, tokenization, POS tagging, and alignment each introduce errors before or during sense projection, errors compound multiplicatively across steps **(S7)**.
- **Knowledge-based vs. contextual vs. supervised WSD.** Knowledge-based methods (Lesk, graph) need no tagged corpus and remain transparent; supervised classifiers achieve high accuracy at the cost of labeled sense corpora; contextual gloss-aware Transformers achieve strong transfer but are compute-intensive **(S9)**.

## Summary

- **English provides a practical semantic bridge** for low-resource Vietnamese WSD, bypassing the lack of large Vietnamese sense-annotated corpora **(S3–S4, S12)**.
- **Alignment transfers decisions back to Vietnamese** across a five-step pipeline: **Translate $\rightarrow$ Tokenize $\rightarrow$ POS tag $\rightarrow$ Align $\rightarrow$ Tag** **(S4–S5, S12)**.
- **WordNet separates related senses** (polysemy) after translation separates unrelated homonyms **(S4, S12)**.
- **Evaluation must track accuracy and coverage** on a balanced gold subset, paired with error analysis across translation, alignment, and sense selection **(S7–S8, S11–S12)**.

## Review and potential oral questions

1. **Problem formulation:** Why is supervised Word Sense Disambiguation harder to deploy directly for Vietnamese than for English, and what specific properties of the OPUS-100 dataset make cross-lingual tagging nontrivial?
2. **Homonymy vs. polysemy:** Using *đường* and *chạy* from the seminar, explain why a Vietnamese-to-English translator resolves homonymy but cannot by itself resolve polysemy.
3. **Word segmentation impact:** How does a Vietnamese word-boundary error (e.g., splitting or merging a multi-syllable word) propagate through POS tagging, alignment, and WordNet synset assignment? Illustrate with *cà phê đá*.
4. **POS filtering:** Why does Step 3 (POS tagging and keeping compatible word classes) sit *before* Step 4 (alignment) and Step 5 (WordNet lookup)? Give a concrete failure mode if POS compatibility is ignored.
5. **Alignment comparison & AER:** Contrast classical IBM alignment models with neural contextual alignment (`awesome-align` + sentence context). Why does neural alignment perform better on Vietnamese–English pairs, and what does "$85\text{–}90\%$ AER quality" mean?
6. **Error compounding & domain shift:** Explain the statement *"Errors multiply across steps: final Vietnamese accuracy < English WSD accuracy."* Why are the quoted VLSP 2013 / Penn Treebank scores ($97\text{–}98\%$ tokenization F1, $94\text{–}96\%$ POS accuracy) optimistic for OPUS-100 subtitles?
7. **Sense selection trade-offs:** Compare Most Frequent Sense (MFS), gloss similarity (Lesk), and contextual gloss-aware Transformers in terms of data requirements, interpretability, compute cost, and handling rare senses.
8. **Metrics & coverage trap:** Why is reporting Precision alone misleading for cross-lingual sense taggers? Using Hauer & Kondrak (2021)'s result ($81\%$ precision, $25\%$ coverage), compute Recall and F1, and explain why a gold evaluation set must be balanced.
9. **Historical progression:** Summarize how translation-based WSD evolved from the 1990s to the 2020s, and explain why modern contextual Transformers still plateau near $\sim 80\%$ on standard English WSD benchmarks (Bevilacqua et al., 2021).
10. **Vietnamese WordNet & system improvement:** What are the main limitations of current Vietnamese WordNet resources, and how would you redesign the pipeline (e.g., N-best translations, wider context windows, or MWE handling) to raise both coverage and end-to-end F1 on subtitle text?

> [!question]- Short answers
> 1. **Problem formulation:** Sense-annotated Vietnamese corpora are small and domain-specific **(S3)**, Vietnamese multi-syllable words depend on word segmentation (unlike space-delimited English words) **(S3)**, and OPUS-100's 50,000 EN–VI sentence pairs consist mostly of short ($\approx 6$ words), informal subtitles that omit surrounding discourse context **(S3)**, creating severe translation and sense ambiguity.
> 2. **Homonymy vs. polysemy:** Homonyms are unrelated words sharing a surface form (*đường* = `road` vs. `sugar`); an NMT model uses surrounding words (*nằm bên đường* vs. *uống cà phê đường*) to pick completely different English words, resolving homonymy at Step 1 **(S4)**. Polysemous words share related senses (*chạy* = `run` vs. `run away`); when translated to a polysemous English word like *run*, multiple candidate synsets remain in WordNet, so Step 5 (WordNet disambiguation) is needed to pick the exact synset **(S4)**.
> 3. **Word segmentation impact:** In *Tôi uống cà phê đá*, *cà phê* is a two-syllable noun (*coffee*) and *đá* acts as *ice* (or *cà phê đá* as the multiword expression *iced coffee*). If a segmenter splits *cà* and *phê* or merges *phê đá*, the Vietnamese token unit no longer matches the English alignment unit (*iced coffee*), causing alignment failure (`Coverage` drop) or projecting an unrelated synset **(S3, S11)**.
> 4. **POS filtering:** WordNet partitions synsets by POS (noun, verb, adjective, adverb). Translations frequently shift syntactic structure (e.g., Vietnamese adjective/verb predicates becoming English nouns or participles). Keeping compatible word classes in Step 3 prevents aligning a Vietnamese verb to an English function word or mismatched noun, avoiding invalid WordNet lookups in Step 5 **(S5–S6)**.
> 5. **Alignment comparison & AER:** IBM models rely on surface word co-occurrence and distortion probabilities without deep contextual representations, struggling with non-literal subtitle translations and multiword compounds. Neural alignment (`awesome-align`) extracts alignments from contextualized multilingual Transformer embeddings conditioned on the whole sentence **(S7)**. AER (Alignment Error Rate) measures disagreement between predicted links and gold sure/possible links; $85\text{–}90\%$ alignment quality corresponds to roughly $10\text{–}15\%$ AER.
> 6. **Error compounding & domain shift:** In a sequential pipeline without backtracking, an upstream error in translation, tokenization, POS tagging, or alignment cannot be repaired by the English WSD module, so $P(\text{end-to-end correct}) \le \prod_i p_i < p_{\text{EN-WSD}}$ **(S7)**. News text (VLSP 2013 / Penn Treebank) has formal grammar, standard spelling, and long sentences; OPUS-100 subtitles are $\approx 6$ words long, colloquial, and elliptical, so every component suffers domain degradation **(S3, S6)**.
> 7. **Sense selection trade-offs:** MFS needs no context computation and is a strong baseline for dominant senses, but fails on secondary senses. Lesk gloss similarity is corpus-free and transparent, yet brittle to exact lexical mismatch between context and gloss wording. Gloss-aware Transformers handle paraphrases and achieve strong transfer ($\approx 75\text{–}80\%$ English WSD), at the cost of heavy GPU/compute requirements **(S7–S9)**.
> 8. **Metrics & coverage trap:** A conservative tagger can abstain on all hard tokens to inflate Precision while missing most occurrences. For Hauer & Kondrak (2021), $P = 0.81$ and $\text{Cov} = 0.25$ give $\text{Recall} = 0.81 \times 0.25 = 0.2025$ ($20.25\%$) and $F_1 = \frac{2(0.81)(0.2025)}{0.81 + 0.2025} \approx 0.324$ ($32.4\%$) **(S8, S11)**. A balanced gold sample prevents an over-represented frequent sense (where MFS trivially scores high) from masking failures on rarer senses **(S8)**.
> 9. **Historical progression:** 1990s parallel corpora showed translations expose lexical distinctions $\rightarrow$ 2000s sense projection moved tags across word alignments $\rightarrow$ 2010s multilingual WSD used shared cross-lingual embeddings $\rightarrow$ 2020s contextual alignment uses Transformers to link words and glosses directly **(S10)**. Even top systems plateau around $\sim 80\%$ (Bevilacqua et al., 2021) because fine-grained WordNet sense boundaries exhibit $\sim 80\%$ human inter-annotator agreement **(S9)**.
> 10. **Vietnamese WordNet & system improvement:** Existing Vietnamese WordNet mappings vary in coverage/inventories across releases and struggle with domain terms and MWEs **(S11)**. Practical improvements include: (a) passing $k$-best or multi-sentence context to the NMT translator to reduce subtitle ellipsis ambiguity; (b) incorporating MWE lexicons before alignment; (c) combining translation-based constraints (for high precision) with gloss-aware contextual WSD fallback (for high coverage); and (d) performing stage-wise error analysis (`Translation -> alignment -> sense`) on a balanced gold sample **(S3, S8, S11)**.

## References

- Seminar slides: `Sense Tagger (local teaching source)` (slides 1–12; private course material, not published).
- Bevilacqua, M., Pasini, T., Raganato, A., & Navigli, R. (2021). *Recent trends in word sense disambiguation: A survey*. IJCAI 2021 (cited on **S9**).
- Hauer, B., & Kondrak, G. (2021). Translation-based sense tagging precision/coverage benchmark (cited on **S11**).
- OPUS-100 parallel corpus (EN–VI subtitle pairs cited on **S3**); VnCoreNLP / RDRSegmenter, VLSP 2013, Penn Treebank, `awesome-align`, and Princeton / Vietnamese WordNet (cited on **S6–S7, S11**).

Back to [[Library/natural-language-processing/research-seminars/index|Natural Language Processing Seminar]] | [[Library/natural-language-processing/index|Natural Language Processing]].
