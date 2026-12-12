---
title: Bài 2 — Truy xuất Boolean và Mô hình Không gian Vector (Boolean Retrieval and the Vector Space Model)
note_id: information-retrieval-boolean-and-vector-space-retrieval
lang: vi
type: article
order: 20
sources:
  - w2-Boolean-Vector Space (local teaching source) (slides 1–52)
  - Information Retrieval syllabus (local source) (course syllabus, §5)
reading: Manning, Raghavan & Schütze, Introduction to Information Retrieval, Chapters 1 and 6
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 8b18dbc720df
tags:
  - information-retrieval
  - boolean-retrieval
  - vector-space-model
  - tf-idf
  - lecture
publish: true
subject: information-retrieval
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `w2-Boolean-Vector Space (local teaching source)` (52 slide). Ký hiệu **(S12)** nghĩa là slide số 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung bài giảng, kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** là phần giải thích, ví dụ minh họa và code được thêm vào để hỗ trợ việc học; chúng không có trong slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Kiến thức tiên quyết.** [[vi/Library/information-retrieval/introduction|Bài 1]]: phạm vi của truy xuất thông tin (information retrieval) và các bài toán IR cốt lõi.
> **Trọng tâm thi.** Mục **Trọng tâm thi** ở gần cuối liệt kê những gì đề thi dễ hỏi và những ý dễ nhầm lẫn.

## Vì sao bài này quan trọng

Một công cụ tìm kiếm không thể đọc lại mọi tài liệu mỗi khi có người hỏi: với hàng triệu tài liệu, việc đó quá chậm. Bài này xây dựng hai câu trả lời thực sự đầu tiên cho câu hỏi "tài liệu nào khớp với truy vấn này?". **Mô hình Boolean (Boolean model)** xem truy vấn là một điều kiện logic (`Brutus AND Caesar AND NOT Calpurnia`) và trả về đúng những tài liệu thỏa điều kiện, nhờ một **chỉ mục ngược (inverted index)** nên không bao giờ phải quét cả bộ sưu tập. **Mô hình không gian vectơ (vector space model)** đi xa hơn: nó cho mỗi tài liệu một **điểm số** bằng trọng số **TF-IDF** và **độ tương tự cosine**, nên kết quả được xếp hạng, tốt nhất lên đầu. Hầu hết các bài sau (đánh giá, truy xuất ảnh bằng "từ thị giác", tìm kiếm từ vựng và tìm kiếm vectơ) dùng lại hai ý này.

Theo kế hoạch giảng dạy trong đề cương Information Retrieval (§5, Buổi S03–S04, ánh xạ suy luận từ tên tệp slide), bài giảng này đi từ bài toán cốt lõi của một hệ thống truy xuất thông tin (IR) sang hai mô hình truy xuất văn bản nền tảng: **truy xuất Boolean (Boolean retrieval)** (S1–S27) và **Mô hình Không gian Vector (Vector Space Model — VSM)** (S28–S52).

Nửa đầu bài giảng làm rõ khoảng cách giữa *nhu cầu thông tin (information need)* của người dùng và *truy vấn (query)*, định nghĩa *precision* và *recall*, chỉ ra lý do quét tuyến tính thất bại ở quy mô lớn, giới thiệu *ma trận liên thuộc từ–tài liệu (term-document incidence matrix)* và *chỉ mục đảo (inverted index)*, trình bày thuật toán *giao hai danh sách postings (postings intersection)* theo kiểu trộn, rồi phân tích vì sao chọn lọc Boolean thuần túy nhường chỗ cho **xếp hạng tài liệu (document ranking)**. Nửa sau phát triển **Mô hình Không gian Vector (VSM)**, trong đó tài liệu và truy vấn cùng biểu diễn trong một không gian khái niệm nhiều chiều, các từ được gán trọng số bằng **TF-IDF**, độ tương đồng được đo bằng **độ tương đồng cosine (cosine similarity)** thay cho khoảng cách Euclid, và điểm top-$k$ được tính nhanh bằng **bộ tích lũy điểm (score accumulators)** trên chỉ mục đảo.

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- phân biệt *information need* với *query* và tính *precision* cùng *recall*;
- trả lời truy vấn Boolean bằng ma trận liên thuộc từ–tài liệu và giải thích vì sao tính thưa (sparsity) dẫn đến *inverted index*;
- theo dõi và phân tích thuật toán giao hai danh sách postings trong thời gian tuyến tính cũng như thứ tự giao nhiều từ khóa liên kết `AND`;
- giải thích vì sao xếp hạng tài liệu thường được ưa chuộng hơn chọn lọc Boolean trong IR hiện đại;
- phát biểu các công thức chuẩn hóa TF (sublinear scaling và maximum TF scaling), trọng số IDF, và vector TF-IDF;
- giải thích vì sao cosine similarity tốt hơn khoảng cách Euclid và tính điểm xếp hạng nhanh bằng score accumulators trên chỉ mục đảo.

**Lộ trình.**

1. Nhu cầu thông tin, truy vấn, precision và recall (§1).
2. Từ việc quét mọi tài liệu tới mô hình Boolean với ma trận xuất hiện (§2).
3. Chỉ mục ngược và cách giao các danh sách postings (§3).
4. Vì sao chọn lọc Boolean là chưa đủ: xếp hạng (§4).
5. Mô hình không gian vectơ: tài liệu và truy vấn là các vectơ (§5).
6. Trọng số TF-IDF và độ tương tự cosine, tính nhanh nhờ chỉ mục (§6).
7. Code Python cho cả hai mô hình (§7, bổ sung).

**Trước khi bắt đầu:** [[vi/Library/information-retrieval/introduction|Bài 1]] (truy vấn, tài liệu, độ liên quan). Kiến thức toán phổ thông: logarit, vectơ, tích vô hướng và độ dài vectơ.

## 1. Nhu cầu thông tin, truy vấn, độ liên quan và đánh giá

### 1.1 Information need vs. query

Một phiên tương tác IR bắt đầu từ người dùng có một **information need** (nhu cầu thông tin): *chủ đề mà người dùng muốn biết thêm* (S2, ghi nguồn: J. Pei). Đáng tiếc là nhu cầu thông tin trong đầu người dùng thường không thể đưa thẳng vào máy tìm kiếm.

Để giao tiếp với hệ thống IR, người dùng tạo ra một **query** (truy vấn): *những gì người dùng truyền đạt cho máy tính nhằm diễn đạt nhu cầu thông tin* (S2). Hai vấn đề nảy sinh ngay lập tức:

- nhiều truy vấn khác nhau có thể được đặt ra cho cùng một nhu cầu thông tin;
- một truy vấn có thể không diễn đạt đầy đủ nhu cầu thông tin (S2).

### 1.2 Relevance, precision, và recall

Vì truy vấn chỉ là biểu diễn xấp xỉ cho nhu cầu thông tin, **các kết quả trả về cho một truy vấn không phải lúc nào cũng liên quan** đến điều người dùng thực sự muốn (S3). Một tài liệu được xem là **relevant** (liên quan) nếu *người dùng cảm nhận nó chứa thông tin có giá trị đối với nhu cầu thông tin của họ* (S3).

Hai thước đo cơ bản đánh giá chất lượng kết quả tìm kiếm trả về là (S3):

- **Precision (độ chính xác):** tỷ lệ phần trăm các kết quả được trả về thực sự liên quan đến nhu cầu thông tin.
- **Recall (độ phủ):** tỷ lệ phần trăm các tài liệu liên quan trong toàn bộ bộ sưu tập đã được trả về.

Slide 4 minh họa bốn vùng rời nhau tạo bởi phần giao giữa *Formulated Search Query* (tập được truy xuất) và *Information Need* (tập liên quan) (S4):

