---
title: Coursera 1.2 — Xử lý Văn bản Cơ bản (Basic Text Processing)
note_id: natural-language-processing-coursera-basic-text-processing
lang: vi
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
translation_status: current
source_revision: c88bb7cb8c25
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

> [!info] Cách đọc ghi chú này
> **Nguồn.** Năm bài học nhỏ trong Coursera Tuần 1 (`[1-2]Week 1 - Basic Text Processing`): bốn tệp slide (`slides 01-02-regexp (local teaching source)`, `slides 01-02-wordtok (local teaching source)`, `slides 01-02-normalization (local teaching source)`, `slides 01-02-sentsegment (local teaching source)`) và năm bản ghi lời giảng (`1.`–`5.`). Ký hiệu **(L1 S3)** chỉ Bài 1 Slide 3, còn **(L2)** chỉ bài thực hành xem mã nguồn (`2. Regular Expressions in Practical NLP`), vốn có bản ghi lời giảng nhưng không có tệp PDF slide riêng.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung bài giảng kèm trích dẫn nguồn. Các khối hoặc mục có tiêu đề **Bổ sung (Supplementary)** là phần giải thích, sơ đồ và mã Python chạy được nhằm hỗ trợ tự học; chúng không nằm trong slide gốc.
> **Trạng thái duyệt.** Được tạo từ tài liệu môn học, chủ sở hữu ghi chú chưa duyệt lại.

## Tổng quan

Trước khi bất kỳ mô hình xác suất hay bộ phân loại học máy nào có thể xử lý văn bản thô, một quy trình NLP phải giải quyết ba tác vụ **chuẩn hóa văn bản (text normalization)** nền tảng: phân đoạn/tách từ (segmenting/tokenizing words) trong văn bản liên tục, chuẩn hóa định dạng từ (normalizing word formats), và phân đoạn câu (segmenting sentences) trong văn bản liên tục **(L3 S2)**. Mô-đun này giới thiệu **biểu thức chính quy (regular expressions)** như công cụ đối khớp mẫu (pattern-matching) hình thức lẫn thực tiễn đứng sau các tác vụ đó, khảo sát cách các bộ tách từ thực tế (như Stanford English Tokenizer) dùng lexer biểu thức chính quy tất định, định nghĩa các khái niệm từ vựng cốt lõi (**lemma**, **wordform**, **type**, **token**), đối chiếu **lemmatization** với **Porter stemming**, và phát biểu bài toán **phát hiện ranh giới câu (sentence boundary detection)** như một bài toán phân loại nhị phân **(L1–L5)**.

**Mục tiêu học tập.** Sau bài học này, bạn có thể:

- Xây dựng và tinh chỉnh biểu thức chính quy bằng phép tuyển ký tự (disjunction), miền ký tự (ranges), phủ định (negation), toán tử ống đứng (pipe alternation), lượng từ (`?`, `*`, `+`), ký tự đại diện (`.`), ký tự thoát (escapes) và neo dòng (`^`, `$`), đồng thời phân tích lỗi theo đánh đổi **Type I (dương tính giả — false positive)** và **Type II (âm tính giả — false negative)** **(L1 S3–S10)**.
- Giải thích cách các bộ tách từ NLP thực tế biên dịch tập lớn biểu thức chính quy thành lexer tất định (ví dụ JFlex), cân bằng giữa độ phủ mẫu và lỗi dương tính giả trên chuỗi số **(L2)**.
- Phân biệt **lemma**, **wordform**, **word type** ($V$) và **word token** ($N$), và giải thích vì sao việc tách từ khác nhau giữa từ rút gọn/từ ghép tiếng Anh, dấu nháy đơn tiếng Pháp, danh từ ghép tiếng Đức và chữ viết không có khoảng trắng (CJK) **(L3 S3–S15)**.
- Theo dõi thuật toán tham lam **Maximum Matching (MaxMatch)** và giải thích vì sao thuật toán này hiệu quả hơn trên tiếng Trung so với tiếng Anh bỏ khoảng trắng **(L3 S13–S15)**.
- So sánh **case folding**, **mở rộng bất đối xứng (asymmetric expansion)**, **lemmatization** và **stemming** (gồm các quy tắc phân tầng của Porter và kiểm tra trên kho ngữ liệu bằng công cụ UNIX) **(L4 S2–S10)**.
- Mô hình hóa **phân đoạn câu (sentence segmentation)** thành bài toán phân loại nhị phân tại các dấu chấm mơ hồ bằng cây quyết định và tập đặc trưng dùng được cho nhiều bộ phân loại về sau **(L5 S2–S6)**.

## 1. Biểu thức chính quy (Regular Expressions)

**Biểu thức chính quy (regular expression)** là một ngôn ngữ hình thức dùng để đặc tả các chuỗi văn bản **(L1 S2)**. Ngay cả khi chỉ tìm một từ như `woodchuck`, sự biến đổi bề mặt — số ít hay số nhiều (`woodchuck` so với `woodchucks`) và chữ cái đầu viết hoa hay viết thường (`Woodchuck` so với `woodchuck`) — đòi hỏi các toán tử biểu diễn mẫu thay vì so khớp chuỗi cố định **(L1 S2)**.

### 1.1 Phép tuyển, miền ký tự và phủ định

Dấu ngoặc vuông `[]` biểu thị **phép tuyển ký tự (character disjunction)**: mẫu sẽ khớp với bất kỳ một ký tự đơn nào nằm trong ngoặc **(L1 S3)**.

| Mẫu | Khớp với | Ví dụ trong bài giảng | Trích dẫn |
| --- | --- | --- | --- |
| `[wW]oodchuck` | `Woodchuck` hoặc `woodchuck` | Biến thể chữ hoa/thường ở đầu từ | **(L1 S3)** |
| `[1234567890]` | Bất kỳ một chữ số nào | Phép tuyển liệt kê chữ số | **(L1 S3)** |
| `[A-Z]` | Một chữ cái ASCII viết hoa | `Drenched Blossoms` | **(L1 S3)** |
| `[a-z]` | Một chữ cái ASCII viết thường | `my beans were impatient` | **(L1 S3)** |
| `[0-9]` | Một chữ số bất kỳ (viết gọn theo miền) | `Chapter 1: Down the Rabbit Hole` | **(L1 S3)** |

