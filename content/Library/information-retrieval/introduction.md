---
title: Lecture 1 — Introduction to Information Retrieval
note_id: information-retrieval-introduction
lang: en
type: article
order: 10
sources:
  - w1-Introduction (local teaching source) (slides 1–37)
  - Information Retrieval syllabus (local source) (course syllabus, §2–§5, §7)
reading: Manning, Raghavan & Schütze, Introduction to Information Retrieval, Chapter 1
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - information-retrieval
  - introduction
  - lecture
publish: true
subject: information-retrieval
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** Lecture slides `w1-Introduction (local teaching source)` (slides 1–37; slide 5 credits slides 5–37 to Hongning W. @UVa). A reference such as **(S12)** points to slide 12.
> **Original vs. supplementary.** Normal paragraphs and lists restate the lecture content with slide references. Blocks titled **Supplementary** add explanations, textbook context, worked examples, and runnable code that are not on the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Exam focus.** The **Exam focus** section near the end lists what an exam is likely to ask and which ideas are easy to confuse.

## Why this lecture matters

Every day you type a few words into a search box and get, within a second, a short list of pages out of billions. **Information retrieval (IR)** is the field that makes this possible: given a large collection of documents and a short query, find the documents that best satisfy what the person wants, and put the best ones first. This first lecture explains why the problem exists (there is too much information, and most of it is free text rather than tables), where the field came from, what an IR system takes in and gives out, and how IR differs from databases and from natural language processing. Every later lecture of the course fills in one part of the picture drawn here.

In the Information Retrieval syllabus teaching plan (§5), this lecture corresponds to Session **S01: Course Introduction** (inferred from the deck title `w1-Introduction (local teaching source)`) and supports course outcomes G1.1, G1.3, G4.1, and G4.2 (syllabus §3–§4). It introduces what **information retrieval (IR)** is, why it is essential for coping with information overload and unstructured data, how the field evolved from library science and Vannevar Bush's 1945 *memex* to modern web search engines, what core concepts define an IR system, and where IR sits relative to databases (DBs), natural language processing (NLP), machine learning (ML), and related disciplines.

**Learning objectives.** After this lecture you should be able to:

- explain why information retrieval is needed in terms of information overload and the rapid growth of unstructured data;
- trace the major milestones in IR history from Vannevar Bush (1945) through Cranfield, SMART, and TREC to web search engines;
- formulate the typical IR task (document corpus, query string, ranked documents), distinguish lexical gaps from semantic gaps, and explain why relevance is subjective;
- identify the five demands placed on modern search engines and recognize IR applications beyond web search;
- compare IR with database systems (DBs) and natural language processing (NLP), and explain how these fields are converging.

**Roadmap.**

1. Course scope and textbooks (§1).
2. What IR is and why we need it: information overload and unstructured data (§2).
3. A short history, from library catalogs and Bush's memex to web search engines (§3).
4. The core concepts: query, document, relevance, and the typical IR task (§4).
5. What modern search engines must do, and IR beyond web search (§5).
6. How IR relates to databases, NLP and other fields (§6).
7. A tiny search engine in Python (§7, supplementary).

**Before you start:** no earlier lecture is needed. It helps to know what a list, a dictionary (map) and a loop are, for the optional Python example in §7.

## 1. Course scope and textbooks

### 1.1 Course information

Information Retrieval introduces the field of information retrieval and surveys fundamental techniques for handling information (S1–S2; cf. syllabus §2). The lecture lists the following core topics (S2):

- **The Boolean Models**
- **The Vector Space Model:** Term Weighting and Scoring, TF-IDF
- **Index Construction:** Storing and Accessing
- **Documents Categorization and Clustering**
- **Relevance Feedback and Query Expansion**
- **Evaluation in Information Retrieval**
- **Link Analysis** *(optional)*
- **Visual Information Retrieval System** *(Image Retrieval)*

