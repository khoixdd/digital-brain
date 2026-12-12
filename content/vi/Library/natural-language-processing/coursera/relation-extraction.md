---
title: Coursera 4.3 — Trích xuất quan hệ (Relation Extraction)
note_id: natural-language-processing-coursera-relation-extraction
lang: vi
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
translation_status: current
source_revision: 79c98e56b4e5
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

> [!info] Cách đọc ghi chú này
> **Nguồn.** Bốn bài trong thư mục Coursera `[4-3]Week 4 - Relation Extraction` (Dan Jurafsky): slide và transcript. **(L3 S6)** = bài 3, slide 6.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại slide và lời giảng. Các khối có tiêu đề **Bổ sung (Supplementary)** thêm phần giải thích và code Python chạy được, không có trong bài giảng.
> **Trạng thái duyệt.** Được tạo từ slide và transcript, chủ sở hữu ghi chú chưa duyệt lại.

## Tổng quan

Trích xuất quan hệ là tác vụ cốt lõi thứ hai của trích xuất thông tin, sau nhận dạng thực thể có tên ([[vi/Library/natural-language-processing/coursera/named-entity-recognition|Coursera 4.2]]). Thư mục này định nghĩa tác vụ và các tập quan hệ được dùng trong thực tế (L1), rồi lần lượt trình bày ba họ bộ trích xuất: mẫu viết tay (L2), bộ phân loại có giám sát với đặc trưng phong phú (L3), và các phương pháp bán giám sát và không giám sát—bootstrapping, giám sát xa (distant supervision) và trích xuất thông tin mở (L4).

**Mục tiêu học tập.** Sau thư mục này, bạn có thể:

- định nghĩa trích xuất quan hệ là trích xuất bộ ba quan hệ, và nêu ví dụ các tập quan hệ (ACE, UMLS, infobox Wikipedia/RDF, WordNet);
- viết các mẫu Hearst cho IS-A và kết hợp mẫu với loại thực thể có tên để trích các quan hệ phong phú hơn;
- mô tả quy trình có giám sát và các loại đặc trưng của nó (từ, loại thực thể, mức đề cập, đường đi cú pháp, gazetteer và từ kích hoạt);
- giải thích bootstrapping (Hearst, DIPRE, Snowball), giám sát xa và trích xuất thông tin mở, và cách đánh giá từng phương pháp.

## 1. Trích xuất quan hệ là gì? (L1)

**Từ quan hệ phức tạp đến bộ ba** (L1 S2). Từ một báo cáo công ty—*"International Business Machines Corporation (IBM or the company) was incorporated in the State of New York on June 16, 1911, as the Computing-Tabulating-Recording Co. (C-T-R)…"*—có thể trích một quan hệ phức tạp **Company-Founding** (Company: IBM; Location: New York; Date: June 16, 1911; Original-Name: Computing-Tabulating-Recording Co.). Các bài giảng tập trung vào tác vụ đơn giản hơn là trích **bộ ba quan hệ (relation triples)**: `Founding-year(IBM, 1911)`, `Founding-location(IBM, New York)`.

**Ví dụ** (L1 S3). Từ đoạn Wikipedia về Đại học Stanford (*"The Leland Stanford Junior University, commonly referred to as Stanford University or Stanford, is an American private research university located in Stanford, California … near Palo Alto, California… Leland Stanford…founded the university in 1891"*):

| Chủ thể | Quan hệ | Đối tượng |
| --- | --- | --- |
| Stanford | EQ | Leland Stanford Junior University |
| Stanford | LOC-IN | California |
| Stanford | IS-A | research university |
| Stanford | LOC-NEAR | Palo Alto |
| Stanford | FOUNDED-IN | 1891 |
| Stanford | FOUNDER | Leland Stanford |

**Vì sao cần trích xuất quan hệ** (L1 S4): để tạo cơ sở tri thức có cấu trúc mới, hữu ích cho mọi ứng dụng; để bổ sung cho các cơ sở hiện có (thêm từ vào từ điển đồng nghĩa WordNet, thêm sự kiện vào FreeBase hay DBPedia); và để hỗ trợ hỏi đáp. Với câu *"The granddaughter of which actor starred in the movie 'E.T.'?"* hệ thống cần `(acted-in ?x "E.T.")(is-a ?y actor)(granddaughter-of ?x ?y)`. Nhưng nên trích những quan hệ nào?

**Các tập quan hệ:**