Dấu mũ `^` bên trong ngoặc vuông mang nghĩa **phủ định**, nhưng **chỉ khi nó đứng ở vị trí đầu tiên ngay sau `[`** **(L1 S4)**. Ở mọi vị trí khác bên trong `[]` hoặc ở ngoài, `^` không còn nghĩa phủ định trong lớp ký tự mà khớp ký tự `^` theo nghĩa đen:

- `[^A-Z]` khớp ký tự *không phải* chữ hoa (ví dụ `y` trong `Oyfn pripetchik`) **(L1 S4)**.
- `[^Ss]` khớp ký tự không phải `S` cũng không phải `s` (ví dụ `I` trong `I have no exquisite reason"`) **(L1 S4)**.
- `[^e^]` khớp ký tự không phải `e` và không phải `^` (trên slide 4 gốc có lỗi đánh dấu gạch chân nhầm chữ `e` trong `Look here`, nhưng bản ghi lời giảng xác nhận `[^e^]` nghĩa là "không phải `e` và không phải `^`") **(L1 S4)**.
- `a^b` khớp chuỗi `a^b` theo nghĩa đen (ví dụ `Look up a^b now`) **(L1 S4)**.

### 1.2 Toán tử tuyển chuỗi `|`, lượng từ, ký tự đại diện và neo dòng

Khi lựa chọn giữa các chuỗi nhiều ký tự thay vì từng ký tự đơn, toán tử **ống đứng (pipe)** `|` biểu thị phép tuyển **(L1 S5)**:

- `groundhog|woodchuck` khớp `groundhog` hoặc `woodchuck` **(L1 S5)**.
- `yours|mine` khớp `yours` hoặc `mine` **(L1 S5)**.
- `a|b|c` tương đương với `[abc]` **(L1 S5)**.
- `[gG]roundhog|[Ww]oodchuck` kết hợp lớp ký tự với phép tuyển chuỗi **(L1 S5)**.

Bốn toán tử đặc biệt điều khiển sự lặp lại và khớp đại diện **(L1 S6)**:

| Toán tử | Ý nghĩa | Mẫu ví dụ | Khớp với | Trích dẫn |
| --- | --- | --- | --- | --- |
| `?` | Ký tự đứng trước tùy chọn ($0$ hoặc $1$) | `colou?r` | `color`, `colour` | **(L1 S6)** |
| `*` | **Kleene star**: $0$ lần trở lên của ký tự trước | `oo*h!` | `oh!`, `ooh!`, `oooh!`, `ooooh!` | **(L1 S6)** |
| `+` | **Kleene plus**: $1$ lần trở lên của ký tự trước | `o+h!`, `baa+` | `oh!`, `ooh!`, ...; `baa`, `baaa`, ... | **(L1 S6)** |
| `.` | Ký tự đại diện: bất kỳ một ký tự nào | `beg.n` | `begin`, `begun`, `beg3n` | **(L1 S6)** |

Stephen C. Kleene là người đưa ra hai toán tử Kleene `*` và Kleene `+` **(L1 S6)**.