| Vùng | Có liên quan đến information need không? | Có được truy vấn trả về không? |
| --- | --- | --- |
| **A** | Không liên quan (Not Relevant) | Được trả về (Retrieved) |
| **B** | Liên quan (Relevant) | Được trả về (Retrieved) |
| **C** | Liên quan (Relevant) | Không được trả về (Not Retrieved) |
| **D** | Không liên quan (Not Relevant) | Không được trả về (Not Retrieved) |

Slide đặt câu hỏi tìm công thức của Precision và Recall theo $A, B, C, D$, kèm biểu đồ đường cong precision–recall vẽ Precision theo Recall (từ 10% đến 100%) cho hai hệ thống $A$ và $B$, với điểm hoạt động **Ideal** (Lý tưởng) được khoanh tròn tại 100% Recall và 100% Precision (S4).

> [!example] Bổ sung (Supplementary) — Công thức Precision và Recall từ sơ đồ S4
> Ký hiệu $|A|, |B|, |C|, |D|$ là số lượng tài liệu trong từng vùng:
>
> $$
> \text{Precision} = \frac{|B|}{|A| + |B|}, \qquad \text{Recall} = \frac{|B|}{|B| + |C|}
> $$
>
> Chỉ trả về vùng $B$ mà không có dương tính giả $A$ sẽ tối đa hóa precision; thu được toàn bộ $B \cup C$ sẽ tối đa hóa recall. Như biểu đồ precision–recall trên S4 thể hiện, khi nới rộng truy vấn để đẩy recall tiến tới 100%, hệ thống thường kéo thêm nhiều tài liệu không liên quan ($A$), làm precision giảm xuống.

### 1.3 Sự đánh đổi giữa precision và recall

Slide 5 đối chiếu hai thái cực (S5):

- Chỉ trả về **các kết quả khớp chính xác** mang lại precision cao (ít kết quả nhiễu, nhưng có nguy cơ bỏ sót tài liệu liên quan).
- Trả về **tất cả tài liệu** đạt 100% recall (không bỏ sót tài liệu liên quan nào, nhưng precision rất thấp).
- **Lý tưởng:** đồng thời đạt 100% precision và 100% recall.
- **Trong thực tế:** hệ thống phải giữ cân bằng giữa precision và recall.

Slide 5 đặt hai câu hỏi thảo luận: với **tìm kiếm web (web search)**, precision hay recall quan trọng hơn và vì sao? Và hãy nêu một ví dụ cần 100% recall dù phải đánh đổi độ chính xác, cùng ví dụ ngược lại (S5).

> [!tip]- Bổ sung (Supplementary) — thảo luận các câu hỏi đánh đổi ở slide 5
> - **Tìm kiếm web:** người dùng web thông thường chỉ xem trang kết quả đầu tiên, nên **precision ở các hạng đầu** quan trọng hơn nhiều so với việc vét cạn mọi trang liên quan trên hàng tỷ trang web.
> - **Khi cần 100% recall:** *tra cứu tình trạng kỹ thuật trước đây cho bằng sáng chế (patent search)*, *tìm chứng cứ pháp lý (legal e-discovery)*, hoặc *rà soát tài liệu y khoa*, nơi bỏ sót dù một tài liệu liên quan cũng gây hậu quả lớn và chuyên gia sẵn sàng lọc thủ công các kết quả dư.
> - **Khi ưu tiên precision cao hơn recall:** *hệ thống hỏi đáp (question answering)* hoặc *truy vấn điều hướng web* (ví dụ tìm trang chủ của một trường đại học), nơi chỉ cần một đáp án đúng và kết quả thừa gây phiền toái.

> [!question]- Tự kiểm tra — precision và recall
> Một hệ thống trả về 10 tài liệu, trong đó 6 tài liệu liên quan; bộ sưu tập có 20 tài liệu liên quan. Precision và recall bằng bao nhiêu? *Precision = 6/10 = 0.6; recall = 6/20 = 0.3 (S3–S4).* Recall thay đổi thế nào nếu hệ thống trả về mọi tài liệu? *Recall thành 1, còn precision giảm (S5).*

## 2. Từ quét tuyến tính đến mô hình truy xuất Boolean

### 2.1 Trả lời truy vấn và giới hạn của quét tuyến tính

Xét một câu hỏi kinh điển trên *Tuyển tập tác phẩm của Shakespeare* (S6):

> Những vở kịch nào của Shakespeare có chứa từ `"Brutus"` và `"Caesar"` nhưng **không** chứa `"Calpurnia"`?

Vì tuyển tập Shakespeare có **ít hơn 1 triệu từ**, quét tuyến tính toàn bộ văn bản một lượt (kiểu `grep`) vẫn khả thi (S6). Tuy nhiên, quét tuyến tính không đáp ứng được khi gặp các yêu cầu khó hơn (S6):

1. Nếu bộ sưu tập cực lớn — chẳng hạn web chứa **hàng tỷ hoặc hàng nghìn tỷ từ** thì sao?
2. Làm sao tìm các vở kịch chứa `"Brutus"` và `"Caesar"` **trong cùng một câu**?
3. Làm sao **xếp hạng** các câu trả lời theo thứ tự giảm dần của độ liên quan?

### 2.2 Ma trận liên thuộc từ–tài liệu và trả lời truy vấn bằng phép toán bit

Thay vì quét văn bản thô mỗi lần tìm kiếm, ta có thể dựng trước một **ma trận liên thuộc từ–tài liệu (term-document incidence matrix)** hai chiều $M$ theo hàng (từ — terms) và cột (tài liệu — documents), trong đó (S7):

$$
M(t, d) = \begin{cases} 1, & \text{if term } t \text{ appears in document } d \\ 0, & \text{otherwise} \end{cases}
$$

Slide 7 trình bày ma trận liên thuộc nhị phân trên sáu vở kịch của Shakespeare (cùng phần mở rộng `...`) (S7):

| Term \ Play | Antony and Cleopatra | Julius Caesar | The Tempest | Hamlet | Othello | Macbeth |
| --- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Antony** | 1 | 1 | 0 | 0 | 0 | 1 |
| **Brutus** | 1 | 1 | 0 | 1 | 0 | 0 |
| **Caesar** | 1 | 1 | 0 | 1 | 1 | 1 |
| **Calpurnia** | 0 | 1 | 0 | 0 | 0 | 0 |
| **Cleopatra** | 1 | 0 | 0 | 0 | 0 | 0 |
| **mercy** | 1 | 0 | 1 | 1 | 1 | 1 |
| **worser** | 1 | 0 | 1 | 1 | 1 | 0 |

Mỗi **hàng** là một **term vector** (vector từ, cho biết những tài liệu nào chứa từ đó, ví dụ hàng `Antony`), còn mỗi **cột** là một **document vector** (vector tài liệu, cho biết những từ nào xuất hiện trong tài liệu đó, ví dụ cột `Othello`) (S8).

Để trả lời truy vấn `Brutus AND Caesar AND NOT Calpurnia`, ta lấy các term vector tương ứng và thực hiện phép toán Boolean theo từng bit (S9):

- $V_{\text{Brutus}} = 110100$
- $V_{\text{Caesar}} = 110111$
- $V_{\text{Calpurnia}} = 010000 \implies \text{NOT } V_{\text{Calpurnia}} = 101111$
- $V_{\text{Brutus}} \text{ AND } V_{\text{Caesar}} \text{ AND } (\text{NOT } V_{\text{Calpurnia}}) = 110100 \text{ AND } 110111 \text{ AND } 101111 = 100100$

Vector bit kết quả `100100` chọn cột 1 (**Antony and Cleopatra**) và cột 4 (**Hamlet**) (S9).