> [!note] Supplementary — alignment with the course syllabus
> The official syllabus (§2–§5) expands on the visual-retrieval and systems aspects of the course, adding dedicated sessions on **web crawling** (S02), **local features** (S05), **bag of visual features** (S06), **image encoding** (S11), **interface design** (S12), **query operations** (S13), and **interactive search** (S14).

### 1.2 Textbooks and references

The primary textbook and supplementary books listed on the slides match syllabus §7 (S3–S4):

- **Primary textbook (S3):** Christopher D. Manning, Prabhakar Raghavan, and Hinrich Schütze, *Introduction to Information Retrieval*, Cambridge University Press, 2008 (online edition: `http://www-nlp.stanford.edu/IR-book/`).
- **Additional textbooks (S4):**
  - Ricardo Baeza-Yates and Berthier Ribeiro-Neto, *Modern Information Retrieval*, Addison-Wesley, 2011.
  - Stefan Büttcher, Charles L. A. Clarke, and Gordon V. Cormack, *Information Retrieval: Implementing and Evaluating Search Engines*, MIT Press, 2010.

## 2. What is information retrieval, and why do we need it?

### 2.1 Defining information retrieval

Slide 5 (credited to Hongning W. @UVa) illustrates a Google search for `"information retrieval"` (`About 11,200,000 results (0.31 seconds)`), highlighting the Wikipedia definition (S5):

> "Information retrieval is the activity of obtaining information resources relevant to an information need from a collection of information resources. Searches can be based on metadata or on full-text indexing." (S5)

> [!note] Supplementary — textbook definition (Manning et al., Ch. 1)
> In *Introduction to Information Retrieval* (§1.1), Manning, Raghavan, and Schütze give a complementary computer-science framing: IR is *"finding material (usually documents) of an unstructured nature (usually text) that satisfies an information need from within large collections (usually stored on computers)."* Both definitions emphasize three ingredients: a **large collection**, an **information need**, and **relevance** rather than exact schema lookup.

### 2.2 Information overload and data scale

Why do we need IR? First, to cope with **information overload** (S6, S12):

> "It refers to the difficulty a person can have understanding an issue and making decisions that can be caused by the presence of too much information." — Wikipedia (S6)

Slides 7–8 illustrate the scale of modern information generation (S7–S8):

- **Every minute on the internet (Domo, *2018 Every Minute of the Day*, S7):** Google conducts **3,877,140** searches; YouTube users watch **4,333,560** videos; Twitter users send **473,400** tweets; Instagram users post **49,380** photos; **12,986,111** text messages are sent; Netflix users stream **97,222** hours of video; The Weather Channel receives **18,055,555** forecast requests; Americans consume **3,138,420 GB** of internet data; and Amazon ships **1,111** packages.
- **Global digital population (We Are Social / Hootsuite, *Digital Around the World in 2020*, Jan 2020, S8):** out of **7.75 billion** total world population (55% urbanisation), there were **5.19 billion** unique mobile phone users (67% penetration), **4.54 billion** internet users (59% penetration), and **3.80 billion** active social media users (49% penetration).

Slide 12 summarizes the takeaway with a photograph of a large multi-story circular library: *"You are here!"* on the ground floor while *"What you want"* sits on a distant upper shelf — IR is an essential tool to deal with information overload (S12).

### 2.3 Dominance of unstructured data

Second, IR is needed to handle **unstructured data** (S9–S11):

- **Structured vs. unstructured data (S9):** While a database system is a good choice for **structured data**, **unstructured data** is far more dominant — including text in Web documents or emails, images, audio, and video — and has **unknown semantic meaning** (S9).
- Slide 9 quotes Merrill Lynch: *"85 percent of all business information exists as unstructured data"* (S9).
- **Growth driven by unstructured data (S10):** A data-growth chart on S10 projects global data volume expanding from **37.4 Exabytes** in 2013 to **125 Exabytes** in 2017. By 2017, **79.2%** is unstructured data (stored via applications and digital archives, growing at **42.5% per year**), compared with **20.8%** structured data (stored in databases and backups, growing at **22.4% per year**) (S10).
- **Types of unstructured information (S11):**
  - Text: Web pages, books, articles, papers, reports, letters, blogs, …
  - Conversational: Emails, tweets, comments, …
  - Graphics & images, presentations
  - Speech & video
  - Maps & satellite imagery
  - Local business information, yellow pages, …