- **ACE** (Automated Content Extraction, tác vụ Relation Extraction năm 2008; L1 S5–S6): 17 quan hệ nhóm thành 6 lớp.

  | Lớp | Các quan hệ con |
  | --- | --- |
  | PERSON-SOCIAL | Family, Lasting Personal, Business |
  | PHYSICAL | Located, Near |
  | GENERAL AFFILIATION | Citizen-Resident-Ethnicity-Religion, Org-Location-Origin |
  | PART-WHOLE | Subsidiary, Geographical |
  | ORG AFFILIATION | Founder, Ownership, Membership, Sports-Affiliation, Employment, Student-Alum, Investor |
  | ARTIFACT | User-Owner-Inventor-Manufacturer |

  Ví dụ kèm loại đối số (L1 S6): Physical-Located (PER–GPE) *He was in Tennessee*; Part-Whole-Subsidiary (ORG–ORG) *XYZ, the parent company of ABC*; Person-Social-Family (PER–PER) *John's wife Yoko*; Org-AFF-Founder (PER–ORG) *Steve Jobs, co-founder of Apple*.
- **UMLS** (Unified Medical Language System; L1 S7–S8): 134 loại thực thể và 54 quan hệ, ví dụ Injury *disrupts* Physiological Function; Bodily Location *location-of* Biologic Function; Anatomical Structure *part-of* Organism; Pharmacologic Substance *causes* / *treats* Pathological Function. Từ *"Doppler echocardiography can be used to diagnose left anterior descending artery stenosis in patients with type 2 diabetes"* ta được `Echocardiography, Doppler DIAGNOSES Acquired stenosis`.
- **Infobox Wikipedia và cơ sở dữ liệu RDF** (L1 S9–S10): các quan hệ trong infobox như `Stanford state California`; bộ ba RDF *chủ thể vị từ đối tượng* (`Golden Gate Park location San Francisco`, tức `dbpedia:Golden_Gate_Park dbpedia-owl:location dbpedia:San_Francisco`). DBPedia có 1 tỉ bộ ba RDF, 385 triệu từ Wikipedia tiếng Anh; các quan hệ Freebase thường gặp gồm `people/person/nationality`, `people/person/profession`, `location/location/contains`, `people/person/place-of-birth`, `biology/organism_higher_classification`, `film/film/genre`.
- **Quan hệ bản thể học (ontological relations)** (L1 S11), ví dụ từ WordNet: **IS-A (thượng danh — hypernym)**, quan hệ bao hàm giữa các lớp (*Giraffe IS-A ruminant IS-A ungulate IS-A mammal IS-A vertebrate IS-A animal…*), và **instance-of**, giữa một cá thể và một lớp (*San Francisco instance-of city*).

**Cách xây dựng bộ trích xuất quan hệ** (L1 S12):

1. mẫu viết tay;
2. học máy có giám sát;
3. bán giám sát và không giám sát: bootstrapping (dùng hạt giống), giám sát xa, học không giám sát từ web.

## 2. Mẫu viết tay (L2)

**Trực giác của Hearst** (L2 S2–S3; Hearst 1992). *"Agar is a substance prepared from a mixture of red algae, such as Gelidium, for laboratory or industrial use."* *Gelidium* nghĩa là gì? Ta biết nó là một loại tảo đỏ nhờ cụm *red algae, such as Gelidium*.

**Các mẫu của Hearst cho IS-A** (L2 S4–S5), "Automatic Acquisition of Hyponyms":

| Mẫu | Ví dụ xuất hiện |
| --- | --- |
| X and other Y | …temples, treasuries, and other important civic buildings. |
| X or other Y | Bruises, wounds, broken bones or other injuries… |
| Y such as X | The bow lute, such as the Bambara ndang… |
| such Y as X | …such authors as Herrick, Goldsmith, and Shakespeare. |
| Y including X | …common-law countries, including Canada and England… |
| Y, especially X | European countries, especially France, England, and Spain… |

Dạng đầy đủ của mẫu đầu tiên cho phép liệt kê: `Y such as X ((, X)* (, and|or) X)`. Trong mọi trường hợp X là hạ danh (hyponym) còn Y là thượng danh (X IS-A Y).