**Giới hạn của term vector (S10).** Chỉ dùng các term vector nhị phân chỉ cho biết *tài liệu có thỏa mãn truy vấn hay không*, chứ **không cho biết phần nào** trong tài liệu đáp ứng truy vấn (S10).

### 2.3 Mô hình truy xuất Boolean và ad hoc retrieval

Trong **mô hình truy xuất Boolean (Boolean retrieval model)** (S11):

- Truy vấn là một **biểu thức Boolean** tùy ý kết hợp các từ khóa bằng các toán tử `AND`, `OR`, và `NOT`.
- Mỗi tài liệu được mô hình hóa như một **tập hợp các từ (set of words)** (bỏ qua thứ tự và số lần lặp).

Mô hình này phục vụ bài toán **ad hoc retrieval** (truy xuất tức thời): *truy xuất các tài liệu liên quan đến một nhu cầu thông tin tùy ý của người dùng, được truyền đạt cho hệ thống thông qua một truy vấn đơn lẻ do người dùng khởi tạo* (S11).

### 2.4 Nén ma trận liên thuộc: vì sao tính thưa đòi hỏi chỉ mục đảo

Giả sử một bộ sưu tập có $1{,}000{,}000$ tài liệu, mỗi tài liệu dài khoảng $1{,}000$ từ, và có $500{,}000$ từ phân biệt (S12):

- Ma trận liên thuộc đầy đủ có $500{,}000 \times 1{,}000{,}000 = 500$ tỷ ô — **quá lớn để chứa trong bộ nhớ chính (RAM)**.
- Tuy nhiên, mỗi tài liệu chứa tối đa $1{,}000$ từ phân biệt, nên cả ma trận có không quá $1{,}000 \times 1{,}000{,}000 = 1$ tỷ số 1.
- Ít nhất **99,8% số ô là số 0** (ma trận rất **thưa — sparse**) (S12).

Vì thế, ta có thể tiết kiệm cực lớn dung lượng nếu **chỉ lưu các vị trí mang giá trị 1** thay vì lưu toàn bộ ma trận (S12).

## 3. Chỉ mục đảo và xử lý truy vấn Boolean

### 3.1 Cấu trúc của một tệp đảo (inverted file)

Chỉ ghi nhận các `docID` nơi mỗi từ xuất hiện tạo thành một **inverted file** (tệp đảo, hay **inverted index** — chỉ mục đảo) gồm hai phần (S13):

- **Dictionary** (từ điển): danh sách các từ phân biệt (ví dụ `Brutus`, `Caesar`, `Calpurnia`, …).
- **Postings** (các danh sách đảo / inverted lists): ứng với mỗi từ là một danh sách `docID` đã sắp xếp của các tài liệu chứa từ đó (S13):
  - `Brutus` $\to$ `1, 2, 4, 11, 31, 45, 173, 174`
  - `Caesar` $\to$ `1, 2, 4, 5, 6, 16, 57, 132, ...`
  - `Calpurnia` $\to$ `2, 31, 54, 101`

Một **chỉ mục đảo kèm tần suất tài liệu (inverted index with doc. frequency)** lưu thêm **doc. freq.** ($df$, số tài liệu chứa từ đó, chính là độ dài danh sách postings) bên cạnh mỗi từ trong từ điển (S14). Slide 14 minh họa quá trình dựng chỉ mục trên hai tài liệu nhỏ:

- **Doc 1:** *"I did enact Julius Caesar: I was killed i' the Capitol; Brutus killed me."*
- **Doc 2:** *"So let it be with Caesar. The noble Brutus hath told you Caesar was ambitious:"*

Các token được ghép thành cặp `(term, docID)` (ví dụ `(I, 1), (did, 1), ..., (ambitious, 2)`), sắp xếp theo thứ tự bảng chữ cái của `term` rồi theo `docID`, và gom nhóm sao cho các lần lặp của cùng một `(term, docID)` trong một tài liệu gộp thành một mục posting duy nhất, cho ra các mục như `brutus [df=2] -> 1 -> 2` và `caesar [df=2] -> 1 -> 2` (S14).

### 3.2 Xây dựng chỉ mục đảo và các bước tiền xử lý văn bản

Quy trình xây dựng chỉ mục đảo gồm (S15):

1. **Sắp xếp (sorting)** các cặp theo `docID` (và theo `term`).
2. **Gom nhóm** các lần xuất hiện của cùng một từ rồi tách thành **dictionary** và **postings** (có thể cài đặt bằng **danh sách liên kết đơn — singly linked lists** hoặc **mảng độ dài thay đổi — variable-length arrays**).

Chỉ mục đảo là **cấu trúc chỉ mục hiệu quả nhất cho tìm kiếm ad hoc** (S15).

Các **bước tiền xử lý (preprocessing) phổ biến** trước khi đánh chỉ mục gồm (S16):

- loại bỏ ký tự thừa và thẻ đánh dấu (markup);
- tách thành các token (từ khóa) theo khoảng trắng;
- **stemming** (rút gốc từ), đưa từ về dạng gốc (ví dụ `computational` $\to$ `comput`);
- loại bỏ **stopwords** (từ dừng phổ biến như `a`, `the`, `it`, v.v.).

### 3.3 Giao các danh sách postings

Để xử lý truy vấn hội như `Brutus AND Calpurnia` (S17):

1. Tra `Brutus` trong từ điển để lấy danh sách postings của nó.
2. Tra `Calpurnia` trong từ điển để lấy danh sách postings của nó.
3. **Giao (intersect)** hai danh sách postings đó.

Vì cả hai danh sách postings đều đã sắp tăng theo `docID`, phép giao hoạt động tương tự bước trộn của thuật toán sắp xếp trộn (merge sort) bằng hai con trỏ $p_1$ và $p_2$ (S18):

```text
INTERSECT(p1, p2)
 1  answer <- <>
 2  while p1 != NIL and p2 != NIL
 3      do if docID(p1) = docID(p2)
 4          then ADD(answer, docID(p1))
 5               p1 <- next(p1)
 6               p2 <- next(p2)
 7          else if docID(p1) < docID(p2)
 8               then p1 <- next(p1)
 9               else p2 <- next(p2)
10  return answer
```

Slide 19 minh họa lượt quét trên `Term1: 2 -> 4 -> 8 -> 16 -> 32 -> 64 -> 128` và `Term2: 1 -> 2 -> 3 -> 5 -> 8 -> 13 -> 21 -> 34` (S19, ghi nguồn: Hongning W. @ UVa):

- **Độ phức tạp thời gian:** $O(|L_1| + |L_2|)$, với $|L_1|$ và $|L_2|$ là độ dài hai danh sách postings (S19).
- **Mẹo tăng tốc cho phép giao nhiều từ:** luôn bắt đầu từ **từ có tần suất tài liệu thấp nhất** đến **từ có tần suất cao nhất** (S19).

Đối với truy vấn hội gồm hơn 2 từ $\langle t_1, \dots, t_n \rangle$, ta sắp xếp các từ theo thứ tự tăng dần của tần suất tài liệu để `result` trung gian nhỏ ngay từ đầu và thu hẹp (hoặc về `NIL`) sớm nhất có thể (S20):

```text
INTERSECT(<t1, ..., tn>)
1  terms <- SORTBYINCREASINGFREQUENCY(<t1, ..., tn>)
2  result <- postings(first(terms))
3  terms <- rest(terms)
4  while terms != NIL and result != NIL
5      do result <- INTERSECT(result, postings(first(terms)))
6         terms <- rest(terms)
7  return result
```

