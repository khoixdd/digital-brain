---
title: Coursera 5.3 — Nhập môn phân tích cú pháp (Introduction to Parsing)
note_id: natural-language-processing-coursera-parsing-introduction
lang: vi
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
translation_status: current
source_revision: 5e00ce304512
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

> [!info] Cách đọc ghi chú này
> **Nguồn.** Ba bài trong thư mục Coursera `[5-3]Week 5 - Parsing Introduction` (Christopher Manning): slide và transcript. **(L3 S4)** = bài 3, slide 4.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại slide và lời giảng. Các khối có tiêu đề **Bổ sung (Supplementary)** thêm phần giải thích và code Python chạy được, không có trong bài giảng.
> **Trạng thái duyệt.** Được tạo từ slide và transcript, chủ sở hữu ghi chú chưa duyệt lại.

## Tổng quan

Thư mục ngắn này mở đầu các tuần về phân tích cú pháp (parsing). Nó trình bày hai cách nhìn cấu trúc cú pháp, thành phần (constituency) và phụ thuộc (dependency) (L1); giải thích vì sao phân tích cú pháp chuyển từ văn phạm viết tay sang ngân hàng cây (treebank) và thống kê (L2); và cho thấy số lượng khổng lồ các cây phân tích đến từ đâu—nhập nhằng về chỗ gắn, được đếm bằng số Catalan—cùng hai vấn đề mà điều này gây ra: lặp lại công việc và chọn đúng cây phân tích (L3). Các thư mục tiếp theo (6.1–6.3) giải quyết các vấn đề đó bằng PCFG, từ vựng hóa và bộ phân tích phụ thuộc.

**Mục tiêu học tập.** Sau thư mục này, bạn có thể:

- mô tả cấu trúc thành phần (cấu trúc cụm) và cấu trúc phụ thuộc, và nêu các phép thử để nhận ra thành phần;
- giải thích vì sao phân tích cú pháp dựa trên văn phạm cổ điển thất bại và ngân hàng cây mang lại điều gì;
- đếm số cây phân tích sinh ra do nhập nhằng gắn cụm giới từ và liên hệ chúng với số Catalan;
- nêu hai vấn đề mà nhập nhằng theo hàm mũ gây ra cho bộ phân tích và cách thống kê giúp giải quyết vấn đề thứ hai.

## 1. Hai cách nhìn cấu trúc cú pháp (L1)

**Thành phần (cấu trúc cụm — phrase structure)** (L1 S2–S3) tổ chức các từ thành **các thành phần lồng nhau**. Làm sao biết đâu là một thành phần? (Các nhà ngôn ngữ học vẫn tranh luận về một số trường hợp.)

- **Phân bố:** một thành phần hành xử như một khối có thể xuất hiện ở các vị trí khác nhau:
  - *John talked [to the children] [about drugs].*
  - *John talked [about drugs] [to the children].*
  - \**John talked drugs to the children about*—tách rời các cụm thì sai ngữ pháp.
- **Thay thế/mở rộng/đại từ thay thế (pro-forms):** *I sat [on the box / right on top of the box / there].*
- Các phép thử khác: kết hợp đẳng lập, cấu trúc bên trong đều đặn, không chen vào được, đứng riêng như một mảnh, ngữ nghĩa, …

**Một cây trong ngân hàng cây** (L1 S4). Slide cho một cây đầy đủ kiểu Penn Treebank cho *Analysts said Mr. Stronach wants to resume a more influential role in running the company*, với nhãn cụm (S, NP-SBJ, VP, SBAR, NP, PP-LOC, S-NOM, ADJP), nhãn từ loại (NNS, VBD, NNP, VBZ, TO, VB, DT, RBR, JJ, NN, IN, VBG) và các phần tử rỗng (-NONE-, vết như \*-1).

**Cấu trúc cụm có trung tâm** (L1 S5). Mỗi loại cụm có một trung tâm (head) thuộc một phạm trù đặc trưng:

