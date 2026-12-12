---
title: Coursera 5.2 — Gán nhãn từ loại (Part-of-Speech Tagging)
note_id: natural-language-processing-coursera-pos-tagging
lang: vi
type: article
order: 52
sources:
  - slides 05-05-Pos Tagging Intro (local teaching source) (L1, slides 1–10) & transcript
  - slides 05-06-Pos Tagging Models (local teaching source) (L2, slides 1–8) & transcript
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 6d7928042fc2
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

> [!info] Cách đọc ghi chú này
> **Nguồn.** Hai bài trong thư mục Coursera `[5-2]Week 5 - POS Tagging` (Christopher Manning): slide và transcript. **(L2 S4)** = bài 2, slide 4.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại slide và lời giảng. Các khối có tiêu đề **Bổ sung (Supplementary)** thêm phần giải thích và code Python chạy được, không có trong bài giảng.
> **Trạng thái duyệt.** Được tạo từ slide và transcript, chủ sở hữu ghi chú chưa duyệt lại.

## Tổng quan

Gán nhãn từ loại (part-of-speech tagging, POS tagging) gán cho mỗi từ phạm trù từ vựng của nó trong ngữ cảnh. Bài thứ nhất giới thiệu từ loại, lớp mở và lớp đóng, bộ nhãn Penn Treebank, công dụng của việc gán nhãn, độ chính xác và baseline của nó, và vì sao nó khó (L1). Bài thứ hai xem lại gán nhãn như một bài toán gán nhãn chuỗi và cho thấy đặc trưng nào quan trọng: đặc trưng phong phú bên trong từ và từ lân cận chiếm phần lớn độ chính xác, còn thông tin chuỗi đóng góp ít đến bất ngờ (L2). Nó áp dụng các MEMM của [[vi/Library/natural-language-processing/coursera/named-entity-recognition|Coursera 4.2]].

**Mục tiêu học tập.** Sau thư mục này, bạn có thể:

- giải thích từ loại, lớp mở và lớp đóng, và tác vụ gán nhãn từ loại;
- nêu độ chính xác điển hình, baseline nhãn thường gặp nhất và vì sao baseline đã cao;
- giải thích vì sao gán nhãn khó (các từ thông dụng nhập nhằng) bằng ví dụ;
- liệt kê các đặc trưng hữu ích cho bộ gán nhãn (từ, dạng chữ thường, tiền tố, hậu tố, chữ hoa, hình dạng từ, từ lân cận);
- so sánh độ chính xác của baseline, HMM, maxent, MEMM và bộ gán nhãn hai chiều, và giải thích vì sao thông tin chuỗi đóng góp ít.

## 1. Từ loại (L1)

**Lịch sử** (L1 S2). Ở phương Tây, ý tưởng về từ loại có lẽ bắt đầu từ Aristotle (384–322 TCN). Chúng còn được gọi là phạm trù từ vựng, lớp từ, "nhãn (tags)" hay POS. Ý tưởng có **8 từ loại** đến từ Dionysius Thrax ở Alexandria (khoảng 100 TCN), nhưng tám loại của ông không hoàn toàn giống ngày nay:

| Thrax | Ngữ pháp nhà trường |
| --- | --- |
| noun, verb, article, adverb, preposition, conjunction, participle, pronoun | noun, verb, adjective, adverb, preposition, conjunction, pronoun, interjection |

Transcript lưu ý rằng Thrax làm việc với tiếng Hy Lạp cổ, nơi tính từ hành xử rất giống danh từ, nên ông không có lớp tính từ nhưng có phân từ và mạo từ; mạo từ luôn gây tranh cãi, vì chúng hành xử khác tính từ thông thường (*large green leather couch* nhưng không có \**the a book*).

**Các lớp chi tiết hơn** (L1 S3). NLP phân biệt nhiều phạm trù hơn nhiều:

- **Từ thuộc lớp mở (từ vựng):** danh từ (riêng: *IBM*, *Italy*; chung: *cat / cats*, *snow*), động từ (chính: *see*, *registered*), tính từ (*old older oldest*), trạng từ (*slowly*), số (*122,312*, *one*), …
- **Từ thuộc lớp đóng (chức năng):** từ hạn định (*the*, *some*), liên từ (*and*, *or*), đại từ (*he*, *its*), động từ khuyết thiếu (*can*, *had*), giới từ (*to*, *with*), tiểu từ (*off*, *up*), thán từ (*Ow*, *Eh*), …

**Mở và đóng** (L1 S4). Các lớp đóng—từ hạn định (*a, an, the*), đại từ (*she, he, I*), giới từ (*on, under, over, near, by*, …)—được gọi là "đóng" vì chúng có một tập thành viên nhỏ và hiếm khi có thêm thành viên mới. Các lớp mở—danh từ, động từ, tính từ, trạng từ—có số thành viên khổng lồ và dễ dàng có thêm thành viên mới (ví dụ trong transcript: *SSH* trở thành danh từ rồi động từ, *I SSHed into my server*).

## 2. Tác vụ gán nhãn từ loại (L1)

**Nhập nhằng** (L1 S5). Từ thường có nhiều hơn một từ loại. *back*:

| Cụm từ | Nhãn |
| --- | --- |
| The **back** door | JJ |
| On my **back** | NN |
| Win the voters **back** | RB |
| Promised to **back** the bill | VB |

Bài toán gán nhãn từ loại là **xác định nhãn từ loại cho một lần xuất hiện cụ thể của một từ** (L1 S5).

**Đầu vào và đầu ra** (L1 S6), với nhãn Penn Treebank:

| | Plays | well | with | others |
| --- | --- | --- | --- | --- |
| Nhập nhằng | NNS/VBZ | UH/JJ/NN/RB | IN | NNS |
| Đầu ra | VBZ | RB | IN | NNS |

Bộ nhãn Penn Treebank có **45 nhãn**, bao gồm các lớp từ và dấu câu; các bộ nhãn trong NLP thường có khoảng 12 đến 100 nhãn (transcript).

**Công dụng** (L1 S6):

- chuyển văn bản thành giọng nói (đọc *lead* thế nào? như động từ hay danh từ);
- viết biểu thức chính quy trên đầu ra, như `(Det) Adj* N+`, để tìm các cụm như cụm danh từ cơ sở;
- làm đầu vào cho, hoặc tăng tốc, một bộ phân tích cú pháp đầy đủ;
- lùi về nhãn khi một từ hiếm gặp trong các tác vụ khác.

**Hiệu năng** (L1 S7). Độ chính xác nhãn hiện khoảng **97%**, nhưng **baseline đã là 90%**. Baseline là "phương pháp ngớ ngẩn nhất có thể":

- gán cho mỗi từ nhãn thường gặp nhất của nó;
- gán từ chưa biết là danh từ.

Gán nhãn một phần là dễ vì nhiều từ không nhập nhằng, và ta được tính điểm cho chúng (*the*, *a*, …) và cho cả dấu câu.

**Các trường hợp khó** (L1 S8). Quyết định đúng từ loại có thể khó ngay cả với con người. Xét *around*:

- *Mrs/NNP Shaefer/NNP never/RB got/VBD **around/RP** to/TO joining/VBG*—một tiểu từ;
- *All/DT we/PRP gotta/VBN do/VB is/VBZ go/VB **around/IN** the/DT corner/NN*—một giới từ;
- *Chateau/NNP Petrus/NNP costs/VBZ **around/RB** 250/CD*—một trạng từ bổ nghĩa cho con số.

**Khó đến mức nào?** (L1 S9). Khoảng **11% loại từ (word types)** trong corpus Brown là nhập nhằng, nhưng chúng thường là những từ rất thông dụng, ví dụ *that*:

- *I know **that** he is honest* = IN
- *Yes, **that** play was nice* = DT
- *You can't go **that** far* = RB

Vì vậy **40% lượt từ (word tokens)** là nhập nhằng.

## 3. Đặc trưng và mô hình cho gán nhãn từ loại (L2)

**Nguồn thông tin** (L2 S2):