> [!example] Bổ sung (Supplementary) — theo dõi từng bước `INTERSECT` trên slide 19
> Với `Term1 = [2, 4, 8, 16, 32, 64, 128]` và `Term2 = [1, 2, 3, 5, 8, 13, 21, 34]`:
> - `(2, 1)`: $1 < 2$, đẩy $p_2$ tới `2`.
> - `(2, 2)`: khớp! Ghi `2`, đẩy cả hai tới `(4, 3)`.
> - `(4, 3)` $\to$ `(4, 5)` $\to$ `(8, 5)` $\to$ `(8, 8)`: khớp! Ghi `8`, đẩy cả hai tới `(16, 13)`.
> - `(16, 13)` $\to$ `(16, 21)` $\to$ `(32, 21)` $\to$ `(32, 34)` $\to$ `(64, 34)` $\to$ `p2 = NIL`, dừng.
>
> Kết quả giao là `[2, 8]`, được kiểm chứng trong đoạn code Python ở Mục 7.

> [!question]- Tự kiểm tra — chỉ mục ngược
> - Vì sao lưu chỉ mục ngược thay vì ma trận term–tài liệu? *Ma trận gần như toàn số 0 (S12); chỉ mục chỉ lưu những tài liệu chứa mỗi term.*
> - Giao hai danh sách postings `[1, 2, 4, 11, 31, 45]` và `[2, 31, 54, 101]`. *Duyệt cả hai danh sách bằng hai con trỏ, tiến con trỏ đang ở giá trị nhỏ hơn: kết quả `[2, 31]`, thời gian tỉ lệ với tổng độ dài hai danh sách (S17–S19).*
> - Với `A AND B AND C`, nên giao cặp nào trước? *Hai term có document frequency nhỏ nhất, để kết quả trung gian nhỏ (S20).*

## 4. Đánh giá truy xuất Boolean: chọn lọc vs. xếp hạng

### 4.1 Ưu điểm và nhược điểm của truy xuất Boolean

**Ưu điểm (S21):**

- Dễ hiểu đối với các truy vấn đơn giản; hình thức toán học rõ ràng.
- Có thể mở rộng để hỗ trợ xếp hạng.
- Có thể cài đặt khá hiệu quả đối với các truy vấn thông thường.

**Nhược điểm (S22–S23):**

- **Truy vấn khó đạt độ chính xác mong muốn (S22):**
  - Truy vấn *quá chặt (over-constrained)* (từ khóa quá cụ thể) trả về **0 tài liệu liên quan**.
  - Truy vấn *quá lỏng (under-constrained)* (từ khóa quá chung) dẫn tới **trả về quá mức (over-delivery)**.
  - Người dùng rất khó chọn đúng điểm cân bằng giữa hai thái cực này.
- **Khoảng cách về trải nghiệm và mức độ liên quan (S22):** ngay cả khi truy vấn chính xác, không phải ai cũng muốn viết biểu thức Boolean, không phải mọi tài liệu khớp đều liên quan như nhau, và không ai muốn duyệt hết toàn bộ kết quả khớp.
- **Các hạn chế cấu trúc (S23):**
  - Khó diễn đạt các yêu cầu phức tạp của người dùng.
  - Khó kiểm soát số lượng tài liệu trả về (mọi tài liệu khớp đều bị trả về hết).
  - Khó **xếp hạng** kết quả (mọi tài liệu khớp đều thỏa mãn truy vấn như nhau về mặt logic).
  - Khó thực hiện **phản hồi liên quan (relevance feedback)** (nếu người dùng đánh dấu một tài liệu là liên quan hoặc không liên quan, rất khó biết phải sửa biểu thức Boolean như thế nào).

### 4.2 Chọn lọc tài liệu vs. xếp hạng tài liệu

Slide 24 đối chiếu hai cách tiếp cận (S24, ghi nguồn: Hongning W. @ UVa):

- **Chọn lọc tài liệu (Document selection)** học một hàm quyết định nhị phân $f(d, q) \in \{0, 1\}$, chia bộ sưu tập thành hai tập: tập được chọn $\text{Rel}'(q)$ và tập bị loại.
- **Xếp hạng tài liệu (Document ranking)** tính một điểm liên quan liên tục $\text{rel}(d, q) \in \mathbb{R}$ và sắp xếp tài liệu từ cao xuống thấp (ví dụ: `0.98 d1 (+)`, `0.95 d2 (+)`, `0.83 d3 (-)`, `0.80 d4 (+)` phía trên ngưỡng cắt, tiếp theo là `0.76 d5 (-)`, …, `0.21 d9 (-)`).

**Vì sao xếp hạng thường được ưa chuộng hơn (S25):**

- **Độ liên quan là vấn đề mức độ (matter of degree)**, giúp người dùng dễ đặt truy vấn hơn mà không cần ràng buộc Boolean cứng nhắc.
- **Người dùng tự kiểm soát điểm dừng:** người dùng muốn độ phủ cao có thể cuộn xem thêm nhiều mục, còn người dùng ưu tiên độ chính xác chỉ cần xem vài kết quả đầu.

### 4.3 Quy trình truy xuất trong IR hiện đại và các mô hình độ liên quan

Các máy tìm kiếm hiện đại kết hợp cả hai cơ chế (S26):

1. **Sinh ứng viên (lọc Boolean):** tìm các tài liệu thỏa mãn điều kiện Boolean rộng (ví dụ: `"obama healthcare"` $\to$ `"obama" OR "healthcare"`).
2. **Xếp hạng:** chấm điểm các ứng viên theo một **khái niệm độ liên quan (notion of relevance)** xác định.
3. **Hiệu năng:** chỉ trả về **top-$k$** kết quả (như Google).

Slide 27 hệ thống hóa các mô hình IR theo ba hướng định nghĩa **Relevance** (S27, ghi nguồn: Hongning W. @ UVa):

```mermaid
flowchart TD
    R["Relevance"] --> S["Similarity: Delta(Rep(q), Rep(d))"]
    R --> PR["Probability of Relevance: P(r=1 | q, d), r in {0,1}"]
    R --> PI["Probabilistic inference: P(d -> q) or P(q -> d)"]
    S --> D1["Different rep & similarity"]
    D1 --> VSM["Vector space model (Salton et al., 75) [Next]"]
    D1 --> PDM["Prob. distr. model (Wong & Yao, 89)"]
    PR --> REG["Regression Model (Fox 83)"]
    PR --> GEN["Generative Model"]
    GEN --> DG["Doc generation -> Classical prob. Model (Robertson & Sparck Jones, 76)"]
    GEN --> QG["Query generation -> LM approach (Ponte & Croft, 98; Lafferty & Zhai, 01a)"]
    PI --> D2["Different inference system"]
    D2 --> PCS["Prob. concept space model (Wong & Yao, 95)"]
    D2 --> IN["Inference network model (Turtle & Croft, 91)"]
```

Nhánh đầu tiên — **Similarity** thông qua **Mô hình Không gian Vector** — là trọng tâm của nửa sau bài giảng (S27–S28).

## 5. Mô hình Không gian Vector (VSM)

### 5.1 Ký hiệu và giả định cốt lõi

Slide 29 đưa ra hệ thống ký hiệu cho Mô hình Không gian Vector (S29):

- Từ vựng $V = \{w_1, w_2, \dots, w_N\}$ của ngôn ngữ;
- Truy vấn $q = t_1, \dots, t_m$, với $t_i \in V$;
- Tài liệu $d_i = t_{i1}, \dots, t_{in}$, với $t_{ij} \in V$;
- Bộ sưu tập $C = \{d_1, \dots, d_k\}$;
- $\text{Rel}(q, d)$: độ liên quan của tài liệu $d$ với truy vấn $q$; $\text{Rep}(d)$ và $\text{Rep}(q)$: biểu diễn của $d$ và $q$.