> [!question]- Check yourself — why IR?
> - In one sentence, what is information retrieval? *Finding, in a large collection of mostly unstructured material (usually text), the items that satisfy an information need (S5).*
> - Give the two reasons from the lecture why IR is needed. *Information overload, and the fact that most data is unstructured and grows faster than structured data (S6–S12).*

## 3. History of information retrieval and web search

### 3.1 Conceptual origins and major research milestones

The conceptual vision of IR was popularized in Vannevar Bush's pioneering 1945 article *"As We May Think"* (S13):

- *"Wholly new forms of encyclopedias will appear, ready-made with a mesh of associative trails running through them, ready to be dropped into the memex and there amplified."* $\rightarrow$ foreshadowed the **World Wide Web (WWW)** (S13).
- *"A memex is a device in which an individual stores all his books, records, and communications, and which is mechanized so that it may be consulted with exceeding speed and flexibility."* $\rightarrow$ foreshadowed the **Search engine** (S13).

Slide 14 organizes the field's **major research milestones** into four eras (S14):

| Era | Key milestones |
| --- | --- |
| **Late 1950s–1960s** *(foundation of the field)* | Luhn's work on automatic indexing; Cleverdon's Cranfield evaluation methodology and index experiments; Salton's early work on the SMART system and experiments (S14). |
| **1970s–1980s** *(retrieval models)* | Vector space model; probabilistic models (S14). |
| **1990s** *(model advances and new tasks)* | Language models; TREC evaluation; Web search (S14). |
| **2000s–present** *(Web scale & cross-field links)* | Learning to rank; scalability (e.g., MapReduce); real-time search (S14). |

### 3.2 Web search engines as an industrial catalyst

The World Wide Web unleashed an explosion of published information and served as the primary industrial catalyst driving IR innovation (S15):

- **First web search engine (Sept 2, 1993):** *"Oscar Nierstrasz at the University of Geneva wrote a series of Perl scripts that periodically mirrored these pages and rewrote them into a standard format."* (S15).
- **1994:** **Lycos** (started at Carnegie Mellon University, CMU) was launched and became a major commercial endeavor (S15).
- **Search engine boom:** Magellan, Excite, Infoseek, Inktomi, Northern Light, AltaVista, Yahoo!, Google, and Bing (S15).

Slides 16–18 illustrate the **global search engine market** across regions and years (S16–S18):

- **Europe, August 2020 (StatCounter GlobalStats, S16):** Google **93.24%**, Bing **3.06%**, Yandex RU **1.45%**, Yahoo! **0.84%**, DuckDuckGo **0.54%**, Ecosia **0.31%**.
- **Country-level market shares (StatCounter 2018 map, S17):** Google dominates the Americas, Western Europe, India (**97.35%**), South Korea (**84.41%**), Australia (**93.16%**), and Japan (**70.31%**, with Yahoo! at **24.03%**), whereas regional engines lead in Russia (**Yandex 51.08%** vs. Google 45.27%, Mail.ru 2.12%) and China (**Baidu 70.26%**, Shenma 19%, Haosou 4.26%, Sogou 3.71%).
- **Top search engines in 2019 (FirstSiteGuide map, S18):** shows a similar global distribution across Google, Yandex, Baidu, Shenma, Haosou, Mail.ru, Yahoo!, and Bing.

### 3.3 Retrieval before computers

Before computers, information retrieval relied on physical indexing systems such as **library card catalogs** — rows of wooden drawers containing indexed cards sorted by subject, author, or title to locate books without scanning every shelf (S19).

> [!note] Supplementary — from card catalogs to inverted indexes
> A library card catalog separates **search** from **storage**: instead of walking down every aisle and opening every book (a linear scan), a reader looks up a sorted card that records shelf call numbers. In digital IR, an **inverted index** plays the exact same role on a massive scale, mapping each term to the list of document IDs (postings) in which it appears — the central data structure developed in Lecture 2 and Manning et al., Ch. 1.