**Neo dòng (anchors)** ràng buộc vị trí khớp so với đầu/cuối dòng, còn dấu gạch chéo ngược `\` thoát ký tự đặc biệt để khớp theo nghĩa đen **(L1 S7)**:

- `^[A-Z]` khớp chữ cái viết hoa ở **đầu dòng** (ví dụ `Palo Alto`) **(L1 S7)**.
- `^[^A-Za-z]` khớp ký tự không phải chữ cái ở **đầu dòng** (ví dụ `1`, `"Hello"`) **(L1 S7)**.
- `\.$` khớp **dấu chấm thực sự** ở **cuối dòng** (ví dụ `The end.`), trong khi `.$` không thoát dấu chấm sẽ khớp *mọi* ký tự ở cuối dòng (ví dụ `The end?`, `The end!`) **(L1 S7)**.

### 1.3 Tinh chỉnh mẫu lặp lại và lỗi Type I so với Type II

Để tìm mọi lần xuất hiện của từ `"the"` trong văn bản (minh họa trong bài giảng trên `"the other one there, the Blithe one"`), mẫu thường tiến hóa qua phân tích lỗi lặp đi lặp lại **(L1 S8, bản ghi lời giảng)**:

1. `the` — tìm được `"the"` viết thường ở giữa dòng, nhưng bỏ sót `"The"` viết hoa (**âm tính giả — false negatives**) **(L1 S8)**.
2. `[tT]he` — bắt được `"The"` viết hoa, tăng độ phủ, nhưng lại khớp nhầm các chuỗi con nằm trong `other`, `theology`, `there`, và `blithe` (**dương tính giả — false positives**) **(L1 S8, bản ghi lời giảng)**.
3. `[^a-zA-Z][tT]he[^a-zA-Z]` — yêu cầu ký tự không phải chữ cái ở hai bên để loại trừ chuỗi con lồng trong từ khác **(L1 S8)**.

Quá trình tinh chỉnh này minh họa hai loại lỗi cơ bản trong NLP **(L1 S9–S10)**:

- **Dương tính giả (False Positives — lỗi Type I):** khớp nhầm những chuỗi không nên khớp (`there`, `then`, `other`). Giảm dương tính giả giúp tăng **độ chính xác (accuracy / precision)** **(L1 S9–S10)**.
- **Âm tính giả (False Negatives — lỗi Type II):** bỏ sót những chuỗi đáng lẽ phải khớp (`The`). Giảm âm tính giả giúp tăng **độ phủ (coverage / recall)** **(L1 S9–S10)**.

Giảm tỷ lệ lỗi chung luôn đòi hỏi cân bằng hai nỗ lực **đối kháng nhau** này **(L1 S10)**. Các chuỗi biểu thức chính quy tinh vi thường là mô hình đầu tiên cho hầu hết tác vụ xử lý văn bản; ngay cả khi dùng bộ phân loại học máy cho bài toán khó hơn, biểu thức chính quy vẫn đóng vai trò là các đặc trưng (features) rất hiệu quả để nắm bắt khái quát hóa ngôn ngữ **(L1 S11)**.

> [!note] Bổ sung (Supplementary) — Precision, Recall và trường hợp biên đầu/cuối dòng
> Trong hệ thống đánh giá chuẩn tương ứng với **(L1 S10)**:
>
> $$
> \text{Precision} = \frac{\text{TP}}{\text{TP} + \text{FP}}, \qquad \text{Recall} = \frac{\text{TP}}{\text{TP} + \text{FN}}
> $$
>
> trong đó $\text{TP}$ là dương tính thật, $\text{FP}$ là dương tính giả (Type I), và $\text{FN}$ là âm tính giả (Type II).
> Cũng cần lưu ý một điểm tinh tế ở `[^a-zA-Z][tT]he[^a-zA-Z]` trong **(L1 S8)**: vì `[^a-zA-Z]` bắt buộc phải tiêu thụ một ký tự đứng trước và một ký tự đứng sau `"the"`, mẫu này sẽ bỏ sót `"The"` nằm ngay đầu chuỗi/dòng hoặc `"the"` nằm ngay cuối chuỗi/dòng. Trong các bộ regex thực tế (như `re` của Python), dùng ranh giới từ `\b[tT]he\b` hoặc `(?:^|[^a-zA-Z])[tT]he(?:$|[^a-zA-Z])` xử lý trọn vẹn các biên dòng mà không tiêu thụ ký tự lân cận.

## 2. Biểu thức chính quy trong NLP thực tế

Dù NLP hiện đại nhấn mạnh mạnh mẽ các mô hình xác suất và học máy, khi xem xét bên trong các hệ thống NLP sản xuất lớn, ta vẫn thấy biểu thức chính quy được sử dụng rất rộng rãi **(L2)**.

### 2.1 Lexer tất định và JFlex trong Stanford English Tokenizer

Bộ tách từ tiếng Anh của Stanford (dùng trong Stanford POS tagger, parser và toàn bộ bộ công cụ CoreNLP) được cài đặt dưới dạng một **biểu thức chính quy tất định (deterministic regular expression)** cỡ lớn bằng **JFlex**, phiên bản tương thích Java của bộ sinh lexer UNIX kinh điển `lex` và `flex` **(L2)**. Một **lexer** (tên gọi khác của tokenizer trong khoa học máy tính) đọc luồng ký tự đầu vào và cắt dần từng token một từ đầu chuỗi theo các luật mẫu tất định **(L2)**.

### 2.2 Phép tuyển danh sách từ và mẫu số điện thoại phức tạp

Nhiều biểu thức chính quy thực tế trong Stanford tokenizer thực chất khá đơn giản: chúng chỉ là các danh sách từ nối với nhau bằng toán tử tuyển `|` — chẳng hạn tên viết tắt các tháng, viết tắt các ngày trong tuần, mã bang Hoa Kỳ, danh xưng cá nhân và từ viết tắt (acronyms) **(L2)**.

Các mẫu phức tạp hơn xuất hiện khi nhận diện thực thể có cấu trúc như **số điện thoại** **(L2)**. Trong phần phân tích mã của Stanford tokenizer, quy tắc số điện thoại dùng phép tuyển `|` ở mức cao nhất để tách thành hai nhánh chính **(L2)**:

1. **Nhánh phân tách bằng dấu chấm (vế phải):** khớp tiền tố quốc tế `+` tùy chọn và mã quốc gia $2$–$4$ chữ số, tiếp theo là mã vùng $2$–$4$ chữ số, dấu `.`, cụm chuyển mạch $3$–$5$ chữ số, dấu `.`, và cụm cuối $3$–$4$ chữ số. Việc tách riêng nhánh dùng dấu chấm bảo đảm dấu `.` được sử dụng nhất quán xuyên suốt số điện thoại, tránh khớp nhầm các số thập phân bất kỳ **(L2)**.
2. **Nhánh dấu phân cách tổng quát (vế trái):** tương tự cho phép mã quốc gia tùy chọn, cho phép mã vùng đặt trong ngoặc đơn bằng cặp ngoặc đã thoát `\(...\)`, và sử dụng lớp ký tự gồm dấu gạch ngang thoát `\-`, khoảng trắng thường hoặc khoảng trắng không ngắt dòng (non-breaking space) **(L2)**.

Quy tắc này nhận diện tốt hầu hết số điện thoại Mỹ, Anh và Úc, nhưng bỏ sót một số định dạng như số điện thoại chuẩn của Pháp (các cặp chữ số cách nhau bởi khoảng trắng) **(L2)**. Điều đáng chú ý là trở ngại *không* nằm ở việc viết regex cho các cặp chữ số, mà ở việc viết sao cho không tạo ra dương tính giả trên những dãy số bình thường xuất hiện trong văn bản — lặp lại đúng bài toán đánh đổi precision và recall ở **(L1 S10)** **(L2)**. Tổng quát hơn, regex xuất hiện phổ biến trong các hệ thống NLP ở cả mức ký tự/từ lẫn mức nhãn từ loại (part-of-speech) **(L2)**.

## 3. Tách từ (Word Tokenization)

Mọi bài toán NLP đều cần **chuẩn hóa văn bản (text normalization)** gồm ba bước: (1) phân đoạn/tách từ trong văn bản liên tục, (2) chuẩn hóa định dạng từ, và (3) phân đoạn câu trong văn bản liên tục **(L3 S2)**.

### 3.1 Đếm từ: lemma, wordform, type và token

Việc đếm "có bao nhiêu từ" trong văn bản lập tức làm nảy sinh nhiều vấn đề định nghĩa **(L3 S3–S4)**. Bản chép lời nói chứa **mảnh từ (fragments)** (như `main-`) và **từ ngập ngừng (filled pauses)** (như `uh`) trong `"I do uh main- mainly business data processing"`, những thành phần có thể được tính hoặc không tính là từ tùy thuộc tác vụ là nhận dạng/tổng hợp tiếng nói hay phân tích văn bản **(L3 S3)**.

Ngay cả trong văn bản viết chuẩn (`"Seuss's cat in the hat is different from other cats!"`), ta cần phân biệt hai khái niệm danh tính của từ **(L3 S3)**:

- **Lemma (từ gốc từ điển):** tập hợp các từ có cùng gốc từ (stem), cùng từ loại và đại khái cùng nghĩa (`cat` và `cats` thuộc cùng một lemma) **(L3 S3)**.
- **Wordform (dạng từ bề mặt):** dạng biến hình đầy đủ xuất hiện trực tiếp trên văn bản (`cat` và `cats` là hai wordform khác nhau) **(L3 S3)**.

Khi đo thống kê kho ngữ liệu trên văn bản liên tục (ví dụ `"they lay back on the San Francisco grass and looked at the stars and their"`), ta phân biệt **(L3 S4)**:

- **Type (loại từ):** một phần tử phân biệt trong tập từ vựng $V$ **(L3 S4)**.
- **Token (lượt từ):** một thể hiện cụ thể của type xuất hiện trong văn bản đang xét **(L3 S4)**.

Trong ví dụ 15 từ trên, có $15$ token (hoặc $14$ nếu coi `San Francisco` là một token) và $13$ type (hoặc $12$ nếu gộp `San Francisco`, hoặc $11$ nếu gộp `they` và `their` theo cùng lemma) **(L3 S4)**.

Ký hiệu chuẩn dùng $N$ cho tổng số token, $V$ cho tập từ vựng (tập các type), và $|V|$ cho kích thước từ vựng **(L3 S5)**. Trên các kho ngữ liệu thực tế, $|V|$ tiếp tục tăng khi kích thước kho ngữ liệu tăng — **Church và Gale (1990)** chỉ ra rằng kích thước từ vựng tăng nhanh hơn căn bậc hai của số token **(L3 S5)**:

$$
|V| > O(N^{1/2})
$$

| Kho ngữ liệu (Corpus) | Số token ($N$) | Số type ($|V|$) | Trích dẫn |
| --- | --- | --- | --- |
| Hội thoại điện thoại Switchboard | $2{,}4\text{ triệu}$ | $20\text{ nghìn}$ | **(L3 S5)** |
| Toàn tập Shakespeare | $884{,}000$ | $31\text{ nghìn}$ | **(L3 S5)** |
| Google N-grams | $1\text{ nghìn tỷ}$ | $13\text{ triệu}$ | **(L3 S5)** |

Tên riêng, URL, địa chỉ email và từ mới khiến $|V|$ không ngừng phình to ngay cả ở quy mô web **(L3 bản ghi lời giảng)**.

### 3.2 Đường ống tách từ đơn giản trong UNIX

Lấy cảm hứng từ bài *UNIX for Poets* của Ken Church, một chuỗi ba lệnh UNIX kinh điển rút trích các type từ và tần suất từ một kho ngữ liệu (`shakes.txt`) **(L3 S6–S8)**:

```bash
tr -sc 'A-Za-z' '\n' < shakes.txt | sort | uniq -c
```

Ở đây `tr -sc 'A-Za-z' '\n'` thay thế mọi dãy liên tiếp (`-s` gộp) các ký tự *không* thuộc `A-Za-z` (`-c` phần bù) bằng ký tự xuống dòng `\n`, tạo ra mỗi từ một dòng; `sort` sắp xếp theo thứ tự bảng chữ cái; và `uniq -c` gộp các dòng giống hệt liền kề rồi đếm số lần xuất hiện **(L3 S6–S8, bản ghi lời giảng)**.

Vì lệnh trên phân biệt chữ hoa và chữ thường (`1945 A`, `72 AARON`, `25 Aaron`), việc thêm bước gộp chữ hoa thành chữ thường và sắp xếp giảm dần theo số đếm sẽ tạo ra bảng từ vựng xếp hạng theo tần suất **(L3 S9)**:

```bash
tr 'A-Z' 'a-z' < shakes.txt | tr -sc 'A-Za-z' '\n' | sort | uniq -c | sort -n -r
```

Kết quả cho thấy `23243 the`, `22225 i`, `18618 and`, ..., và ở hạng 10 xuất hiện `8954 d`! **(L3 S9)**. Câu hỏi *"What happened here?"* làm nổi bật một hiện tượng tách từ kinh điển: `tr -sc 'A-Za-z' '\n'` coi dấu nháy đơn `'` là ký tự không phải chữ cái, nên đã tách các dạng rút gọn như `I'd`, `he'd`, `you'd` thành `I` + `d`, làm tăng vọt tần suất của từ đơn lẻ `d` (và tương tự với `s`) **(L3 S9, bản ghi lời giảng)**.

### 3.3 Các vấn đề tách từ trong tiếng Anh và nhiều ngôn ngữ khác

Trong tiếng Anh, quyết định tách từ phụ thuộc trực tiếp vào mục tiêu NLP phía sau **(L3 S10)**:

- **Dấu nháy đơn và sở hữu cách:** `Finland's capital` $\to$ giữ thành `Finland`, `Finlands`, hay `Finland's`? **(L3 S10)**
- **Dạng rút gọn (contractions):** `what're`, `I'm`, `isn't` $\to$ tách/mở rộng thành `What are`, `I am`, `is not` rất quan trọng cho phân tích cảm xúc (sentiment analysis) hoặc phát hiện phủ định **(L3 S10, bản ghi lời giảng)**.
- **Dấu gạch nối và biến thể khoảng trắng:** `Hewlett-Packard` $\to$ `Hewlett Packard`?; `state-of-the-art` $\to$ `state of the art`?; `Lowercase` so với `lower-case`, `lowercase`, `lower case` **(L3 S10)**.
- **Cụm đa từ (multiword expressions):** `San Francisco` — tính là một token hay hai token? **(L3 S10)**
- **Dấu chấm bên trong từ:** `m.p.h.`, `PhD.` — xóa dấu chấm tùy tiện sẽ làm hỏng bộ phát hiện ranh giới câu **(L3 S10, bản ghi lời giảng)**.