**Quan hệ phong phú hơn với thực thể có tên** (L2 S6–S9). Quan hệ thường giữ giữa các loại thực thể cụ thể: *located-in* (ORGANIZATION, LOCATION), *founded* (PERSON, ORGANIZATION), *cures* (DRUG, DISEASE). Vì vậy ta bắt đầu từ nhãn thực thể có tên. Nhưng chỉ loại thực thể thì chưa đủ: một DRUG và một DISEASE có thể có quan hệ *cure*, *prevent* hay *cause*; một PERSON và một ORGANIZATION có thể là *founder*, *investor*, *member*, *employee* hay *president* (L2 S7–S8). Do đó các mẫu kết hợp loại thực thể với từ ngữ. Với câu hỏi *ai giữ chức vụ gì ở tổ chức nào?* (L2 S9):

| Mẫu | Ví dụ |
| --- | --- |
| PERSON, POSITION of ORG | *George Marshall, Secretary of State of the United States* |
| PERSON (named\|appointed\|chose\|etc.) PERSON Prep? POSITION | *Truman appointed Marshall Secretary of State* |
| PERSON [be]? (named\|appointed\|etc.) Prep? ORG POSITION | *George Marshall was named US Secretary of State* |

**Ưu và nhược điểm** (L2 S10):

| Ưu điểm | Nhược điểm |
| --- | --- |
| mẫu do người viết thường có **precision cao** | mẫu do người viết thường có **recall thấp** |
| có thể điều chỉnh cho từng miền cụ thể | tốn nhiều công để nghĩ ra mọi mẫu có thể; không muốn làm việc này cho từng quan hệ; ta muốn độ chính xác tốt hơn |

## 3. Trích xuất quan hệ có giám sát (L3)

**Quy trình** (L3 S2):

1. chọn một tập quan hệ cần trích;
2. chọn một tập thực thể có tên liên quan;
3. tìm và gán nhãn dữ liệu: chọn một corpus đại diện, gán nhãn các thực thể có tên, gán nhãn tay các quan hệ giữa chúng, và chia dữ liệu thành tập huấn luyện, phát triển và kiểm thử;
4. huấn luyện một bộ phân loại trên tập huấn luyện.

**Phân loại hai bước** (L3 S3): (1) tìm mọi cặp thực thể có tên, thường trong cùng một câu; (2) quyết định hai thực thể có liên quan không; (3) nếu có, phân loại quan hệ. Bước thêm này giúp huấn luyện nhanh hơn nhờ **loại bỏ phần lớn các cặp** (phần lớn cặp thực thể không có quan hệ) và cho phép mỗi bước dùng **tập đặc trưng riêng** (L3 S3, transcript).

**Tác vụ** (L3 S4–S5) là phân loại quan hệ giữa hai thực thể trong một câu, ví dụ dùng tập quan hệ ACE (17 quan hệ con của 6 quan hệ): trong *"**American Airlines**, a unit of AMR, immediately matched the move, spokesman **Tim Wagner** said."*, quan hệ là EMPLOYMENT, FAMILY, CITIZEN, INVENTOR, SUBSIDIARY, FOUNDER, … hay NIL (không liên quan)?

**Đặc trưng** (L3 S6–S10), với đề cập 1 = *American Airlines* và đề cập 2 = *Tim Wagner*:

| Nhóm | Đặc trưng | Giá trị trong ví dụ |
| --- | --- | --- |
| Từ | từ trung tâm (headword) của M1 và M2, và tổ hợp của chúng | *Airlines*, *Wagner*, *Airlines-Wagner* |
| Từ | túi từ và bigram trong M1 và M2 | {American, Airlines, Tim, Wagner, American Airlines, Tim Wagner} |
| Từ | từ hoặc bigram ở các vị trí cụ thể bên trái và phải của M1/M2 | M2: −1 *spokesman*; M2: +1 *said*; trước M1: không có |
| Từ | túi từ hoặc bigram nằm giữa hai thực thể | {a, AMR, of, immediately, matched, move, spokesman, the, unit} |
| Thực thể | loại thực thể có tên | M1: ORG; M2: PERSON |
| Thực thể | ghép hai loại | ORG-PERSON |
| Thực thể | mức thực thể (NAME, NOMINAL, PRONOUN) | cả hai là NAME (*it* hay *he* sẽ là PRONOUN, *the company* là NOMINAL) |
| Cú pháp | chuỗi cụm cú pháp cơ sở từ cái này đến cái kia | NP NP PP VP NP NP |
| Cú pháp | đường đi thành phần qua cây | NP ↑ NP ↑ S ↑ S ↓ NP |
| Cú pháp | đường đi phụ thuộc | Airlines ←subj matched ←comp said →subj Wagner |
| Từ vựng | danh sách từ kích hoạt, ví dụ từ chỉ quan hệ họ hàng cho family | parent, wife, husband, grandparent (từ WordNet) |
| Từ vựng | gazetteer: danh sách từ địa lý/địa chính trị hữu ích | tên quốc gia, các thực thể con khác |