## 4. Core concepts and the typical IR task

### 4.1 Three core concepts in IR

Slide 20 identifies three core building blocks of an IR system (S20):

1. **Query representation:** turning the user's query into a form usable for matching while addressing two fundamental challenges:
   - **Lexical gap:** surface word-form mismatches, e.g., *say* vs. *said* (S20).
   - **Semantic gap:** vocabulary mismatches between different expressions of the same intent, e.g., *ranking model* vs. *retrieval method* (S20).
2. **Document representation:** organizing documents in a **specific data structure for efficient access** (such as an inverted index) while also bridging the **lexical gap** and **semantic gap** (S20).
3. **Retrieval model:** algorithms that find the **most relevant** documents for the given information need (S20).

### 4.2 The typical IR task and system flow

Formally, the **typical IR task** is defined as follows (S21):

- **Given:**
  - A corpus of textual natural-language documents.
  - A user query in the form of a textual string.
- **Find:**
  - A **ranked set of documents** that are relevant to the query.

Slide 22 diagrams this end-to-end **IR System** interaction (S22):

```mermaid
flowchart LR
  U["User with information need"] -->|Query String| IR["IR System"]
  C[("Document corpus")] --> IR
  IR --> R["Ranked Documents: 1. Doc1, 2. Doc2, 3. Doc3, ..."]
```

### 4.3 Relevance

Unlike exact record matching, **relevance** is a **subjective judgment** and may depend on several dimensions (S23):

- Being on the **proper subject** (topical relevance).
- Being **timely** (recent information).
- Being **authoritative** (from a trusted source).
- Satisfying the goals of the user and his/her intended use of the information (**information need**) (S23).

> [!note] Supplementary — information need vs. query
> As Manning et al. (Ch. 1) highlight, an **information need** is the underlying topic or problem the user wants to solve, whereas a **query** is merely the imperfect string of keywords the user types to communicate that need to the system. Because relevance is judged against the *information need* rather than the literal *query string*, a system can match every query keyword and still return an irrelevant document (e.g., wrong sense, outdated page, or untrustworthy source).

> [!question]- Check yourself — the IR task
> - What are the input and the output of the typical IR task? *Input: a collection of documents and a query string. Output: a ranked list of relevant documents (S21).*
> - *say* vs *said*, and *ranking model* vs *retrieval method*: which is a lexical gap, which a semantic gap? *The first is lexical (different word forms); the second is semantic (different words, related meaning) (S20).*
> - Why is relevance called subjective? *It depends on the topic, timeliness, authority and the user's own goal (the information need), which differ between users (S23).*

## 5. Modern search engines and IR beyond web search

### 5.1 Evolution of modern search engines

Slides 24–25 contrast early web search interfaces with modern search engines (S24–S25):

- **In old times (S24):** Early portals such as Yahoo! combined manually curated category directories with basic search boxes, and the 1998/1999 Google! Beta interface presented a minimal keyword box and directory links.
- **Modern time (S25):** Using a modern Google search result page for the query `uva` (`About 103,000,000 results (0.65 seconds)`), slide 25 illustrates **five demands** that modern search engines must satisfy simultaneously:
  1. **Demand of understanding:** interpreting terse or ambiguous queries such as `uva` (resolving it to *University of Virginia*, alongside voice-search support).
  2. **Demand of efficiency:** searching massive web corpora in fractions of a second (`0.65 seconds`).
  3. **Demand of accuracy:** ranking the authoritative target page (`The University of Virginia — www.virginia.edu`) first.
  4. **Demand of diversity:** combining heterogeneous result types on one page (web results, image strips for *university of virginia*, news/articles).
  5. **Demand of convenience:** surfacing structured knowledge panels (campus map and directions, founder, founding year 1819, mascot, recent social posts) directly in the results page.

### 5.2 IR is not just about web search

Web search is only one prominent area of IR; information retrieval techniques power many other applications (S26–S30):