VSM dựa trên hai giả định cốt lõi (**Relevance = Similarity**) (S30):

1. Truy vấn và tài liệu được biểu diễn **dưới cùng một dạng** (có thể xem truy vấn như một "tài liệu" ngắn).
2. $\text{Relevance}(d, q) \propto \text{similarity}(d, q)$, nên tập trả về vượt ngưỡng $\theta$ là $R(q) = \{d \in C \mid \text{rel}(d, q) > \theta\}$ với $\text{rel}(q, d) = \Delta(\text{Rep}(q), \text{Rep}(d))$.

Điều này đặt ra hai câu hỏi thiết kế then chốt (S30): **biểu diễn** truy vấn/tài liệu như thế nào, và **định nghĩa** độ đo tương đồng $\Delta(x, y)$ ra sao?

### 5.2 Vector khái niệm và trực giác hình học

Trong **Mô hình Không gian Vector**, cả tài liệu và truy vấn đều được biểu diễn bằng các **vector khái niệm (concept vectors)** trong không gian $K$ chiều, nơi mỗi khái niệm ứng với một trục tọa độ (S31):

$$
d = (x_1, \dots, x_K)
$$

Ở đây $x_i$ đo "tầm quan trọng" của khái niệm $i$ trong tài liệu $d$, và độ liên quan được đo bằng khoảng cách hoặc góc giữa vector truy vấn và vector tài liệu trong không gian đó (S31). Slide 32 minh họa không gian 3 chiều gồm các trục **Finance**, **Sports**, và **Education** với các tài liệu $D_1, \dots, D_5$ và vector **Query** hướng chủ yếu về phía *Sports* (gần hướng với $D_1$ nhất) (S32).

**Những điều bản thân mô hình VS không quy định sẵn (S33):**

1. Cách định nghĩa hoặc chọn "khái niệm cơ bản" (chúng được giả định là **trực giao — orthogonal**);
2. Cách gán **trọng số** (trong truy vấn là mức độ quan trọng của khái niệm; trong tài liệu là mức độ khái niệm đó đặc trưng cho tài liệu);
3. Cách định nghĩa **độ đo tương đồng / khoảng cách**.

Một "khái niệm cơ bản" tốt cần phải **trực giao** — tức là các vector cơ sở độc lập tuyến tính, không chồng chéo về ngữ nghĩa và không nhập nhằng — đồng thời cho phép gán trọng số tự động và chính xác (S34). Các giải pháp hiện có gồm (S34):

- **Từ hoặc $N$-gram**, tức **túi từ (bag-of-words)** (lựa chọn chuẩn trong bài này);
- **Chủ đề (topics)**, tức các mô hình chủ đề (topic models).

## 6. Gán trọng số từ khóa (TF-IDF) và độ tương đồng cosine

### 6.1 Tần suất từ (TF) và chuẩn hóa TF

Vì sao trọng số lại quan trọng? Ở phía truy vấn, không phải từ nào cũng quan trọng ngang nhau; ở phía tài liệu, một số từ mang nhiều thông tin về nội dung hơn những từ khác (S35). Hai heuristic nền tảng chi phối việc gán trọng số là **TF** (*tần suất trong tài liệu*) và **IDF** (*tần suất tài liệu nghịch đảo*) (S35).

Gọi $f(t, d)$ là số lần xuất hiện thô của từ $t$ trong tài liệu $d$. **TF thô (Raw TF)** đặt $tf(t, d) = f(t, d)$, thể hiện ý tưởng rằng một từ càng quan trọng nếu nó xuất hiện càng nhiều trong $d$ (S36).

Tuy nhiên, **TF thô không chính xác** vì ba lý do (S37):

- **Sự biến thiên độ dài tài liệu:** một tài liệu có thể dài vì nó *dài dòng* (lặp lại cùng một ý) hoặc vì nó *chứa nhiều nội dung hơn* (bao phủ nhiều chủ đề).
- **Lợi ích giảm dần:** các lần xuất hiện lặp lại mang ít thông tin mới hơn lần xuất hiện đầu tiên.
- **Không tỷ lệ thuận:** độ liên quan không tăng tỷ lệ thuận tuyến tính theo số lần từ xuất hiện.

Nói chung, ta muốn phạt nhẹ các tài liệu dài nhưng tránh phạt quá tay (chẳng hạn bằng **chuẩn hóa độ dài xoay trục — pivoted length normalization**) (S37). Bài giảng đưa ra hai công thức chuẩn hóa TF phổ biến (S38–S39):

1. **Co giãn TF dưới tuyến tính (Sublinear TF scaling) (S38):** nén các giá trị tần suất lớn theo logarit:

$$
tf(t, d) = \begin{cases} 1 + \log f(t, d), & \text{if } f(t, d) > 0 \\ 0, & \text{otherwise} \end{cases}
$$

2. **Co giãn theo TF cực đại (Maximum TF scaling) (S39):** chia $f(t, d)$ cho tần suất của từ xuất hiện nhiều nhất trong tài liệu $d$, đưa trọng số các từ có mặt về đoạn $[\alpha, 1]$:

$$
tf(t, d) = \alpha + (1 - \alpha)\frac{f(t, d)}{\max_{t'} f(t', d)}
$$

> [!note] Bổ sung (Supplementary) — các quy ước trong chuẩn hóa TF
> Trong **sublinear TF scaling** (S38), ta có thể dùng $\log_{10}$ hoặc $\ln$ miễn là thống nhất cơ số trong toàn hệ thống (vì đổi cơ số chỉ làm đổi hệ số tỷ lệ phần $\log$; với $f = 1$, $\log(1) = 0$ nên từ xuất hiện một lần luôn có $tf = 1$). Trong **maximum TF scaling** (S39), tham số $\alpha \in (0, 1)$ (thường $\alpha = 0{,}4$ hoặc $0{,}5$ trong hệ thống SMART) giúp các từ có mặt trong tài liệu không bị kéo trọng số xuống quá nhỏ so với từ xuất hiện nhiều nhất, còn từ vắng mặt ($f(t, d) = 0$) vẫn nhận $tf(t, d) = 0$.

### 6.2 Tần suất tài liệu (DF) và trọng số IDF

**Document frequency (tần suất tài liệu)** nắm bắt ý tưởng bổ trợ: *một từ có tính phân biệt cao hơn nếu nó chỉ xuất hiện trong ít tài liệu* (S40). Slide 40 trích dẫn đường cong hạng–tần suất (chỉnh sửa từ Schultz, bắt nguồn từ phân tích Zipf của H. P. Luhn): các từ quá phổ biến (trên ngưỡng cắt trên) và quá hiếm (dưới ngưỡng cắt dưới) có năng lực phân tách thấp, còn nhóm từ ở dải giữa có năng lực phân tách cao nhất (S40).

**Inverse Document Frequency (IDF)** gán trọng số cao hơn cho các từ hiếm bằng hàm co giãn phi tuyến (S41):

$$
\text{IDF}(t) = 1 + \log\left(\frac{N}{df(t)}\right)
$$

trong đó $N$ là tổng số tài liệu trong bộ sưu tập và $df(t)$ là số tài liệu có chứa từ $t$. Đáng chú ý, $\text{IDF}(t)$ là một **thuộc tính của toàn bộ sưu tập (corpus-specific)**, độc lập với từng tài liệu riêng lẻ (S41).

**Vì sao dùng tần suất tài liệu ($df$) thay cho tổng tần suất từ ($ttf$)?** (S42) Xét tổng tần suất từ $ttf(t) = \sum_d f(t, d)$ trên bộ sưu tập Reuters-RCV1 (S42):