- **Hiểu biết về các từ lân cận.** Trong *Bill saw that man yesterday*, mỗi từ có các nhãn ứng viên (Bill NNP/VB, saw NN/VB(D), that DT/IN, man NN/VB, yesterday NN), và một số chuỗi là không thể (từ hạn định *that* đứng trước một động từ).
- **Hiểu biết về xác suất của từ.** *man* hiếm khi được dùng như động từ.

**Nguồn sau tỏ ra hữu ích nhất, nhưng nguồn trước cũng giúp ích.** Các công trình ban đầu cho rằng ngữ cảnh chuỗi là bằng chứng chính; hóa ra thống kê từ–nhãn mới là nguồn lớn nhất (transcript).

**Một bộ gán nhãn dựa trên đặc trưng** (L2 S3). Chỉ nhìn vào bản thân từ đã có thể làm tốt đến bất ngờ:

| Đặc trưng | Ví dụ |
| --- | --- |
| Từ | *the* → DT |
| Từ viết thường | *Importantly* → *importantly* → RB |
| Tiền tố | *unfathomable*: *un-* → JJ |
| Hậu tố | *Importantly*: *-ly* → RB |
| Chữ hoa | *Meridian*: CAP → NNP |
| Hình dạng từ | *35-year*: `d-x` → JJ |

Sau đó xây một mô hình maxent (hoặc mô hình khác) để dự đoán nhãn. **Maxent $P(t \mid w)$** chỉ với các đặc trưng này đạt **93.7% tổng thể / 82.6% trên từ chưa biết** (L2 S3). Hình dạng từ ở đây gộp các chuỗi ký tự liên tiếp cùng loại: chữ số → `d`, rồi dấu gạch nối, rồi chữ thường → `x` (transcript).

**Độ chính xác** (L2 S4), tổng thể / từ chưa biết:

| Mô hình | Tổng thể | Từ chưa biết |
| --- | --- | --- |
| Nhãn thường gặp nhất | ~90% | ~50% |
| HMM trigram | ~95% | ~55% |
| Maxent $P(t \mid w)$ | 93.7% | 82.6% |
| TnT (HMM++) | 96.2% | 86.0% |
| Bộ gán nhãn MEMM | 96.9% | 86.9% |
| Phụ thuộc hai chiều | 97.2% | 90.0% |
| Cận trên (mức đồng thuận của người) | ~98% | |

Phần lớn lỗi nằm ở từ chưa biết. Trần ~98% tồn tại vì chính con người cũng bất đồng ở một số trường hợp và tập chuẩn có lỗi (transcript). Transcript mô tả TnT là một bộ gán nhãn HMM có thêm ý tưởng dựa trên đặc trưng cho từ chưa biết, và mô hình hai chiều là bộ gán nhãn giống MEMM của Stanford cho phép phụ thuộc theo cả hai hướng.

**Cải thiện kết quả có giám sát: xây đặc trưng tốt hơn** (L2 S5). Xem các lỗi và thêm đặc trưng có thể phát hiện chúng:

- *They left **as** soon as he arrived.* Bộ gán nhãn chọn IN cho *as* đầu tiên; đúng ra phải là RB (bổ nghĩa cho *soon*). Cách sửa: một đặc trưng nhìn vào **từ tiếp theo**.
- ***Intrinsic** flaws remained undetected.* Bộ gán nhãn chọn NNP cho *Intrinsic* viết hoa ở đầu câu; đúng ra phải là JJ. Cách sửa: nối từ viết hoa với dạng **viết thường** của nó, vốn đã được thấy là tính từ khi huấn luyện.

Cả hai cách sửa đều không dùng thông tin chuỗi (nhãn) (transcript).

**Gán nhãn không dùng thông tin chuỗi** (L2 S6):

| Mô hình | Số đặc trưng | Token | Từ chưa biết | Câu |
| --- | --- | --- | --- | --- |
| Baseline ($t_0$ từ $w_0$) | 56,805 | 93.69% | 82.61% | 26.74% |
| 3Words ($t_0$ từ $w_{-1}, w_0, w_1$) | 239,767 | 96.57% | 86.78% | 48.27% |