| Application area | Slide example | Core IR connection |
| --- | --- | --- |
| **Recommendation** (S26) | Amazon *"Recommended Based on Your Browsing History"* book suggestions (linear algebra textbooks). | Matching user preferences/history (implicit information need) to ranked items. |
| **Question answering** (S27) | WolframAlpha answering *"how to calculate derivative of gamma function"* with $\frac{d}{dx}(\Gamma(x)) = \Gamma(x)\psi^{(0)}(x)$. | Returning direct, precise answers rather than a list of documents. |
| **Text mining** (S28) | Word clouds and probabilistic topic models (D. M. Blei, *Probabilistic Topic Models*, CACM 2012, showing LDA topic assignments and proportions). | Discovering latent topics, themes, and patterns across large text collections. |
| **Online advertising** (S29) | Sponsored ad blocks above and beside organic results for `"health care"` on Google. | Matching and ranking relevant commercial ads against user queries in real time. |
| **Enterprise search** (S30) | Web search + desktop search, illustrated by U.Va.'s *People/Web Search* internal directory and campus search. | Retrieving people, emails, files, and intranet pages across an organization. |

## 6. Related areas and disciplinary boundaries

### 6.1 Interdisciplinary landscape and research venues

Slides 31 and 36 situate **Information Retrieval** at the center of an interdisciplinary map spanned by **Mathematics / Algorithms** on one side and **Applications / Systems** on the other (S31, S36):

```mermaid
flowchart LR
  subgraph MA ["Mathematics & Algorithms"]
    SO["Statistics & Optimization"]
    ML["Machine Learning & Pattern Recognition"]
    NLP["Natural Language Processing"]
    DM["Data Mining"]
  end
  IR(("Information Retrieval"))
  subgraph AS ["Applications & Systems"]
    WA["Web Applications, Bioinformatics, ..."]
    LIS["Library & Info Science"]
    DB["Databases"]
    SE["Software Engineering & Computer Systems"]
  end
  MA --- IR
  IR --- AS
```

Slide 36 (*"What to read?"*) lists the major academic conferences for IR and its neighboring communities (S36):

- **Information Retrieval:** SIGIR, WWW, WSDM, CIKM
- **Machine Learning / Pattern Recognition:** ICML, NIPS (NeurIPS), UAI
- **Natural Language Processing:** ACL, EMNLP, COLING
- **Data Mining:** KDD, ICDM, SDM
- **Databases:** SIGMOD, VLDB, ICDE

### 6.2 IR vs. Databases (DBs)

Slide 32 contrasts traditional IR and database systems, while slide 33 shows how the two fields are converging (S32–S33):

| Dimension | Information Retrieval (S32) | Database Systems (S32) |
| --- | --- | --- |
| **Data type** | Unstructured data | Structured data |
| **Object semantics** | Semantics of objects are subjective | Semantics of each object are well defined |
| **Queries** | Simple keyword queries | Structured query languages (e.g., SQL) |
| **Matching mode** | Relevance-driven retrieval | Exact retrieval |
| **Primary concern** | Effectiveness is the primary issue, though efficiency is also important | Emphasis on efficiency |

**IR and DBs are getting closer (S33):**

- **IR $\Rightarrow$ DBs:** Approximate and full-text search are built into modern databases, e.g., in MySQL (S33):

```sql
SELECT * FROM articles
WHERE MATCH (title,body) AGAINST ('database');
```

- **DBs $\Rightarrow$ IR:** Information extraction converts unstructured text into structured records; semi-structured representations (such as XML data) allow queries combining full-text search with structured constraints (S33).

### 6.3 IR vs. Natural Language Processing (NLP)

Slide 34 compares IR and NLP, and slide 35 highlights their convergence (S34–S35):

| Dimension | Information Retrieval (S34) | Natural Language Processing (S34) |
| --- | --- | --- |
| **Methodology** | Computational approaches | Cognitive, symbolic, and computational approaches |
| **Language analysis** | Statistical (shallow) understanding of language | Semantic (deep) understanding of language |
| **Scale** | Handles large-scale problems | (Often times) small-scale problems |