- VP → … VB\* …
- NP → … NN\* …
- ADJP → … JJ\* …
- ADVP → … RB\* …
- SBAR(Q) → S|SINV|SQ → … NP VP …
- cùng các loại cụm phụ: QP (cụm lượng từ trong NP), CONJP (cấu trúc nhiều từ: *as well as*), INTJ (thán từ), …

**Cấu trúc phụ thuộc** (L1 S6–S7) cho thấy **từ nào phụ thuộc vào (bổ nghĩa cho hoặc là đối số của) từ nào**. Với *The boy put the tortoise on the rug*:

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

*put* là gốc; *boy* (chủ ngữ), *tortoise* (tân ngữ) và *on* (cụm chỉ nơi chốn) phụ thuộc vào nó; mỗi *the* phụ thuộc vào danh từ của nó, và *rug* phụ thuộc vào *on*.

> [!note] Bổ sung — hai cách nhìn có liên hệ với nhau
> Trong một cây cấu trúc cụm có trung tâm, mỗi cụm có một từ trung tâm; nối từ trung tâm của mỗi thành phần không phải trung tâm với từ trung tâm của cụm chứa nó sẽ biến cây thành phần thành cây phụ thuộc. Coursera 6.2 (phân tích cú pháp từ vựng hóa) dùng các từ trung tâm đúng theo cách này.

## 2. Phân tích cú pháp: sự trỗi dậy của dữ liệu và thống kê (L2)

**Phân tích cú pháp NLP trước 1990 ("cổ điển")** (L2 S2). Các nhà nghiên cứu viết một văn phạm ký hiệu (một CFG hoặc thường là thứ phong phú hơn) và một từ điển, ví dụ

| Văn phạm | Từ điển |
| --- | --- |
| S → NP VP | NN → interest |
| NP → (DT) NN | NNS → rates |
| NP → NN NNS | NNS → raises |
| NP → NNP | VBP → interest |
| VP → V NP | VBZ → rates |

và dùng các hệ văn phạm/chứng minh để chứng minh cây phân tích từ các từ. Cách này **mở rộng rất tệ và không đủ độ phủ**. Với câu *Fed raises interest rates 0.5% in effort to control inflation*:

| Văn phạm | Số cây phân tích |
| --- | --- |
| Văn phạm tối thiểu | 36 |
| Văn phạm đơn giản 10 luật | 592 |
| Văn phạm độ phủ rộng cỡ thật | hàng triệu |

**Vấn đề và lời giải** (L2 S3).

- Có thể thêm các ràng buộc tuyệt đối vào văn phạm để hạn chế các cây phân tích khó tin hay kỳ quặc, nhưng điều đó làm văn phạm **không bền vững**: trong các hệ thống truyền thống, thường **30% câu** ngay cả trong văn bản đã biên tập **không có cây phân tích nào**.
- Một văn phạm ít ràng buộc hơn phân tích được nhiều câu hơn, nhưng các câu đơn giản lại có ngày càng nhiều cây phân tích mà không có cách nào chọn giữa chúng.
- Ta cần cơ chế tìm **(các) cây phân tích có khả năng nhất**. **Phân tích cú pháp thống kê** cho phép làm việc với các văn phạm rất lỏng, chấp nhận hàng triệu cây cho một câu, mà vẫn nhanh chóng tìm được (các) cây tốt nhất.

**Penn Treebank** (L2 S4; Marcus et al. 1993, *Computational Linguistics*). Các câu được chú thích bằng cây dạng ngoặc, ví dụ:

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

**Sự trỗi dậy của dữ liệu có chú thích** (L2 S5). Lúc đầu, xây một ngân hàng cây có vẻ chậm hơn và kém hữu ích hơn nhiều so với viết một văn phạm. Nhưng ngân hàng cây mang lại nhiều thứ:

- **tái sử dụng công sức**—nhiều bộ phân tích cú pháp, bộ gán nhãn từ loại, … có thể xây từ nó; một tài nguyên quý cho ngôn ngữ học;
- **độ phủ rộng**;
- **tần suất và thông tin phân bố**;
- **một cách để đánh giá hệ thống**.