| Từ | $ttf$ | $df$ |
| --- | ---: | ---: |
| `try` | 10,422 | 8,760 |
| `insurance` | 10,440 | 3,997 |

Cả hai từ đều xuất hiện khoảng $10{,}400$ lần trên toàn kho dữ liệu, nhưng `try` rải mỏng qua $8{,}760$ tài liệu trong khi `insurance` tập trung vào $3{,}997$ tài liệu. Tổng tần suất từ **không thể phân biệt** các từ phổ thông với những từ chuyên đề tập trung trong một tập con tài liệu (S42).

### 6.3 Kết hợp TF và IDF

Nhân TF với IDF tạo ra trọng số kinh điển **TF-IDF** (S43):

$$
w(t, d) = TF(t, d) \times IDF(t)
$$

Một từ đạt trọng số cao trong tài liệu $d$ khi nó **phổ biến trong $d$** (TF cao) và **hiếm trong bộ sưu tập** (IDF cao) (S43). Slide 43 nhắc đến Gerard Salton (Salton et al., 1983) như người tiên phong của lược đồ biểu diễn tài liệu nổi tiếng nhất trong IR, đồng thời giới thiệu **Giải thưởng Gerard Salton** — giải thưởng thành tựu cao nhất trong lĩnh vực IR (S43).

### 6.4 Từ khoảng cách Euclid đến độ tương đồng cosine

Ta nên định nghĩa độ tương đồng giữa vector truy vấn $V_q$ và vector tài liệu $V_d$ trong không gian TF-IDF như thế nào? (S44–S45)

Giả sử ta thử dùng **khoảng cách Euclid** (S45):

$$
\text{dist}(q, d) = \sqrt{\sum_{t \in V} \bigl[tf(t, q)\,idf(t) - tf(t, d)\,idf(t)\bigr]^2}
$$

Khoảng cách Euclid mắc một nhược điểm lớn đối với văn bản: **tài liệu dài hơn có chuẩn vector lớn hơn và bị phạt bởi các từ dư thêm**, ngay cả khi tỷ lệ chủ đề của chúng rất khớp với truy vấn (S45–S46). Trong biểu đồ 2 chiều `(Sports, Finance)` ở slide 46, tài liệu ngắn $D_2$ (gần như thuần *Finance*) có khoảng cách Euclid gần `Query` (chủ yếu *Sports*) hơn, trong khi tài liệu dài $D_1$ (chủ yếu *Sports*, cùng tỷ lệ chủ đề với `Query`) lại có **góc nhỏ hơn** nhiều so với `Query` (S46).

Vì thế ta chuyển **từ khoảng cách sang góc**, đo mức độ trùng hướng của hai vector bằng **độ tương đồng cosine (cosine similarity)** (S46–S47):

$$
\text{cosine}(V_q, V_d) = \frac{V_q \cdot V_d}{\|V_q\|_2 \, \|V_d\|_2} = \frac{V_q}{\|V_q\|_2} \cdot \frac{V_d}{\|V_d\|_2}
$$

Chia cho chuẩn $L_2$ chiếu mọi tài liệu và truy vấn lên **siêu cầu đơn vị** (minh họa bằng cung tròn trên S47), giúp điểm số bất biến với độ dài tài liệu (S47).

### 6.5 Tính nhanh cosine similarity bằng bộ tích lũy điểm trên chỉ mục đảo

Tính cosine similarity một cách ngây thơ trên toàn bộ $|V|$ chiều và tất cả $|C|$ tài liệu là quá chậm. Slide 48 nêu bốn tối ưu hóa (S48):

1. $\|V_q\|_2$ là **giống nhau đối với mọi tài liệu ứng viên** của một truy vấn cho trước, nên bỏ qua nó không làm thay đổi thứ tự xếp hạng; ta chỉ cần tính $V_q \cdot \frac{V_d}{\|V_d\|_2}$.
2. Việc chuẩn hóa độ dài tài liệu ($\frac{V_d}{\|V_d\|_2}$) có thể tính sẵn tại **thời điểm đánh chỉ mục (index time)**.
3. Chỉ các từ xuất hiện **đồng thời** trong truy vấn và tài liệu ($t \in q \cap d$) mới đóng góp tích khác 0.
4. Duy trì một **bộ tích lũy điểm (score accumulator)** cho mỗi tài liệu khi duyệt các danh sách postings từ chỉ mục đảo.

Slide 49 minh họa mẫu bộ tích lũy cho truy vấn `"info security"` dùng tổng trọng số TF khớp $S(d, q) = g(t_1) + \dots + g(t_n)$ (và lưu ý cách làm này áp dụng trực tiếp cho trọng số TF-IDF) (S49):

- Postings của `info`: `(d1, 3), (d2, 4), (d3, 1), (d4, 5)`
- Postings của `security`: `(d2, 3), (d4, 1), (d5, 3)`

| Bước (posting được quét) | `d1` | `d2` | `d3` | `d4` | `d5` |
| --- | ---: | ---: | ---: | ---: | ---: |
| `info`: `(d1, 3)` | **3** | 0 | 0 | 0 | 0 |
| `info`: `(d2, 4)` | 3 | **4** | 0 | 0 | 0 |
| `info`: `(d3, 1)` | 3 | 4 | **1** | 0 | 0 |
| `info`: `(d4, 5)` | 3 | 4 | 1 | **5** | 0 |
| `security`: `(d2, 3)` | 3 | **7** | 1 | 5 | 0 |
| `security`: `(d4, 1)` | 3 | 7 | 1 | **6** | 0 |
| `security`: `(d5, 3)` | 3 | 7 | 1 | 6 | **3** |

Để **truy xuất top-$K$**, hệ thống chỉ cần giữ lại các bộ tích lũy triển vọng nhất thay vì theo dõi mọi tài liệu trong bộ sưu tập (S49).

### 6.6 Ưu điểm và nhược điểm của Mô hình Không gian Vector

**Ưu điểm (S50):**

- Trực quan về mặt hình học và dễ cài đặt.
- Được nghiên cứu kỹ lưỡng và đánh giá rộng rãi — tiêu biểu là **hệ thống SMART** phát triển tại Đại học Cornell (1960–1999), vẫn được dùng phổ biến đến nay.
- *Cảnh báo:* tồn tại rất nhiều biến thể của TF-IDF (S50).

**Nhược điểm (S51):**

- Giả định **tính độc lập giữa các từ** (các trục trực giao bỏ qua đồng nghĩa, đa nghĩa và cấu trúc cụm từ).
- Giả định **truy vấn và tài liệu** có cùng dạng biểu diễn.
- Thiếu **"năng lực dự báo đầy đủ" (predictive adequacy)**: cả công thức gán trọng số lẫn độ đo tương đồng đều mang tính heuristic chứ không xuất phát từ mô hình xác suất về độ liên quan.
- Đòi hỏi **tinh chỉnh nhiều tham số** (S51).

Slide 52 tổng kết các ý cần nắm: xếp hạng vs. chọn lọc tài liệu, ý tưởng cơ bản của VSM, hai heuristic TF và IDF, và độ đo tương đồng trong VSM (S52).

> [!question]- Tự kiểm tra — TF-IDF và cosine
> - Với $\log_{10}$, $N = 1000$ tài liệu và $df(t) = 10$, $\text{IDF}(t) = 1 + \log(N/df(t))$ bằng bao nhiêu? *1 + log(100) = 3 (S41).*
> - Một term xuất hiện 10 lần trong một tài liệu. TF dạng dưới tuyến tính $1 + \log_{10} 10$ bằng bao nhiêu? *2 (S38).*
> - Vì sao dùng độ tương tự cosine thay vì khoảng cách Euclid? *Khoảng cách Euclid phạt các tài liệu dài, vốn có vectơ dài hơn; cosine chỉ so hướng (S44–S47).*