**IR and NLP are getting closer (S35):**

- **IR $\Rightarrow$ NLP:** Larger data collections and scalable, robust statistical NLP techniques (e.g., translation models) (S35).
- **NLP $\Rightarrow$ IR:** Deep analysis of text documents and queries, and information extraction for structured IR tasks (S35).

### 6.4 Key takeaways from the lecture notes

Slide 37 summarizes the lecture in three points (S37):

- IR originates from **library science** for handling **unstructured data**.
- IR has many important **application areas**, e.g., web search, recommendation, and question answering.
- IR is a highly **interdisciplinary area** connected with DBs, NLP, ML, and HCI.

> [!question]- Check yourself — IR and its neighbours
> - A bank looks up account 12345 with SQL; a student searches "cheap laptop for programming". Which is a database task and which an IR task? *The first is a database task (structured data, exact answer); the second is IR (free text, ranked, relevance-based) (S32–S33).*
> - Name the five demands on a modern search engine. *Understanding, efficiency, accuracy, diversity, convenience (S25).*

## 7. Supplementary — minimal IR pipeline in Python

> [!example] Supplementary — inverted index and ranked retrieval demo
> To make the core concepts from Section 4 concrete, the Python script below builds a small **inverted index** (document representation for fast lookup, S20) over five short documents, applies simple suffix normalization to illustrate bridging a **lexical gap** (`rank` vs. `ranking`, S20), and returns a **ranked list of documents** (S21–S22) scored by term frequency times smoothed inverse document frequency (previewing TF-IDF in Lecture 2). Notice also a limitation of naive normalization: `retrieving` becomes `retriev`, whereas `retrieval` stays `retrieval` — motivating proper stemming/lemmatization and semantic representations.

```python
from collections import defaultdict
import math
import re

DOCS = {
    "Doc1": "Information retrieval systems rank unstructured text documents by relevance.",
    "Doc2": "Relational databases execute exact SQL queries over structured tables.",
    "Doc3": "Modern search engines combine inverted indexes with ranking models.",
    "Doc4": "Natural language processing analyzes deep semantic structure in text.",
    "Doc5": "Retrieving relevant documents requires bridging lexical and semantic gaps.",
}


def normalize(token):
    # Minimal suffix stripping to illustrate bridging a simple lexical gap (e.g., rank/ranking).
    for suffix in ("ing", "es", "s"):
        if len(token) > 4 and token.endswith(suffix):
            return token[: -len(suffix)]
    return token


def tokenize(text):
    return [normalize(w) for w in re.findall(r"[a-z]+", text.lower())]


# Build inverted index: term -> {doc_id: term_frequency}
inverted_index = defaultdict(dict)
for doc_id, text in DOCS.items():
    for term in tokenize(text):
        inverted_index[term][doc_id] = inverted_index[term].get(doc_id, 0) + 1


def search_ranked(query, corpus_size):
    q_terms = tokenize(query)
    scores = defaultdict(float)
    for term in q_terms:
        postings = inverted_index.get(term, {})
        if not postings:
            continue
        idf = math.log((corpus_size + 1) / (len(postings) + 1)) + 1.0
        for doc_id, tf in postings.items():
            scores[doc_id] += tf * idf
    return sorted(scores.items(), key=lambda item: (-item[1], item[0]))


query = "ranking relevant documents"
print("Postings for 'rank':", sorted(inverted_index["rank"].keys()))
print("Query tokens:", tokenize(query))
for rank, (doc_id, score) in enumerate(search_ranked(query, len(DOCS)), start=1):
    print(f"{rank}. {doc_id} (score={score:.3f})")
# Postings for 'rank': ['Doc1', 'Doc3']
# Query tokens: ['rank', 'relevant', 'document']
# 1. Doc5 (score=3.792)
# 2. Doc1 (score=3.386)
# 3. Doc3 (score=1.693)
```

## Exam focus