Transcript lưu ý rằng "gazetteer" được dùng lỏng lẻo cho mọi danh sách dài các danh từ riêng hữu ích: với NER, một danh sách tên người thông dụng là một "gazetteer" hữu ích dù nó không mang tính địa lý.

**Bộ phân loại và đánh giá** (L3 S11–S12). Bộ phân loại nào cũng được—MaxEnt, Naive Bayes, SVM, …—huấn luyện trên tập huấn luyện, tinh chỉnh trên tập dev và kiểm thử trên tập kiểm thử. Việc đánh giá tính, cho mỗi quan hệ,

$$P = \frac{\#\text{ correctly extracted relations}}{\text{total }\#\text{ extracted relations}}, \qquad R = \frac{\#\text{ correctly extracted relations}}{\text{total }\#\text{ gold relations}}, \qquad F_1 = \frac{2PR}{P + R}$$

tức precision là số quan hệ trích đúng chia tổng số quan hệ đã trích, còn recall là số quan hệ trích đúng chia tổng số quan hệ chuẩn.

**Tóm tắt trích xuất có giám sát** (L3 S13): nó có thể đạt **độ chính xác cao nếu có đủ dữ liệu huấn luyện gán nhãn tay và tập kiểm thử đủ giống dữ liệu huấn luyện**; nhưng gán nhãn một tập huấn luyện lớn **rất tốn kém**, và mô hình có giám sát **dễ gãy**, không tổng quát hóa tốt sang thể loại văn bản khác.

## 4. Trích xuất quan hệ bán giám sát và không giám sát (L4)

**Hạt giống** (L4 S2). Khi không có tập huấn luyện, có thể bạn vẫn có vài **bộ hạt giống (seed tuples)** hoặc vài **mẫu có precision cao**. **Bootstrapping** dùng hạt giống để trực tiếp học cách làm đầy một quan hệ.

**Bootstrapping quan hệ** (L4 S3; Hearst 1992). Thu thập một tập cặp hạt giống có quan hệ R, rồi lặp:

1. tìm các câu chứa những cặp này;
2. xem ngữ cảnh giữa hoặc quanh cặp và tổng quát hóa nó thành mẫu;
3. dùng các mẫu để tìm (grep) thêm cặp.

```mermaid
flowchart LR
  S["Seed pairs, e.g. Mark Twain, Elmira"] --> F["Find sentences with the pairs"]
  F --> P["Generalize contexts into patterns"]
  P --> G["Grep the corpus or web with the patterns"]
  G --> N["New pairs"]
  N --> F
```

**Ví dụ** (L4 S4). Từ hạt giống `<Mark Twain, Elmira>` (nơi một tác giả được chôn cất), tìm kiếm thấy *"Mark Twain is buried in Elmira, NY."* → `X is buried in Y`; *"The grave of Mark Twain is in Elmira"* → `The grave of X is in Y`; *"Elmira is Mark Twain's final resting place"* → `Y is X's final resting place`. Dùng các mẫu đó để tìm bộ mới, và lặp lại.

**DIPRE** (L4 S5; Brin 1998) trích các cặp `<author, book>`. Bắt đầu với năm hạt giống (Isaac Asimov – *The Robots of Dawn*; David Brin – *Startide Rising*; James Gleick – *Chaos: Making a New Science*; Charles Dickens – *Great Expectations*; William Shakespeare – *The Comedy of Errors*). Tìm các lần xuất hiện:

- *The Comedy of Errors, by William Shakespeare, was*
- *The Comedy of Errors, by William Shakespeare, is*
- *The Comedy of Errors, one of William Shakespeare's earliest attempts*
- *The Comedy of Errors, one of William Shakespeare's most*

Trích mẫu bằng cách **nhóm theo phần giữa** và lấy **tiền tố/hậu tố chung dài nhất** của văn bản xung quanh: `?x , by ?y ,` và `?x , one of ?y 's`. Rồi lặp lại, tìm các hạt giống mới khớp với mẫu.

**Snowball** (L4 S6; Agichtein và Gravano 2000) là một thuật toán lặp tương tự, ở đây cho ⟨Tổ chức, Địa điểm trụ sở⟩ (Microsoft – Redmond, Exxon – Irving, IBM – Armonk). Nó nhóm các lần xuất hiện có tiền tố, phần giữa và hậu tố tương tự để trích mẫu, nhưng **yêu cầu X và Y là thực thể có tên** và **tính độ tin cậy cho mỗi mẫu**:

- .69 `ORGANIZATION {'s, in, headquarters} LOCATION`
- .75 `LOCATION {in, based} ORGANIZATION`

**Giám sát xa (distant supervision)** (L4 S7–S9; Snow, Jurafsky và Ng 2005; Wu và Weld 2007; Mintz, Bills, Snow và Jurafsky 2009) **kết hợp bootstrapping với học có giám sát**: thay vì năm hạt giống, dùng một **cơ sở dữ liệu lớn** để có một số lượng khổng lồ ví dụ hạt giống, tạo rất nhiều đặc trưng từ tất cả các ví dụ đó, và kết hợp chúng trong một bộ phân loại có giám sát.

- *Giống phân loại có giám sát:* nó dùng một bộ phân loại với rất nhiều đặc trưng, được giám sát bởi tri thức chi tiết do người tạo ra, và không cần mở rộng mẫu theo kiểu lặp.
- *Giống phân loại không giám sát:* nó dùng một lượng rất lớn dữ liệu chưa gán nhãn và không nhạy với vấn đề thể loại của corpus huấn luyện.

Quy trình học mẫu trích xuất (L4 S9):

1. với mỗi quan hệ, ví dụ **Born-In**;
2. với mỗi bộ trong một cơ sở dữ liệu lớn, ví dụ `<Edwin Hubble, Marshfield>`, `<Albert Einstein, Ulm>`;
3. tìm các câu trong một corpus lớn chứa cả hai thực thể: *Hubble was born in Marshfield*; *Einstein, born (1879), Ulm*; *Hubble's birthplace in Marshfield*;
4. trích các đặc trưng thường gặp (cú pháp, từ, …): `PER was born in LOC`, `PER, born (XXXX), LOC`, `PER's birthplace in LOC`;
5. huấn luyện một bộ phân loại có giám sát dùng hàng nghìn mẫu: $P(\text{born-in} \mid f_1, f_2, f_3, \ldots, f_{70000})$.

Transcript bổ sung rằng bộ phân loại cần cả ví dụ âm lẫn ví dụ dương; các ví dụ dương lấy từ các bộ trong cơ sở dữ liệu.

**Trích xuất quan hệ không giám sát: open IE** (L4 S10; Banko, Cafarella, Soderland, Broadhead và Etzioni 2007, hệ thống TextRunner theo transcript) trích quan hệ từ web với **không có dữ liệu huấn luyện và không có danh sách quan hệ**:

1. dùng dữ liệu đã phân tích cú pháp để huấn luyện một bộ phân loại "bộ đáng tin" (trustworthy tuple);
2. trong một lượt duy nhất, trích mọi quan hệ giữa các NP, giữ lại nếu đáng tin;
3. một bộ đánh giá xếp hạng các quan hệ dựa trên độ lặp lại trong văn bản.

Nó cho ra các bộ như `(FCI, specializes in, software development)` và `(Tesla, invented, coil transformer)`.

**Đánh giá trích xuất bán giám sát và không giám sát** (L4 S11). Các phương pháp này trích những quan hệ hoàn toàn mới, nên **không có tập chuẩn**: ta không tính được precision (không biết đầu ra nào đúng) hay recall (không biết đã bỏ sót gì). Thay vào đó ta **chỉ xấp xỉ precision**, bằng cách lấy một mẫu ngẫu nhiên các quan hệ đầu ra và kiểm tra thủ công:

$$\hat{P} = \frac{\#\text{ correctly extracted relations in the sample}}{\text{total }\#\text{ extracted relations in the sample}}$$

Ta cũng có thể tính precision ở các mức recall khác nhau—cho 1,000, 10,000 và 100,000 quan hệ mới đứng đầu, mỗi lần trên một mẫu ngẫu nhiên của tập đó—nhưng **không có cách nào đánh giá recall**.

> [!note] Bổ sung — mối nguy khi lặp
> Bootstrapping đưa chính đầu ra của nó vào lại. Một mẫu quá tổng quát (chẳng hạn `?x , one of ?y 's`, cũng khớp *"Hamlet, one of William Shakespeare's tragedies"*—ở đây đúng, nhưng cũng khớp *"the meeting, one of the committee's worst"*) có thể kéo vào các cặp sai, mà ngữ cảnh của chúng lại sinh ra thêm mẫu sai. Hiện tượng này thường được gọi là **trôi ngữ nghĩa (semantic drift)**. Hai bổ sung của Snowball ở L4 S6—yêu cầu đối số là thực thể có tên và chấm độ tin cậy cho từng mẫu—là những cách phòng chống nó.

## 5. Bổ sung — mẫu Hearst và DIPRE bằng Python

Chương trình áp dụng các phiên bản biểu thức chính quy của mẫu Hearst lên các câu ví dụ từ L2, rồi tái hiện bước DIPRE ở L4 S5: quy nạp mẫu từ bốn lần xuất hiện của *Comedy of Errors* và áp dụng chúng lên một corpus nhỏ tự đặt.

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

Đọc kết quả:

- Mỗi mẫu Hearst cho ra cặp hạ danh–thượng danh như mong đợi. Việc khớp cụm danh từ được làm thô một cách có chủ ý; một hệ thống thật sẽ dùng bộ phân cụm hoặc bộ phân tích cú pháp.
- Các mẫu quy nạp được đúng bằng `?x , by ?y ,` và `?x , one of ?y 's` trên slide.
- Áp dụng lên corpus đồ chơi, chúng tìm được ba cặp ⟨tác giả, sách⟩ mới, sẽ trở thành hạt giống cho lần lặp tiếp theo.

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Trích xuất quan hệ và NER.** NER tìm và xác định loại thực thể; trích xuất quan hệ quyết định quan hệ nào, nếu có, giữ giữa các cặp thực thể. Loại thực thể ràng buộc các quan hệ khả dĩ nhưng không xác định chúng (L2 S6–S8).
- **IS-A và instance-of.** IS-A nối hai lớp (*giraffe* ⊂ *ruminant*); instance-of nối một cá thể với một lớp (*San Francisco* ∈ *city*) (L1 S11).
- **Precision cao, recall thấp.** Mẫu viết tay hiếm khi kích hoạt sai nhưng bỏ sót nhiều cách diễn đạt (L2 S10).
- **Bootstrapping và giám sát xa.** Bootstrapping bắt đầu từ một nhúm hạt giống và lặp để phát triển mẫu; giám sát xa bắt đầu từ cả một cơ sở dữ liệu các bộ và huấn luyện một bộ phân loại có giám sát, không cần lặp (L4 S3, S7–S8).
- **Giám sát xa không phải là giám sát gán nhãn tay.** Nhãn của nó đến tự động từ việc khớp các bộ trong cơ sở dữ liệu với câu; một câu chứa cả hai thực thể không nhất thiết diễn đạt quan hệ đó.
- **Không có recall cho trích xuất mở.** Khi không có tập chuẩn, chỉ đo được precision trên mẫu (có thể ở nhiều kích thước đầu ra) (L4 S11).

## Tóm tắt

- Trích xuất quan hệ lấy ra bộ ba quan hệ (chủ thể, quan hệ, đối tượng) từ văn bản, dùng các tập như 17 quan hệ của ACE, UMLS, infobox Wikipedia/RDF và IS-A của WordNet (L1).
- Mẫu viết tay (mẫu IS-A của Hearst; mẫu trên loại thực thể có tên) chính xác nhưng recall thấp và tốn công (L2).
- Trích xuất có giám sát trước hết lọc các cặp có liên quan, rồi phân loại quan hệ bằng đặc trưng từ, thực thể, cú pháp và gazetteer/từ kích hoạt; nó chính xác trong cùng miền nhưng tốn kém và dễ gãy (L3).
- Các phương pháp bán giám sát khởi động từ hạt giống (Hearst, DIPRE, Snowball) hoặc từ cả một cơ sở dữ liệu (giám sát xa); open IE trích các quan hệ tùy ý mà không cần dữ liệu huấn luyện. Chúng được đánh giá bằng precision trên mẫu, vì không đo được recall (L4).

## Câu hỏi ôn tập

1. Biến câu về việc thành lập IBM thành các bộ ba quan hệ. Vì sao bài giảng ưu tiên bộ ba hơn quan hệ phức tạp?
2. Kể tên sáu lớp quan hệ của ACE và nêu một quan hệ con kèm loại đối số cho hai lớp trong số đó.
3. Viết ba mẫu Hearst và áp dụng một mẫu cho *"Agar is … red algae, such as Gelidium …"*.
4. Vì sao loại thực thể có tên hữu ích nhưng chưa đủ để trích quan hệ?
5. Vì sao trích xuất có giám sát dùng bộ phân loại hai bước? Liệt kê đặc trưng thuộc bốn loại khác nhau cho ví dụ *American Airlines … Tim Wagner*.
6. Mô tả cách DIPRE quy nạp mẫu từ các lần xuất hiện.
7. Giám sát xa kết hợp ý tưởng của học có giám sát và không giám sát như thế nào?
8. Vì sao không tính được recall cho open IE, và đo gì thay thế?

> [!question]- Đáp án ngắn
> 1. `Founding-year(IBM, 1911)`, `Founding-location(IBM, New York)` (cùng tên ban đầu và ngày tháng trong quan hệ phức tạp). Bộ ba là một mục tiêu đơn giản, đồng nhất, phù hợp với các cơ sở dữ liệu quan hệ như RDF.
> 2. PERSON-SOCIAL, PHYSICAL, GENERAL AFFILIATION, PART-WHOLE, ORG AFFILIATION, ARTIFACT; ví dụ Physical-Located (PER–GPE), Org-AFF-Founder (PER–ORG), Part-Whole-Subsidiary (ORG–ORG), Person-Social-Family (PER–PER).
> 3. `Y such as X`, `X or other Y`, `Y including X` (cũng có `such Y as X`, `X and other Y`, `Y, especially X`); *red algae, such as Gelidium* cho Gelidium IS-A red algae.
> 4. Loại thực thể giới hạn các quan hệ có thể có (một người không thể *cure* một bệnh), nhưng nhiều quan hệ có chung cặp loại (thuốc–bệnh: cure, prevent, cause; người–tổ chức: founder, investor, member, employee, president), nên cần các từ nằm giữa và quanh các thực thể.
> 5. Một bộ lọc có/không liên quan nhanh loại bỏ phần lớn các cặp và cho mỗi bộ phân loại dùng đặc trưng riêng. Đặc trưng: từ trung tâm *Airlines*, *Wagner*; các từ giữa hai đề cập; loại thực thể ORG-PERSON và mức thực thể NAME; đường đi cú pháp (chuỗi cụm, đường đi thành phần, đường đi phụ thuộc); từ kích hoạt và gazetteer.
> 6. Tìm các lần xuất hiện của cặp hạt giống, nhóm chúng theo chuỗi nằm giữa hai đối số, lấy hậu tố chung dài nhất của văn bản phía trước và tiền tố chung dài nhất của văn bản phía sau, rồi dùng kết quả làm mẫu để tìm cặp mới.
> 7. Giống học có giám sát, nó huấn luyện một bộ phân loại giàu đặc trưng được giám sát bởi tri thức do người tạo (một cơ sở dữ liệu), không cần phát triển mẫu theo kiểu lặp; giống học không giám sát, nó dùng lượng văn bản chưa gán nhãn khổng lồ và không bị gắn với thể loại của một corpus có nhãn.
> 8. Không có danh sách chuẩn mọi quan hệ trên web, nên không biết các quan hệ bị bỏ sót. Người ta ước lượng precision trên các mẫu ngẫu nhiên của đầu ra, có thể cho 1,000 / 10,000 / 100,000 kết quả đứng đầu.

## Tài liệu tham khảo

- Coursera NLP (Dan Jurafsky), slide Tuần 4.3 `slides_06-06` đến `slides_06-09` và transcript (tài liệu riêng của môn học, không công bố).
- Các công trình được trích trên slide: Hearst (1992), tự động thu nhận hạ danh; Brin (1998), DIPRE; Agichtein và Gravano (2000), Snowball; Snow, Jurafsky và Ng (2005); Wu và Weld (2007); Mintz, Bills, Snow và Jurafsky (2009), giám sát xa; Banko, Cafarella, Soderland, Broadhead và Etzioni (2007), trích xuất thông tin mở.

Quay lại [[vi/Library/natural-language-processing/coursera/index|Natural Language Processing Coursera]] · [[vi/Library/natural-language-processing/index|Natural Language Processing]].