Ở các ngôn ngữ khác, bài toán tách từ còn đa dạng và phức tạp hơn **(L3 S11–S12)**:

- **Tiểu từ bám (clitics) tiếng Pháp:** `L'ensemble` — tách thành một hay hai token (`L` / `L'` / `Le` + `ensemble`)? Việc tách giúp `l'ensemble` khớp với `un ensemble` khi truy hồi, dù sinh ra các mạo từ bị cắt rời **(L3 S11)**.
- **Danh từ ghép tiếng Đức:** các danh từ ghép rất dài như `Lebensversicherungsgesellschaftsangestellter` (*'nhân viên công ty bảo hiểm nhân thọ'*) được viết dính liền không khoảng trắng; truy hồi thông tin tiếng Đức do đó cần **bộ tách từ ghép (compound splitter)** **(L3 S11)**.
- **Tiếng Trung và tiếng Nhật:** viết **không có khoảng trắng giữa các từ** — ví dụ `莎拉波娃现在居住在美国东南部的佛罗里达。` cần được phân đoạn thành `莎拉波娃 现在 居住 在 美国 东南部 的 佛罗里达` (*Sharapova hiện sống ở đông nam nước Mỹ Florida*) **(L3 S12)**.
- **Pha trộn nhiều hệ chữ trong tiếng Nhật:** một câu duy nhất xen kẽ **Katakana** (`フォーチュン`), **Hiragana** (`ため`), **Kanji** (`時間`), và **Romaji** (`K`), cùng số liệu/tiền tệ nhiều định dạng (`500`, `$500K`, `約6,000万円`), trong khi người dùng cuối có thể nhập truy vấn hoàn toàn bằng Hiragana **(L3 S12)**.