> [!tip] What an exam is likely to ask
> - **Define IR** and give the two motivations: information overload and unstructured data (S6–S12).
> - **The typical IR task**: inputs (corpus, query), output (ranked documents), and the three core concepts (query representation, document representation, retrieval model) (S20–S21).
> - **Lexical gap vs semantic gap**, with an example of each (S20).
> - **The four factors of relevance** and why relevance is subjective (S23).
> - **The five demands** of a modern search engine (S25) and **IR applications beyond web search** (S26–S30).
> - **IR vs databases** along data, semantics, query language, retrieval mode and main concern; **IR vs NLP** (S32–S35).
> - **Milestones**: Bush's memex (1945), Luhn, Cranfield, SMART, TREC, web search engines (S13–S18).

## Common misconceptions and important distinctions

- **Information retrieval ≠ database querying.** DBs operate on structured data with well-defined schemas and return exact matches to formal queries (e.g., SQL); IR operates mainly on unstructured data with subjective relevance and returns ranked results to keyword or natural-language queries (S9, S32).
- **IR ≠ web search.** Web search is a major industrial catalyst and flagship application, but IR also covers recommendation, question answering, text mining, online advertising, and enterprise/desktop search (S15, S26–S30).
- **Lexical gap ≠ semantic gap.** A **lexical gap** arises from different morphological or surface forms of the same word (e.g., *say* vs. *said*), whereas a **semantic gap** arises when different words or phrases express the same or related meaning (e.g., *ranking model* vs. *retrieval method*) (S20).
- **Query ≠ information need.** The query string is only an approximation of the user's underlying information need; relevance is ultimately a subjective judgment against the user's goal, timeliness, and source authority (S21–S23).
- **Effectiveness vs. efficiency.** In IR, **effectiveness** (finding relevant documents) is the primary issue alongside efficiency, whereas traditional DBs focus primarily on **efficiency** over exact retrieval (S32).

## Summary

- Information retrieval addresses **information overload** and the dominance of **unstructured data** (reported at 85% of business information and growing faster than structured data) (S6–S12).
- Conceptual roots go back to **Vannevar Bush (1945)** (*memex* and associative trails), followed by foundational indexing and evaluation research (Luhn, Cleverdon's Cranfield methodology, Salton's SMART), retrieval models (1970s–1990s), TREC, and commercial web search engines from 1993 onward (S13–S18).
- A typical IR system takes a **document corpus** and a **query string** and outputs **ranked documents** by combining query representation, document representation (data structures for efficient access), and a retrieval model — bridging both **lexical** and **semantic gaps** to satisfy subjective **relevance** (S20–S23).
- Modern search engines face five simultaneous demands (**understanding, efficiency, accuracy, diversity, convenience**), and IR extends across recommendation, QA, text mining, online ads, and enterprise search (S25–S30).
- IR is strongly interdisciplinary, bridging **mathematics/algorithms** (ML, NLP, statistics, data mining) and **applications/systems** (databases, library science, web applications), with IR increasingly converging with both DBs and NLP (S31–S37).

## Key terms

| Term | Plain meaning |
| --- | --- |
| **information retrieval (IR)** | finding the items in a large collection that satisfy an information need |
| **unstructured data** | data without a fixed table layout, such as free text, images, audio |
| **corpus / collection** | the set of documents the system searches |
| **query** | the words the user types to express what they want |
| **information need** | what the user actually wants to know; the query only approximates it |
| **relevance** | how well a document satisfies the information need |
| **ranking** | ordering the results from most to least relevant |
| **lexical gap** | the same meaning written with different word forms (*say* / *said*) |
| **semantic gap** | related meanings expressed with different words |
| **retrieval model** | the rule that scores how well a document matches a query |
| **inverted index** | a table from each word to the documents that contain it (§7) |

## Review questions