**Chỉ dùng các từ, trong một bộ phân loại thông thường, đã tốt ngang một mô hình chuỗi cơ bản (HMM hay phân biệt)!** Bộ phân loại 3Words gần tốt bằng MEMM (96.9 / 86.9) (L2 S6, transcript). Độ chính xác câu là tỉ lệ câu được gán nhãn đúng hoàn toàn.

**Tóm tắt về gán nhãn từ loại** (L2 S7):

- Với gán nhãn, chỉ việc chuyển từ mô hình sinh sang mô hình phân biệt tự nó không mang lại cải thiện lớn.
- Ta được lợi từ các mô hình có thể dùng **các đặc trưng chồng lấp của quan sát**, như chính tả và phân tích hậu tố.
- MEMM tích hợp được các đặc trưng quan sát phong phú, nhưng có thể chịu ảnh hưởng nặng từ giả định độc lập với các quan sát **phía sau**; thêm phụ thuộc vào các từ phía sau giảm nhẹ điều này.
- Sức mạnh bổ sung này (của các mô hình MEMM, CRF và perceptron) cải thiện độ chính xác.
- Độ chính xác cao hơn của mô hình phân biệt phải trả giá bằng **huấn luyện chậm hơn nhiều** (tối ưu số thay vì đếm; transcript).

> [!note] Bổ sung — đọc kết quả của 3Words
> Mô hình 3Words không dùng đặc trưng nhãn nào, nên các quyết định của nó độc lập với nhau. Việc nó gần bằng MEMM cho thấy, với gán nhãn từ loại tiếng Anh, phần lớn ngữ cảnh hữu ích nằm ở các *từ* lân cận, không phải các *nhãn* lân cận. Đặc trưng chuỗi nhãn vẫn thêm được một phần nhỏ điểm—và mô hình hai chiều, cho phép ngữ cảnh phía sau ảnh hưởng tới các quyết định phía trước, thêm được nhiều hơn.

## 4. Bổ sung — bộ gán nhãn baseline và đặc trưng của từ bằng Python

Chương trình cài đặt baseline của L1 S7 (nhãn thường gặp nhất; từ chưa biết → NN) trên một tập huấn luyện rất nhỏ xây từ các ví dụ *back*, và các đặc trưng bên trong từ của L2 S3, kể cả hình dạng từ đã gộp.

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

Đọc kết quả:

- Baseline gán đúng *They*, *the* và *bill* nhưng gán *back* là NN (nhãn thường gặp nhất của nó khi huấn luyện) ở chỗ cần động từ, và từ chưa biết *Plays* là NN trong khi đúng là VBZ—hai nguồn lỗi điển hình: từ thông dụng nhập nhằng và từ chưa biết.
- Các đặc trưng cho thấy vì sao *Importantly* (dạng viết thường, hậu tố *-ly*), *unfathomable* (tiền tố *un-*), *Meridian* (viết hoa) và *35-year* (hình dạng `d-x`) có thể được gán nhãn mà không cần ngữ cảnh.

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **97% không phải là "gần như đã giải xong".** Baseline nhãn thường gặp nhất đã đạt 90%, và khoảng 40% token là nhập nhằng; độ chính xác theo câu thấp hơn nhiều (48% với 3Words) (L1 S7, S9; L2 S6).
- **Loại từ và lượt từ.** Chỉ ~11% loại từ là nhập nhằng, nhưng chúng là những từ thông dụng, nên ~40% token là nhập nhằng (L1 S9).
- **Thông tin chuỗi không phải nguồn chính.** Thống kê từ–nhãn và đặc trưng của từ lân cận làm phần lớn công việc (L2 S2, S6).
- **Phân biệt ≠ tự động tốt hơn.** Mức tăng đến từ các đặc trưng chồng lấp phong phú, không phải từ bản thân việc chuyển từ sinh sang phân biệt (L2 S7).
- **Hai cách "hình dạng từ" khác nhau.** Bài NER (4.2) giữ hai ký tự đầu và hai ký tự cuối; ví dụ bộ gán nhãn ở đây gộp các chuỗi ký tự cùng loại (*35-year* → `d-x`). Cả hai đều là cách hợp lệ để xây lớp tương đương.