### 3.4 Phân đoạn từ tiếng Trung và thuật toán Maximum Matching

Trong tiếng Trung, tách từ thường được gọi là **phân đoạn từ (word segmentation)** **(L3 S13)**. Mỗi Hán tự thường tương ứng $1$ âm tiết và $1$ hình vị (morpheme), với độ dài từ trung bình khoảng $2{,}4$ ký tự **(L3 S13)**.

Thuật toán cơ sở chuẩn cho bài toán này là **Maximum Matching** (còn gọi là **MaxMatch** hoặc thuật toán **Tham lam — Greedy**), nhận đầu vào là một danh sách từ vựng tiếng Trung (từ điển) và một chuỗi không khoảng trắng **(L3 S13–S14)**:

1. Đặt con trỏ ở đầu chuỗi **(L3 S14)**.
2. Tìm **từ dài nhất** trong từ điển khớp với chuỗi con bắt đầu từ vị trí con trỏ **(L3 S14)**.
3. Dịch con trỏ vượt qua từ vừa khớp **(L3 S14)**.
4. Lặp lại từ bước 2 cho đến hết chuỗi **(L3 S14)**.

Để minh họa vì sao cách chọn dài nhất tham lam hành xử khác nhau giữa các ngôn ngữ, xét tiếng Anh bỏ khoảng trắng **(L3 S15)**:

- `Thecatinthehat` $\to$ `the cat in the hat` (thành công) **(L3 S15)**.
- `Thetabledownthere` $\to$ `theta bled own there` thay vì `the table down there` (thất bại!), vì tiếng Anh trộn lẫn từ rất ngắn và từ dài nên `theta` nuốt mất `the` + `ta` **(L3 S15, bản ghi lời giảng)**.

Vì vậy, MaxMatch nhìn chung không hiệu quả cho tiếng Anh, nhưng lại hoạt động tốt đáng ngạc nhiên trên tiếng Trung do độ dài từ tiếng Trung khá đồng đều quanh $2$–$3$ ký tự; các thuật toán **phân đoạn xác suất (probabilistic segmentation)** hiện đại còn đạt kết quả tốt hơn nữa **(L3 S15)**.

## 4. Chuẩn hóa Từ và Rút gọn Gốc từ (Word Normalization and Stemming)

Sau khi tách từ, **chuẩn hóa từ (word normalization)** đưa các biến thể bề mặt về dạng chuẩn để truy vấn và tài liệu — hoặc tập huấn luyện và tập kiểm tra — khớp nhất quán với nhau **(L4 S2)**.

### 4.1 Lớp tương đương, mở rộng bất đối xứng và case folding

Trong Truy hồi Thông tin (Information Retrieval — IR), văn bản được đánh chỉ mục và từ truy vấn phải có cùng định dạng — chẳng hạn khớp `U.S.A.` với `USA` **(L4 S2)**. Quá trình chuẩn hóa ngầm định nghĩa các **lớp tương đương (equivalence classes)** của thuật ngữ (ví dụ xóa dấu chấm trong từ viết tắt) **(L4 S2)**.

Một phương án thay thế cho chuẩn hóa đối xứng là **mở rộng bất đối xứng (asymmetric expansion)** **(L4 S2)**:

- Nhập `window` $\to$ tìm `{window, windows}` **(L4 S2)**.
- Nhập `windows` $\to$ tìm `{Windows, windows, window}` **(L4 S2)**.
- Nhập `Windows` $\to$ chỉ tìm `{Windows}` (giữ tính đặc thù cho tên riêng sản phẩm phần mềm) **(L4 S2, bản ghi lời giảng)**.

Dù mở rộng bất đối xứng tiềm năng mạnh hơn, nó kém hiệu quả và phức tạp hơn nên thực tế thường dùng chuẩn hóa đối xứng **(L4 S2)**.

**Case folding** (đưa toàn bộ chữ cái về chữ thường) rất phổ biến trong IR vì người dùng thường gõ truy vấn bằng chữ thường **(L4 S3)**. Các ngoại lệ cần cân nhắc là chữ hoa xuất hiện giữa câu (như `General Motors`), hoặc cặp từ phân biệt nghĩa nhờ chữ hoa như `Fed` (Cục Dự trữ Liên bang) so với `fed`, hay `SAIL` (Stanford Artificial Intelligence Lab) so với `sail` **(L4 S3)**. Với các tác vụ như **phân tích cảm xúc**, **dịch máy (MT)** và **trích rút thông tin (IE)**, thông tin chữ hoa/thường thực sự hữu ích (ví dụ phân biệt `US` với `us`) **(L4 S3)**.

### 4.2 Lemmatization và cấu trúc hình thái học

**Lemmatization** đưa các dạng biến hình hay biến thể của từ về đúng từ mục từ điển gốc (**lemma**) **(L4 S4)**:

- `am, are, is` $\to$ `be` **(L4 S4)**
- `car, cars, car's, cars'` $\to$ `car` **(L4 S4)**
- `the boy's cars are different colors` $\to$ `the boy car be different color` **(L4 S4)**

Lemmatization rất thiết yếu trong dịch máy — ví dụ cần nhận biết động từ tiếng Tây Ban Nha `quiero` (*'tôi muốn'*) và `quieres` (*'bạn muốn'*) có cùng lemma là `querer` (*'muốn'*) **(L4 S4)**.

Việc phân tích biến thể từ dẫn tới **hình thái học (morphology)** **(L4 S5)**:

- **Hình vị (morphemes):** những đơn vị mang nghĩa nhỏ nhất cấu tạo nên từ **(L4 S5)**.
- **Gốc từ (stems):** đơn vị cốt lõi mang ý nghĩa chính **(L4 S5)**.
- **Phụ tố (affixes):** các mảnh gắn vào gốc từ, thường đảm nhiệm chức năng ngữ pháp **(L4 S5)**.

### 4.3 Stemming và thuật toán Porter

**Stemming** (bắt nguồn chủ yếu từ IR) là quá trình phụ thuộc ngôn ngữ nhằm **cắt gọt thô các phụ tố** để đưa các từ liên quan về chung một gốc/tiền tố — ngay cả khi kết quả không phải từ từ điển hợp lệ **(L4 S6)**:

- `automate(s), automatic, automation` $\to$ `automat` **(L4 S6)**.
- Ví dụ biến đổi cả đoạn: *"for example compressed and compression are both accepted as equivalent to compress."* $\to$ *"for exampl compress and compress ar both accept as equival to compress"* **(L4 S6)**.

Bộ rút gọn gốc tiếng Anh phổ biến nhất là **thuật toán Porter (Porter's algorithm)**, gồm chuỗi các luật viết lại tuần tự qua nhiều bước **(L4 S7)**:

- **Bước 1a:**
  - `sses` $\to$ `ss` (`caresses` $\to$ `caress`) **(L4 S7)**
  - `ies` $\to$ `i` (`ponies` $\to$ `poni`) **(L4 S7)**
  - `ss` $\to$ `ss` (`caress` $\to$ `caress`) **(L4 S7)**
  - `s` $\to$ $\varnothing$ (`cats` $\to$ `cat`) **(L4 S7)**
- **Bước 1b:**
  - `(*v*)ing` $\to$ $\varnothing$ (`walking` $\to$ `walk`, trong khi `sing` $\to$ `sing`) **(L4 S7)**
  - `(*v*)ed` $\to$ $\varnothing$ (`plastered` $\to$ `plaster`) **(L4 S7)**
- **Bước 2 (cho gốc dài):**
  - `ational` $\to$ `ate` (`relational` $\to$ `relate`) **(L4 S7)**
  - `izer` $\to$ `ize` (`digitizer` $\to$ `digitize`) **(L4 S7)**
  - `ator` $\to$ `ate` (`operator` $\to$ `operate`) **(L4 S7)**
- **Bước 3 (cho gốc dài hơn):**
  - `al` $\to$ $\varnothing$ (`revival` $\to$ `reviv`) **(L4 S7)**
  - `able` $\to$ $\varnothing$ (`adjustable` $\to$ `adjust`) **(L4 S7)**
  - `ate` $\to$ $\varnothing$ (`activate` $\to$ `activ`) **(L4 S7)**

### 4.4 Kiểm chứng quy tắc trên kho ngữ liệu và hình thái học chắp dính phức tạp

Vì sao Bước 1b của Porter yêu cầu `(*v*)` — tức phải có nguyên âm đứng trước `-ing` — rồi mới cắt `-ing` **(L4 S8–S9)**? Kiểm tra nhanh trên kho ngữ liệu Shakespeare bằng `grep` cho thấy lý do **(L4 S9)**:

```bash
tr -sc 'A-Za-z' '\n' < shakes.txt | grep 'ing$' | sort | uniq -c | sort -nr
```

Các kết quả đầu bảng gồm `1312 King`, `548 being`, `541 nothing`, `388 king`, `375 bring`, `358 thing`, `307 ring`, `152 something`, `145 coming`, `130 morning` — chứa rất nhiều gốc một âm tiết (`king`, `bring`, `thing`, `ring`) mà nếu cắt `-ing` sẽ phá hủy gốc từ (`k`, `br`, `th`, `r`) **(L4 S9, bản ghi lời giảng)**. Khi siết điều kiện bằng `grep '[aeiou].*ing$'`, các gốc ngắn nói trên bị loại bỏ và làm nổi lên các dạng chia `-ing` thực sự (`being`, `coming`, `having`, `living`, `loving`, `Being`, `going`), dù một số từ như `nothing`, `something`, `morning` vẫn còn sót lại **(L4 S9)**.

Cuối cùng, việc cắt hậu tố đơn giản không đủ đối với các ngôn ngữ chắp dính (agglutinative) giàu hình thái như **tiếng Thổ Nhĩ Kỳ**, nơi một từ duy nhất nối tiếp rất nhiều hình vị sản sinh **(L4 S10)**:

`Uygarlastiramadiklarimizdanmissinizcasina` (*"(cư xử) như thể bạn nằm trong số những người mà chúng tôi không thể giáo hóa"*) được tách thành **(L4 S10)**:

`Uygar` (*văn minh*) + `las` (*trở nên*) + `tir` (*khiến cho*) + `ama` (*không thể*) + `dik` (*quá khứ*) + `lar` (*số nhiều*) + `imiz` (*ngôi 1 số nhiều*) + `dan` (*cách xuất*) + `mis` (*quá khứ*) + `siniz` (*ngôi 2 số nhiều*) + `casina` (*như thể*) **(L4 S10)**.

Những ngôn ngữ như vậy đòi hỏi phân tích hình thái học / phân đoạn hình vị đầy đủ thay vì cắt đuôi thô kiểu tiếng Anh **(L4 S10)**.

## 5. Phân đoạn Câu (Sentence Segmentation)

Thành phần thứ ba của chuẩn hóa văn bản là tách văn bản liên tục thành từng câu **(L3 S2, L5 S2)**.

### 5.1 Tính mơ hồ của dấu câu và phân loại nhị phân

Dấu chấm than (`!`) và dấu chấm hỏi (`?`) là những dấu hiệu kết thúc câu tương đối rõ ràng, ít mơ hồ **(L5 S2)**. Ngược lại, **dấu chấm** (`.`) rất mơ hồ: nó có thể đánh dấu **ranh giới câu**, **từ viết tắt** (`Inc.`, `Dr.`), hoặc **con số** (`.02%`, `4.3`) **(L5 S2)**.

Do đó, phân đoạn câu được phát biểu thành bài toán **phân loại nhị phân (binary classification)**: xét mỗi dấu chấm (hoặc từ kết thúc bằng dấu câu) để quyết định `EndOfSentence` hay `NotEndOfSentence`, bằng luật viết tay, biểu thức chính quy hoặc bộ phân loại học máy **(L5 S2)**.

### 5.2 Cây quyết định, đặc trưng thiết kế và các bộ phân loại học được

Một **cây quyết định (decision tree)** đơn giản mô hình hóa quyết định này như một chuỗi câu lệnh `if-then-else` **(L5 S3, S5)**:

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

*(Cấu trúc cây từ **(L5 S3)**.)*

Các cây quyết định tinh vi hơn kết hợp cả đặc trưng dạng từ (word shape) phân loại lẫn đặc trưng số rút từ kho ngữ liệu **(L5 S4)**:

- **Kiểu chữ / dạng từ của từ chứa `.`:** `Upper`, `Lower`, `Cap` (viết hoa toàn bộ — dấu hiệu mạnh của từ viết tắt), hoặc `Number` **(L5 S4, bản ghi lời giảng)**.
- **Kiểu chữ / dạng từ của từ đứng sau `.`:** `Upper`, `Lower`, `Cap`, hoặc `Number` (từ kế tiếp viết hoa đầu từ ủng hộ mạnh ranh giới câu) **(L5 S4, bản ghi lời giảng)**.
- **Đặc trưng số (numeric features):** độ dài từ chứa `.` (từ viết tắt và acronym thường ngắn), và các xác suất theo kho ngữ liệu **(L5 S4, bản ghi lời giảng)**:

$$
P(\text{word with ``.'' occurs at end-of-}s), \qquad P(\text{word after ``.'' occurs at beginning-of-}s)
$$

Mặc dù về bản chất cây quyết định chỉ là câu lệnh `if-then-else`, việc tự tay thiết kế cấu trúc cây và chọn ngưỡng cho đặc trưng số chỉ khả thi ở quy mô rất nhỏ **(L5 S5)**. Trong thực tế, các thuật toán học máy học cả cấu trúc cây lẫn ngưỡng từ kho ngữ liệu huấn luyện có gán nhãn **(L5 S5)**. Hơn nữa, phần nghiên cứu cốt lõi nằm ở **chọn đúng đặc trưng** — chính các câu hỏi/đặc trưng xây dựng cho cây quyết định đều có thể đưa trực tiếp vào **hồi quy logistic (logistic regression)**, **SVM**, **mạng nơ-ron (neural networks)**, hoặc bất kỳ bộ phân loại nào khác **(L5 S5–S6)**.

## 6. Bổ sung (Supplementary) — Cài đặt Python minh họa

> [!note] Bổ sung (Supplementary) — Minh họa bằng thư viện chuẩn Python cho quy trình Tuần 1
> Đoạn mã Python tự chứa hoàn toàn dùng thư viện chuẩn dưới đây minh họa năm cơ chế cốt lõi của tuần học: (1) tinh chỉnh biểu thức chính quy lặp lại để tìm từ `"the"` **(L1 S8–S10)**, (2) tách từ kiểu Penn Treebank bảo toàn từ viết tắt và danh xưng **(L2, L3 S10)**, (3) phân đoạn tham lam Maximum Matching trên `thecatinthehat` và `thetabledownthere` **(L3 S14–S15)**, (4) rút gọn gốc từ kiểu Porter (Bước 1a/1b/2/3) minh họa điều kiện nguyên âm `(*v*)ing` **(L4 S7–S9)**, và (5) phân đoạn câu dựa trên luật xử lý từ viết tắt và số thập phân **(L5 S2–S4)**.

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

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **`^` bên trong và bên ngoài `[]`:** Ở ngay đầu lớp ký tự (`[^A-Z]`), `^` mang nghĩa phủ định; ở bất kỳ vị trí nào khác bên trong `[]` (`[a^b]`) nó khớp ký tự `^` theo nghĩa đen, còn bên ngoài `[]` (`^[A-Z]`) nó là neo đầu dòng **(L1 S4, S7)**.
- **`.` và `\.`:** Dấu chấm không thoát `.` khớp *bất kỳ* ký tự nào; để khớp dấu chấm thực sự ở cuối dòng phải viết `\.$` **(L1 S6–S7)**.
- **Type và token, lemma và wordform:** **Token** là một lần xuất hiện trong văn bản ($N$), còn **type** là một mục phân biệt trong tập từ vựng ($|V|$). Hai **wordform** khác nhau (`cat`, `cats`) có thể cùng thuộc một **lemma**, trong khi `US` và `us` khác nhau về chữ hoa và nghĩa **(L3 S3–S5, L4 S3)**.
- **Lemmatization và stemming:** **Lemmatization** dùng phân tích từ vựng/hình thái để trả về đúng mục từ điển (`am, is, are` $\to$ `be`), còn **stemming** cắt thô hậu tố (`revival` $\to$ `reviv`, `ponies` $\to$ `poni`) và không bảo đảm kết quả là từ hợp lệ **(L4 S4, S6–S7)**.
- **Vì sao MaxMatch thất bại ở tiếng Anh nhưng chạy tốt ở tiếng Trung:** MaxMatch hỏng trên tiếng Anh bỏ khoảng trắng vì độ dài từ tiếng Anh biến thiên mạnh (`the` + `table` bị `theta` nuốt mất), trong khi từ tiếng Trung có độ dài trung bình $2{,}4$ ký tự với độ phân tán hẹp **(L3 S13–S15)**.
- **Regex không hề lỗi thời trong NLP dùng học máy:** Ngay cả các bộ công cụ NLP xác suất/học máy lớn vẫn dùng lexer regex tất định (như JFlex trong Stanford CoreNLP) và dùng regex làm đặc trưng khái quát hóa trong bộ phân loại **(L1 S11, L2)**.

## Tóm tắt

- **Biểu thức chính quy** cung cấp ngôn ngữ mẫu hình thức (`[]`, `[^]`, `|`, `?`, `*`, `+`, `.`, `^`, `$`) mà quá trình thiết kế luôn phải cân bằng **precision** (giảm dương tính giả Type I) và **recall** (giảm âm tính giả Type II) **(L1 S2–S11)**.
- **Các bộ lexer NLP thực tế** như Stanford English Tokenizer (`JFlex`) kết hợp các danh sách tuyển dài với những biểu thức nhiều nhánh có cấu trúc (như số điện thoại) nhằm tránh khớp nhầm số thông thường **(L2)**.
- **Tách từ** chia văn bản liên tục thành các token đồng thời giải quyết bài toán dấu nháy đơn, dạng rút gọn, gạch nối, tên riêng đa từ, danh từ ghép (tiếng Đức) và chữ viết không khoảng trắng (tiếng Trung/Nhật, nơi **MaxMatch** làm thuật toán cơ sở tham lam) **(L3 S2–S15)**.
- **Chuẩn hóa từ** đưa dạng truy vấn và tài liệu về thống nhất qua lớp tương đương, case folding, **lemmatization**, hoặc **Porter stemming** (với kiểm chứng ngữ liệu như `grep '[aeiou].*ing$'` tránh cắt nhầm các gốc như `sing` và `king`) **(L4 S2–S10)**.
- **Phân đoạn câu** xem dấu chấm mơ hồ (cuối câu so với từ viết tắt và số) như bài toán **phân loại nhị phân** dựa trên các đặc trưng cây quyết định, có thể chuyển thẳng sang hồi quy logistic, SVM hay mạng nơ-ron **(L5 S2–S6)**.

## Câu hỏi ôn tập

1. Vì sao tìm kiếm bằng `[^a-zA-Z][tT]he[^a-zA-Z]` cải thiện hơn `[tT]he`, và nó vẫn còn hạn chế gì ở ranh giới dòng? **(L1 S8–S10)**
2. Trong biểu thức số điện thoại của Stanford English Tokenizer, vì sao định dạng dùng dấu chấm được tách thành một nhánh tuyển riêng ở mức cao nhất, và vì sao số điện thoại Pháp dạng từng cặp số cách khoảng trắng lại bị bỏ qua? **(L2)**
3. Trong đường ống UNIX `tr 'A-Z' 'a-z' < shakes.txt | tr -sc 'A-Za-z' '\n' | sort | uniq -c | sort -n -r`, vì sao chữ cái đơn `d` lại lọt vào top 10 token xuất hiện nhiều nhất? **(L3 S9)**
4. Vì sao thuật toán tham lam **Maximum Matching** phân đoạn sai `Thetabledownthere` trong tiếng Anh nhưng lại cho kết quả tốt trên tiếng Trung? **(L3 S13–S15)**
5. Vì sao Bước 1b của Porter đòi hỏi phải có nguyên âm đứng trước (`(*v*)ing -> ø`), và làm thế nào kiểm chứng sự cần thiết đó trên một kho ngữ liệu bằng công cụ UNIX? **(L4 S7–S9)**
6. Phân biệt **case folding**, **lemmatization** và **stemming** — khi nào việc giữ chữ hoa hoặc phân đoạn hình vị đầy đủ (như ở tiếng Thổ Nhĩ Kỳ) là bắt buộc? **(L4 S3–S10)**
7. Vì sao phân đoạn câu được mô hình hóa thành phân loại nhị phân tại dấu chấm, và vì sao ngưỡng của cây quyết định thường được học từ kho ngữ liệu thay vì tự đặt bằng tay? **(L5 S2–S5)**

> [!question]- Đáp án ngắn
> 1. `[tT]he` gây lỗi dương tính giả Type I (`other`, `there`, `theology`, `blithe`); việc đòi hỏi ký tự không phải chữ cái ở hai phía loại bỏ các trường hợp lồng trong từ khác. Tuy nhiên `[^a-zA-Z]` phải tiêu thụ một ký tự thực sự, nên vẫn bỏ sót `"The"` ở ngay đầu dòng/chuỗi và `"the"` ở ngay cuối dòng/chuỗi — khi đó cần neo (`^`, `$`) hoặc ranh giới từ (`\b`).
> 2. Tách nhánh dùng dấu chấm bảo đảm ký tự `.` xuất hiện nhất quán nhằm không khớp nhầm số thập phân bất kỳ. Số điện thoại Pháp (các cặp chữ số cách nhau bởi khoảng trắng) không phải khó viết về mặt mẫu, mà bị bỏ qua vì sẽ gây quá nhiều dương tính giả trên những dãy số cách khoảng trắng bình thường trong văn bản.
> 3. `tr -sc 'A-Za-z' '\n'` thay mọi ký tự không phải chữ cái — kể cả dấu nháy đơn — bằng ký tự xuống dòng. Do đó các dạng rút gọn như `I'd`, `he'd`, `you'd` bị tách thành `I` + `d`, `he` + `d`, `you` + `d`, tạo ra hàng nghìn token `d` đứng riêng.
> 4. Tiếng Anh pha trộn từ ngắn (`the`) và từ dài (`theta`) trùng tiền tố khiến tham lam khớp dài nhất tách nhầm thành `theta bled own there`. Từ tiếng Trung có độ dài trung bình $2{,}4$ ký tự và đồng đều hơn nhiều, nên tham lam khớp dài nhất ít khi vượt quá ranh giới từ đúng.
> 5. Nếu thiếu điều kiện nguyên âm đi trước `(*v*)`, hậu tố `-ing` sẽ bị cắt khỏi các gốc một âm tiết như `sing`, `king`, `bring`, `thing`, `ring`. So sánh đầu ra của `grep 'ing$'` với `grep '[aeiou].*ing$'` trên kho ngữ liệu Shakespeare cho thấy ngay các gốc này biến mất trong khi các dạng biến hình thực sự (`being`, `coming`, `having`) được giữ lại.
> 6. Case folding chuyển toàn bộ về chữ thường (hữu ích trong IR, có hại trong MT/IE/SA khi cần phân biệt `US` với `us` hay `Fed` với `fed`); lemmatization đưa từ về đúng mục từ điển (`am, is, are` $\to$ `be`); stemming cắt đuôi thô (`revival` $\to$ `reviv`). Các ngôn ngữ chắp dính như tiếng Thổ Nhĩ Kỳ ghép nhiều phụ tố ngữ pháp lên cùng một gốc nên cần phân đoạn hình vị đầy đủ thay vì cắt hậu tố kiểu tiếng Anh.
> 7. Khác với `!` và `?`, dấu chấm `.` mơ hồ giữa cuối câu, từ viết tắt (`Inc.`, `Dr.`) và số (`.02%`, `4.3`). Cây phân loại thuần hạng mục đơn giản có thể viết tay, nhưng các tập đặc trưng thực tế chứa đặc trưng số (độ dài từ, xác suất ranh giới) có cấu trúc phân nhánh và ngưỡng tối ưu quá khó chọn thủ công nên phải học từ kho ngữ liệu có gán nhãn.

## Tài liệu tham khảo

- Slide bài giảng Coursera NLP Tuần 1 (tài liệu riêng tư, không xuất bản): `slides 01-02-regexp (local teaching source)`, `slides 01-02-wordtok (local teaching source)`, `slides 01-02-normalization (local teaching source)`, `slides 01-02-sentsegment (local teaching source)`.
- Bản ghi lời giảng Coursera NLP Tuần 1 (tài liệu riêng tư, không xuất bản): các bài nhỏ `1.` đến `5.` (`2 - 1` đến `2 - 5`).

Quay lại [[vi/Library/natural-language-processing/coursera/index|Natural Language Processing Coursera]] · [[vi/Library/natural-language-processing/index|Natural Language Processing]].