## 7. Bổ sung (Supplementary) — Giao chỉ mục Boolean và xếp hạng cosine TF-IDF bằng Python

Đoạn mã dưới đây cài đặt: (1) giao hai danh sách postings bằng hai con trỏ kiểm chứng theo slide 19, (2) chỉ mục đảo Boolean xử lý truy vấn `AND` sắp xếp theo tần suất tài liệu tăng dần (S20), và (3) chấm điểm cosine similarity với TF-IDF co giãn dưới tuyến tính thông qua bộ tích lũy điểm trên chỉ mục đảo (S38, S41, S47–S49) trên một bộ sưu tập nhỏ 4 tài liệu.

```python
import math
from collections import Counter, defaultdict

docs = {
    1: "info retrieval boolean search",
    2: "info info security retrieval vector",
    3: "boolean index postings search",
    4: "security info retrieval security",
}

# Build inverted index: term -> sorted list of (doc_id, raw_tf)
index = defaultdict(list)
for doc_id in sorted(docs):
    counts = Counter(docs[doc_id].split())
    for term, freq in sorted(counts.items()):
        index[term].append((doc_id, freq))


def intersect(p1, p2):
    """Merge-style intersection of two sorted docID lists in O(|p1| + |p2|)."""
    ans, i, j = [], 0, 0
    while i < len(p1) and j < len(p2):
        if p1[i] == p2[j]:
            ans.append(p1[i])
            i += 1
            j += 1
        elif p1[i] < p2[j]:
            i += 1
        else:
            j += 1
    return ans


def intersect_terms(terms):
    """Conjunctive Boolean query ordered by increasing document frequency."""
    ordered = sorted(terms, key=lambda t: len(index.get(t, [])))
    res = [d for d, _ in index.get(ordered[0], [])]
    for t in ordered[1:]:
        if not res:
            break
        res = intersect(res, [d for d, _ in index.get(t, [])])
    return res


print("S19 intersection:", intersect([2, 4, 8, 16, 32, 64, 128], [1, 2, 3, 5, 8, 13, 21, 34]))
print("Boolean AND (info, security, retrieval):", intersect_terms(["retrieval", "info", "security"]))

# Index-time sublinear TF-IDF weights and L2 normalization (ln base)
N = len(docs)
idf = {t: 1.0 + math.log(N / len(postings)) for t, postings in index.items()}
doc_norms = defaultdict(float)
for term, postings in index.items():
    for doc_id, f in postings:
        w = (1.0 + math.log(f)) * idf[term]
        doc_norms[doc_id] += w * w
doc_norms = {d: math.sqrt(s) for d, s in doc_norms.items()}

norm_index = defaultdict(list)
for term, postings in index.items():
    for doc_id, f in postings:
        w = (1.0 + math.log(f)) * idf[term]
        norm_index[term].append((doc_id, w / doc_norms[doc_id]))


def cosine_search(query):
    """Rank matching documents via score accumulators over the inverted index."""
    q_counts = Counter(query.split())
    q_weights = {t: (1.0 + math.log(f)) * idf[t] for t, f in q_counts.items() if t in idf}
    q_norm = math.sqrt(sum(w * w for w in q_weights.values()))
    acc = defaultdict(float)
    for t, w_q in q_weights.items():
        for doc_id, w_d_norm in norm_index[t]:
            acc[doc_id] += (w_q / q_norm) * w_d_norm
    return sorted(acc.items(), key=lambda x: (-x[1], x[0]))


for doc_id, score in cosine_search("info security"):
    print(f"doc {doc_id}: cosine={score:.4f}")
# S19 intersection: [2, 8]
# Boolean AND (info, security, retrieval): [2, 4]
# doc 4: cosine=0.9014
# doc 2: cosine=0.6894
# doc 1: cosine=0.2591
```

## Trọng tâm thi

> [!tip] Những gì đề thi dễ hỏi
> - **Nhu cầu thông tin và truy vấn**; tính **precision và recall** và giải thích sự đánh đổi (S2–S5).
> - **Trả lời một truy vấn Boolean** bằng ma trận xuất hiện term–tài liệu (vectơ bit và AND / OR / NOT) (S7–S10).
> - **Xây chỉ mục ngược** (từ điển + postings đã sắp xếp) từ vài tài liệu ngắn; giải thích vì sao ma trận quá thưa để lưu (S12–S16).
> - **Lần vết phép giao postings** và nêu chi phí; sắp thứ tự một truy vấn AND nhiều term theo document frequency (S17–S20).
> - **Ưu và nhược điểm của truy xuất Boolean**; chọn lọc và xếp hạng (S21–S25).
> - **Tính TF (thô, dưới tuyến tính, chuẩn hóa theo max), IDF và TF-IDF** cho một ví dụ nhỏ (S35–S43).
> - **Độ tương tự cosine**: tính được, và giải thích vì sao tốt hơn khoảng cách Euclid (S44–S47).
> - **Ưu và nhược điểm của mô hình không gian vectơ**, kể cả giả định độc lập giữa các term (S50–S52).

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Information need $\ne$ query.** Nhu cầu thông tin là mục tiêu thực sự trong đầu người dùng; truy vấn chỉ là chuỗi từ khóa hay biểu thức Boolean gửi cho máy tìm kiếm. Độ liên quan được đánh giá theo *nhu cầu thông tin*, không phải chỉ khớp từ khóa máy móc.
- **Recall cao vs. precision cao.** Trả về tất cả tài liệu đạt 100% recall chứ không đạt precision cao; chỉ trả về kết quả khớp tuyệt đối giúp tăng precision nhưng có nguy cơ làm giảm recall.
- **Document frequency ($df$) $\ne$ total term frequency ($ttf$).** $df(t)$ đếm *số tài liệu* chứa từ $t$, còn $ttf(t)$ cộng dồn tổng số lần xuất hiện trên cả bộ sưu tập. Một động từ phổ thông như `try` có thể có $ttf$ ngang một từ chuyên ngành như `insurance` nhưng trải rộng trên số tài liệu nhiều hơn gấp đôi.
- **Cosine similarity vs. khoảng cách Euclid.** Trong không gian TF-IDF, khoảng cách Euclid phạt các tài liệu dài vì chuẩn vector của chúng lớn hơn; cosine similarity chuẩn hóa theo $\|V_d\|_2$ để so sánh *hướng* (góc) thay vì độ dài.
- **VSM giả định các từ trực giao và độc lập.** Coi mỗi từ trong $V$ là một trục tọa độ độc lập bỏ qua các từ đồng nghĩa (ví dụ `car` và `automobile`) cũng như cụm từ nhiều chữ.

## Tóm tắt