**Ứng dụng** (L2 S6). Các bộ phân tích cú pháp thống kê nay đã bền vững và được dùng rộng rãi trong các ứng dụng NLP lớn hơn: hỏi đáp độ chính xác cao (Pasca và Harabagiu, SIGIR 2001); cải thiện nhận dạng thực thể sinh học (Finkel et al., JNLPBA 2004); nén câu dựa trên cú pháp (Lin và Wilbur 2007); trích xuất ý kiến về sản phẩm (Bloom et al., NAACL 2007); cải thiện tương tác trong trò chơi máy tính (Gorniak và Roy 2005); giúp các nhà ngôn ngữ học tìm dữ liệu (Resnik et al., BLS 2005); phân tích câu nguồn cho dịch máy (Xu et al. 2009); các hệ thống trích xuất quan hệ (Fundel et al., *Bioinformatics* 2006).

## 3. Số cách gắn tăng theo hàm mũ (L3)

**Nhập nhằng về chỗ gắn** (L3 S2–S3). Một quyết định then chốt khi phân tích cú pháp là **gắn (attach)** các thành phần vào đâu: cụm giới từ (PP), cụm trạng ngữ hay phân từ, động từ nguyên mẫu, cấu trúc đẳng lập, … Trong

*The board approved [its acquisition] [by Royal Trustco Ltd.] [of Toronto] [for \$27 a share] [at its monthly meeting].*

bốn cụm giới từ được gắn như sau (transcript):

| Cụm giới từ | Gắn vào |
| --- | --- |
| by Royal Trustco Ltd. | *acquisition* |
| of Toronto | *Royal Trustco Ltd.* |
| for \$27 a share | *acquisition* |
| at its monthly meeting | *approved* |

Mỗi cụm giới từ có thể gắn vào động từ hoặc vào bất kỳ danh từ nào đứng trước, và các cụm sau có nhiều chỗ gắn ứng viên hơn (bên trong các cụm trước). Nhưng các lựa chọn không hoàn toàn độc lập: khi *for \$27 a share* đã gắn vào *acquisition*, cụm giới từ sau nó không còn gắn được vào các danh từ "bị che khuất" sau lần gắn đó, vì cấu trúc phải vẫn là một cây (không có phụ thuộc cắt nhau).

Số cấu trúc như vậy tăng theo **số Catalan**

$$C_n = \frac{(2n)!}{(n+1)!\, n!}$$

một dãy tăng theo hàm mũ xuất hiện trong nhiều ngữ cảnh dạng cây—ví dụ số cách tam giác phân một đa giác có $n + 2$ cạnh, xuất hiện cả khi tam giác hóa các mô hình đồ thị xác suất (L3 S2–S3).

**Câu đố** (L3 S4). Câu *John wrote the book with a pen in the room.* có bao nhiêu cây phân tích khác nhau do nhập nhằng gắn cụm giới từ? Một cụm giới từ có thể gắn vào bất kỳ V hoặc N nào đứng trước trong cụm động từ, chỉ với điều kiện cây phân tích vẫn là một cây—tương đương với không có phụ thuộc cắt nhau (nếu $d_2$ phụ thuộc vào $d_1$ và $d_3$ phụ thuộc vào $d_2$, thì đường $d_2$–$d_3$ bắt đầu tại $d_2$ nằm dưới đường từ $d_1$ đến $d_2$).

> [!example]- Bổ sung — đáp án câu đố L3 S4
> *with a pen* có thể gắn vào *wrote* hoặc *book*; *in the room* có thể gắn vào *wrote*, *book* hoặc *pen*.
>
> | *with a pen* → | *in the room* → | Được phép? |
> | --- | --- | --- |
> | wrote | wrote | có |
> | wrote | book | **không**—cung book→in sẽ cắt cung wrote→with |
> | wrote | pen | có |
> | book | wrote | có |
> | book | book | có |
> | book | pen | có |
>
> **5 cây phân tích**—số Catalan $C_3$ cho hai cụm giới từ sau một động từ và tân ngữ của nó (người giảng xác nhận đáp án là 5).