## Tóm tắt

- Từ loại là các phạm trù từ vựng; các bộ nhãn NLP (Penn Treebank: 45 nhãn) phân biệt nhiều hơn tám loại truyền thống, chia thành lớp mở và lớp đóng (L1 S2–S4).
- Gán nhãn từ loại xác định nhãn của mỗi lần xuất hiện của từ trong ngữ cảnh; nó được dùng cho chuyển văn bản thành giọng nói, tìm cụm từ nông, phân tích cú pháp và lùi về nhãn (L1 S5–S6).
- Độ chính xác khoảng 97% so với baseline 90%; độ khó đến từ các từ thông dụng nhập nhằng (L1 S7–S9).
- Đặc trưng phong phú của từ (viết thường, phụ tố, chữ hoa, hình dạng) và các từ lân cận cho phần lớn độ chính xác; MEMM và mô hình hai chiều đạt 96.9–97.2%, gần trần ~98% của con người, với cái giá là huấn luyện chậm hơn (L2 S2–S7).

## Câu hỏi ôn tập

1. Tám từ loại của Thrax khác tám từ loại trong ngữ pháp nhà trường ở điểm nào?
2. Vì sao từ hạn định và đại từ được gọi là lớp đóng? Cho một ví dụ về một lớp mở có thêm thành viên.
3. Gán nhãn *back* trong bốn cụm từ khác nhau.
4. Bộ gán nhãn baseline là gì, và vì sao nó đã đạt khoảng 90%?
5. Vì sao 11% loại từ nhập nhằng có thể tạo ra 40% token nhập nhằng?
6. Kể năm đặc trưng bên trong từ cho bộ gán nhãn và điều mỗi đặc trưng gợi ý.
7. So sánh giữa bộ phân loại Baseline và 3Words cho thấy điều gì?
8. Hai lỗi nào ở L2 S5 có thể sửa bằng đặc trưng tốt hơn, và sửa như thế nào?

> [!question]- Đáp án ngắn
> 1. Thrax có mạo từ và phân từ nhưng không có tính từ hay thán từ; danh sách nhà trường có tính từ và thán từ thay vào đó.
> 2. Chúng có tập thành viên nhỏ, cố định, hiếm khi thay đổi. *SSH* gia nhập lớp mở như một danh từ rồi một động từ.
> 3. *The back door* JJ; *on my back* NN; *win the voters back* RB; *promised to back the bill* VB.
> 4. Gán cho mỗi từ nhãn thường gặp nhất của nó khi huấn luyện và gán từ chưa biết là danh từ. Nhiều từ không nhập nhằng, và các từ chức năng thông dụng cùng dấu câu đều được tính là token.
> 5. Các loại từ nhập nhằng là những từ rất thông dụng (*that*, *back*, *around*), nên chúng chiếm một phần lớn văn bản.
> 6. Dạng viết thường (nối *Importantly* với *importantly*), tiền tố (*un-* → JJ), hậu tố (*-ly* → RB), chữ hoa (→ NNP), hình dạng từ (*35-year* → `d-x` → JJ); cùng bản thân từ.
> 7. Thêm từ trước và từ sau làm đặc trưng (không có nhãn) nâng độ chính xác từ 93.69% lên 96.57% (từ chưa biết 86.78%), gần bằng một mô hình chuỗi MEMM.
> 8. *as* trong *as soon as* (IN → RB): thêm đặc trưng từ tiếp theo. *Intrinsic* ở đầu câu (NNP → JJ): thêm đặc trưng từ viết thường.

## Tài liệu tham khảo

- Coursera NLP (Christopher Manning), slide Tuần 5.2 `slides 05-05-Pos Tagging Intro (local teaching source)`, `slides 05-06-Pos Tagging Models (local teaching source)` và transcript (tài liệu riêng của môn học, không công bố).

Quay lại [[vi/Library/natural-language-processing/coursera/index|Natural Language Processing Coursera]] · [[vi/Library/natural-language-processing/index|Natural Language Processing]].