- Đánh giá hệ thống dựa vào **precision** (tỷ lệ tài liệu trả về có liên quan) và **recall** (tỷ lệ tài liệu liên quan được trả về), hai chỉ số thường đánh đổi với nhau.
- Vì ma trận liên thuộc từ–tài liệu cực kỳ thưa (ví dụ 99,8% phần tử bằng 0), các hệ thống IR lưu **chỉ mục đảo** (từ điển + danh sách postings đã sắp xếp) và xử lý truy vấn `AND` trong thời gian $O(|L_1| + |L_2|)$, đồng thời sắp xếp phép giao nhiều từ theo thứ tự $df$ tăng dần.
- Truy xuất Boolean thuần túy gặp vấn đề truy vấn quá chặt/quá lỏng và thiếu xếp hạng; IR hiện đại dùng lọc Boolean để lấy ứng viên rồi tiến hành **xếp hạng tài liệu**.
- **Mô hình Không gian Vector** nhúng truy vấn và tài liệu vào chung một không gian khái niệm với trọng số **TF-IDF** ($w(t, d) = TF(t, d) \times IDF(t)$ kèm chuẩn hóa TF dưới tuyến tính hoặc TF cực đại và $\text{IDF}(t) = 1 + \log(N/df(t))$) rồi xếp hạng theo **độ tương đồng cosine**, được tính nhanh nhờ chuẩn hóa độ dài tài liệu lúc đánh chỉ mục và **bộ tích lũy điểm** trên chỉ mục đảo.

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **precision** (độ chính xác) | trong các tài liệu trả về, tỉ lệ tài liệu liên quan |
| **recall** (độ bao phủ) | trong các tài liệu liên quan, tỉ lệ đã được trả về |
| **incidence matrix** (ma trận xuất hiện) | bảng mỗi hàng một term, mỗi cột một tài liệu; 1 nếu term có mặt |
| **Boolean model** (mô hình Boolean) | truy vấn là một điều kiện logic; tài liệu hoặc khớp hoặc không |
| **inverted index** (chỉ mục ngược) | với mỗi term, danh sách đã sắp xếp các tài liệu chứa nó |
| **postings list** (danh sách postings) | danh sách ID tài liệu đã sắp xếp của một term |
| **document frequency (df)** | số tài liệu chứa một term |
| **term frequency (TF)** | số lần một term xuất hiện trong một tài liệu |
| **IDF** | nghịch đảo document frequency: term hiếm được trọng số cao |
| **TF-IDF** | trọng số = TF × IDF: xuất hiện nhiều trong tài liệu này, hiếm trong bộ sưu tập |
| **vector space model (VSM)** (mô hình không gian vectơ) | tài liệu và truy vấn là các vectơ trọng số term |
| **cosine similarity** (độ tương tự cosine) | cosine của góc giữa hai vectơ; 1 = cùng hướng |

## Câu hỏi ôn tập

1. Giải thích sự khác nhau giữa *information need* và *query*. Vì sao một hệ thống có thể khớp đúng 100% truy vấn nhưng vẫn trả về các tài liệu không liên quan?
2. Dựa trên bốn vùng $A, B, C, D$ ở slide 4, viết công thức của Precision và Recall. Vì sao tìm kiếm web thường ưu tiên precision ở các hạng đầu hơn là đạt 100% recall?
3. Vì sao lưu trực tiếp ma trận liên thuộc từ–tài liệu là bất khả thi với 1 triệu tài liệu và 500.000 từ, và chỉ mục đảo giải quyết vấn đề này như thế nào?
4. Theo dõi thuật toán `INTERSECT` trên `L1 = [2, 4, 8, 16, 32, 64, 128]` và `L2 = [1, 2, 3, 5, 8, 13, 21, 34]`. Vì sao một truy vấn `AND` gồm 3 từ nên bắt đầu từ từ có `df` nhỏ nhất?
5. Nêu ba nhược điểm của truy xuất Boolean thuần túy so với truy xuất có xếp hạng.
6. Vì sao tần suất thô $f(t, d)$ không phù hợp làm trọng số TF, và hai cách co giãn sublinear TF cùng maximum TF khắc phục điều đó như thế nào?
7. Dựa trên ví dụ Reuters-RCV1 (`try` vs. `insurance`), giải thích vì sao IDF dùng tần suất tài liệu $df(t)$ thay cho tổng tần suất từ $ttf(t)$.
8. Vì sao độ tương đồng cosine vượt trội hơn khoảng cách Euclid khi so sánh các tài liệu có độ dài khác nhau trong không gian TF-IDF?
9. Bộ tích lũy điểm và chuẩn hóa độ dài tại thời điểm đánh chỉ mục giúp tăng tốc xếp hạng cosine similarity lúc truy vấn như thế nào?

> [!question]- Đáp án ngắn
> 1. Information need là chủ đề người dùng muốn tìm hiểu; query là văn bản gửi tới hệ thống IR. Query có thể nhập nhằng hoặc thiếu cụ thể, nên tài liệu khớp đúng mặt chữ chưa chắc đáp ứng được nhu cầu thực sự của người dùng.
> 2. $\text{Precision} = |B|/(|A| + |B|)$ và $\text{Recall} = |B|/(|B| + |C|)$. Người dùng web hiếm khi xem quá vài kết quả đầu tiên, nên độ chính xác ở top đầu quan trọng hơn việc tìm bằng hết mọi trang liên quan trên web.
> 3. Ma trận dày đặc có $500{,}000 \times 1{,}000{,}000 = 500$ tỷ ô và ít nhất 99,8% là số 0; chỉ mục đảo chỉ lưu các vị trí khác 0 dưới dạng danh sách postings.
> 4. Quét hai con trỏ lần lượt đẩy `docID` nhỏ hơn, thu được `[2, 8]` trong $O(|L_1| + |L_2|)$ bước. Bắt đầu từ `df` nhỏ nhất giới hạn kích thước danh sách trung gian ban đầu ở mức nhỏ nhất, giảm khối lượng tính toán cho các phép giao kế tiếp.
> 5. Khó cân chỉnh truy vấn quá chặt/quá lỏng; không kiểm soát được số kết quả hay xếp hạng theo mức độ liên quan; khó chuyển phản hồi liên quan thành phép sửa biểu thức Boolean.
> 6. TF thô tăng tuyến tính theo số lần lặp (bỏ qua quy luật lợi ích giảm dần) và thiên vị tài liệu dài/dài dòng. Sublinear TF ($1 + \log f$) nén các số đếm lớn theo logarit; maximum TF chia cho $\max_{t'} f(t', d)$.
> 7. Cả hai từ đều có $ttf \approx 10{,}400$, nhưng `try` xuất hiện ở $8{,}760$ tài liệu trong khi `insurance` tập trung ở $3{,}997$ tài liệu; $df$ nhận diện đúng rằng `insurance` có tính phân biệt cao hơn.
> 8. Khoảng cách Euclid nhạy với độ dài vector và phạt các tài liệu dài có chuẩn lớn; cosine similarity chuẩn hóa vector về độ dài đơn vị để chỉ so sánh góc (mức độ trùng chủ đề).
> 9. Chuẩn tài liệu $\|V_d\|_2$ được tính một lần khi đánh chỉ mục, $\|V_q\|_2$ là hằng số với mọi ứng viên nên có thể bỏ qua khi xếp hạng, và bộ tích lũy chỉ duyệt qua postings của các từ khóa truy vấn $t \in q \cap d$.

## Tài liệu tham khảo

- Slide bài giảng: `w2-Boolean-Vector Space (local teaching source)`, Information Retrieval Introduction to Information Retrieval (tài liệu môn học riêng tư, không xuất bản). Ghi nguồn trên slide: J. Pei (S2); Hongning W. @ UVa (ghi là "Honging W. @ UVa" trên S19, S24, S27); G. Salton et al., 1983 (S43).
- Đề cương môn Information Retrieval: `Information Retrieval syllabus (local source)`, §5 Kế hoạch giảng dạy (tài liệu riêng tư).
- Christopher D. Manning, Prabhakar Raghavan và Hinrich Schütze, *Introduction to Information Retrieval*, Cambridge University Press, 2008 — Chương 1 ("Boolean retrieval") và Chương 6 ("Scoring, term weighting and the vector space model") (nhận xét: các ví dụ trên slide như ma trận Shakespeare, `Brutus/Caesar/Calpurnia`, `INTERSECT`, và dữ liệu Reuters-RCV1 `try`/`insurance` bám sát hai chương này).

Bài trước: [[vi/Library/information-retrieval/introduction|Bài 1]] · Môn học: [[vi/Library/information-retrieval/index|Information Retrieval]]