**Hai vấn đề cần giải quyết** (L3 S5–S7).

1. **Lặp lại công việc** (L3 S5–S6). Slide cho năm cây phân tích của *cats scratch people with cats with claws*. Chỉ có hai quyết định cơ bản (gắn *with cats* và *with claws* vào đâu), nhưng các bộ phân tích ngây thơ từ trên xuống hay từ dưới lên—loại dùng cho các ngôn ngữ lập trình không nhập nhằng—xây riêng từng cây hoàn chỉnh. Cùng những mảnh đó bị xây lại nhiều lần: cụm giới từ *with claws*, cụm giới từ lớn hơn *with cats with claws*, cụm động từ *scratch people*, cụm danh từ *people with cats*. Bí quyết của phân tích cú pháp hiệu quả là **tìm mỗi mảnh cấu trúc khả dĩ đúng một lần**, biến phân tích cú pháp từ bài toán hàm mũ thành bài toán thời gian đa thức (transcript).
2. **Chọn đúng cây phân tích** (L3 S7). Làm sao xác định đúng chỗ gắn trong *She saw the man with a telescope*? Nói chung đây là bài toán "AI-đầy đủ (AI complete)", **nhưng các từ là những yếu tố dự báo tốt cho chỗ gắn, ngay cả khi không hiểu đầy đủ**:
   - *Moscow sent more than 100,000 soldiers into Afghanistan …*—*sent … into* là một mẫu thông dụng, còn *soldiers into Afghanistan* như một cụm danh từ thì rất khó xảy ra, nên cụm giới từ gắn vào động từ;
   - *Sydney Water breached an agreement with NSW Health …*—*breach with* nghe lạ, còn *an agreement with* ai đó thì bình thường, nên cụm giới từ gắn vào danh từ.

   Các bộ phân tích cú pháp thống kê cố khai thác những thống kê như vậy về việc giới từ nào đi với danh từ và động từ nào.

## 4. Bổ sung — đếm số cách gắn bằng Python

Chương trình liệt kê các cây phân tích của câu đố với phép kiểm tra không cắt nhau; in các số Catalan; và đếm số cách gắn cho $k$ cụm giới từ sau "V NP", cả bằng đệ quy ngây thơ lẫn có ghi nhớ—các số đếm khớp với $C_{k+1}$.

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

Đọc kết quả:

- Năm cặp được phép đúng bằng các cặp trong bảng câu đố.
- Các số 2, 5, 14, 42, 132, 429 cho 1–6 cụm giới từ theo đúng dãy số Catalan—tăng theo hàm mũ.
- Phép đếm có ghi nhớ trả về cùng các số nhưng tính mỗi bài toán con (còn bao nhiêu cách từ một trạng thái cho trước) đúng một lần; cùng ý tưởng đó làm cho các bộ phân tích dạng bảng (chart parser) chạy trong thời gian đa thức.

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Thành phần và phụ thuộc.** Thành phần nhóm các từ thành các cụm lồng nhau có nhãn; phụ thuộc nối trực tiếp từ với từ mà nó bổ nghĩa hoặc bổ sung. Chúng là hai cách nhìn của cùng một câu (L1 S2, S6).
- **Nhiều luật hơn ≠ văn phạm tốt hơn.** Văn phạm viết tay chặt chẽ thất bại trên nhiều câu (không có cây); văn phạm lỏng cho từ hàng nghìn đến hàng triệu cây. Thống kê mới làm cho văn phạm lỏng dùng được (L2 S2–S3).
- **Số cây theo hàm mũ ≠ thời gian phân tích theo hàm mũ.** Số cây tăng như số Catalan, nhưng một bộ phân tích chia sẻ các cấu trúc con có thể tìm cây tốt nhất trong thời gian đa thức (L3 S5–S6).
- **"AI-đầy đủ" về lý thuyết, thường dễ trong thực tế.** Thống kê từ vựng giải quyết phần lớn các chỗ gắn mà không cần hiểu đầy đủ (L3 S7).