1. Give two distinct reasons why information retrieval is necessary in modern computing, citing figures or quotes from the lecture.
2. How did Vannevar Bush's 1945 *"As We May Think"* anticipate both the World Wide Web and modern search engines?
3. Name the three foundational milestones of the late 1950s–1960s listed on slide 14, and name the evaluation benchmark series introduced in the 1990s.
4. Distinguish between the **lexical gap** and the **semantic gap** in query/document representation, using the slide examples.
5. State the inputs and output of the **typical IR task** (S21), and explain four factors that influence **relevance** (S23).
6. List the five demands of a modern search engine illustrated on slide 25 with the query `"uva"`.
7. Give four IR application areas other than general web search mentioned in the lecture.
8. Contrast IR and Database Systems along data type, semantics, query language, retrieval mode, and primary concern; give one example of how IR and DBs are getting closer.
9. Contrast IR and NLP in terms of language understanding and problem scale; give one direction in which each field influences the other.

> [!question]- Short answers
> 1. (a) **Information overload** — too much information makes understanding and decision-making difficult (e.g., 3.88M Google searches and 4.33M YouTube videos watched per minute in 2018; 4.54B internet users in Jan 2020). (b) **Dominance of unstructured data** — "85 percent of all business information exists as unstructured data" (Merrill Lynch), and unstructured data grew at 42.5%/year (reaching 79.2% of 125 Exabytes in 2017) vs. 22.4%/year for structured data.
> 2. Bush's idea of encyclopedias connected by a *"mesh of associative trails"* anticipated the hyperlinked **WWW**, while the *memex* — a mechanized personal store consulted with *"exceeding speed and flexibility"* — anticipated the **search engine**.
> 3. Late 1950s–1960s: Luhn's automatic indexing, Cleverdon's Cranfield evaluation methodology and index experiments, and Salton's SMART system/experiments. 1990s benchmark: **TREC** evaluation.
> 4. **Lexical gap** is a mismatch in surface word forms (e.g., *say* vs. *said*); **semantic gap** is a mismatch between different terms expressing related concepts (e.g., *ranking model* vs. *retrieval method*).
> 5. Given a corpus of textual natural-language documents and a textual query string, find a **ranked set of relevant documents**. Relevance is subjective and depends on: (1) proper subject, (2) timeliness, (3) authoritativeness, and (4) satisfying the user's goals and intended use (**information need**).
> 6. Demand of **understanding**, **efficiency**, **accuracy**, **diversity**, and **convenience**.
> 7. Any four of: **recommendation**, **question answering**, **text mining**, **online advertising**, and **enterprise search** (web + desktop search).
> 8. IR: unstructured data, subjective semantics, simple keyword queries, relevance-driven, effectiveness primary; DBs: structured data, well-defined semantics, SQL, exact retrieval, efficiency primary. Convergence example: MySQL full-text `MATCH (title,body) AGAINST ('database')` (IR $\Rightarrow$ DBs), or information extraction / XML semi-structured search (DBs $\Rightarrow$ IR).
> 9. IR uses statistical (shallow) language understanding on large-scale problems; NLP uses cognitive/symbolic/computational deep semantic understanding often on smaller-scale problems. IR $\Rightarrow$ NLP brings larger data collections and scalable techniques (e.g., translation models); NLP $\Rightarrow$ IR brings deep document/query analysis and information extraction for structured IR tasks.

## References

- Lecture slides: `w1-Introduction (local teaching source)` (slides 1–37; slide credit on S5 to Hongning W. @UVa), Information Retrieval Introduction to Information Retrieval (private course material, not published).
- Information Retrieval syllabus: `Information Retrieval syllabus (local source)`, §2–§5 and §7 (private).
- Christopher D. Manning, Prabhakar Raghavan, and Hinrich Schütze, *Introduction to Information Retrieval*, Cambridge University Press, 2008 — Chapter 1 (overview and definitions).
- Additional course textbooks listed on S4 and syllabus §7: Ricardo Baeza-Yates and Berthier Ribeiro-Neto, *Modern Information Retrieval*, Addison-Wesley, 2011; Stefan Büttcher, Charles L. A. Clarke, and Gordon V. Cormack, *Information Retrieval: Implementing and Evaluating Search Engines*, MIT Press, 2010.

Course: [[Library/information-retrieval/index|Information Retrieval]]