## Tóm tắt

- Cú pháp có thể được mô tả bằng thành phần (các cụm lồng nhau, có nhãn và có trung tâm) hoặc bằng phụ thuộc giữa các từ (L1).
- Phân tích cú pháp dựa trên văn phạm cổ điển mở rộng rất tệ: văn phạm ràng buộc chặt thiếu độ phủ, còn văn phạm lỏng sinh ra số cây khổng lồ. Các ngân hàng cây như Penn Treebank làm phân tích cú pháp thống kê trở nên khả thi và cung cấp dữ liệu tái sử dụng được, độ phủ rộng, có tần suất và một chuẩn đánh giá (L2).
- Nhập nhằng về chỗ gắn làm số cây phân tích tăng như số Catalan; bộ phân tích phải tránh lặp lại công việc và dùng thống kê (đặc biệt là thống kê từ) để chọn đúng cây (L3).

## Câu hỏi ôn tập

1. Nêu hai phép thử cho thấy *to the children* là một thành phần.
2. Trung tâm của một NP, một VP và một ADJP trong cấu trúc cụm có trung tâm là gì?
3. Vẽ cấu trúc phụ thuộc của *The boy put the tortoise on the rug*.
4. Vì sao các bộ phân tích dựa trên văn phạm trước 1990 hoặc thất bại hoặc sinh ra quá nhiều cây?
5. Liệt kê bốn lợi ích của một ngân hàng cây.
6. Câu *John wrote the book with a pen in the room* có bao nhiêu cây phân tích? Tổ hợp nào bị loại và vì sao?
7. Hai vấn đề do nhập nhằng theo hàm mũ gây ra là gì, và mỗi vấn đề được giải quyết thế nào?
8. Giải thích cách thống kê từ quyết định chỗ gắn trong *Moscow sent more than 100,000 soldiers into Afghanistan*.

> [!question]- Đáp án ngắn
> 1. Phân bố: nó có thể di chuyển (*talked [about drugs] [to the children]*); và cụm không thể bị tách rời (\**talked drugs to the children about*). Thay thế bằng một đại từ thay thế là một phép thử khác.
> 2. NP: một danh từ (NN\*); VP: một động từ (VB\*); ADJP: một tính từ (JJ\*).
> 3. *put* → *boy*, *tortoise*, *on*; *boy* → *The*; *tortoise* → *the*; *on* → *rug*; *rug* → *the*.
> 4. Ràng buộc văn phạm để tránh cây kỳ quặc khiến nhiều câu (thường 30%) không phân tích được; nới lỏng nó lại sinh ra từ hàng chục đến hàng triệu cây mà không có cách chọn.
> 5. Tái sử dụng công sức (nhiều công cụ từ một tài nguyên), độ phủ rộng, thông tin tần suất/phân bố, và một chuẩn để đánh giá.
> 6. Năm. *with a pen* → *wrote* cùng với *in the room* → *book* bị loại: hai cung sẽ cắt nhau, nên kết quả không phải là một cây.
> 7. Lặp lại công việc—giải quyết bằng cách xây mỗi cấu trúc con một lần (quy hoạch động, thời gian đa thức); chọn đúng cây—giải quyết bằng các mô hình thống kê chấm điểm cây phân tích.
> 8. *send X into Y* là một mẫu động từ thông dụng, còn *soldiers into Afghanistan* là một cụm danh từ khó xảy ra, nên cụm giới từ gắn vào *sent*.

## Tài liệu tham khảo

- Coursera NLP (Christopher Manning), slide Tuần 5.3 `slides_Parsing-01` đến `slides_Parsing-03` và transcript (tài liệu riêng của môn học, không công bố).
- Các công trình được trích trên slide: Marcus et al. (1993), Penn Treebank; các bài báo ứng dụng liệt kê ở L2 S6.

Quay lại [[vi/Library/natural-language-processing/coursera/index|Natural Language Processing Coursera]] · [[vi/Library/natural-language-processing/index|Natural Language Processing]].
