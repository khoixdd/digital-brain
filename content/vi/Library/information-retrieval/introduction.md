---
title: Bài 1 — Giới thiệu về Truy xuất thông tin (Introduction to Information Retrieval)
note_id: information-retrieval-introduction
lang: vi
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
translation_status: current
source_revision: 61f2101184a6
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

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `w1-Introduction (local teaching source)` (slide 1–37; slide 5 ghi nhận nguồn các slide 5–37 từ Hongning W. @UVa). Ký hiệu **(S12)** nghĩa là slide số 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn và danh sách thường trình bày lại nội dung bài giảng, kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** là phần giải thích, ngữ cảnh giáo trình, ví dụ minh họa và code chạy được thêm vào để hỗ trợ việc học; chúng không có trong slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Trọng tâm thi.** Mục **Trọng tâm thi** ở gần cuối liệt kê những gì đề thi dễ hỏi và những ý dễ nhầm lẫn.

## Vì sao bài này quan trọng

Mỗi ngày bạn gõ vài từ vào ô tìm kiếm và, chưa tới một giây, nhận được một danh sách ngắn các trang lấy ra từ hàng tỉ trang. **Truy xuất thông tin (information retrieval, IR)** là lĩnh vực làm được điều đó: cho một bộ sưu tập tài liệu lớn và một truy vấn ngắn, tìm những tài liệu đáp ứng tốt nhất điều người dùng muốn, và đặt tài liệu tốt nhất lên đầu. Bài đầu tiên này giải thích vì sao bài toán tồn tại (thông tin quá nhiều, và phần lớn là văn bản tự do chứ không phải bảng), lĩnh vực ra đời từ đâu, một hệ thống IR nhận vào và trả ra gì, và IR khác cơ sở dữ liệu cũng như xử lý ngôn ngữ tự nhiên ra sao. Mỗi bài sau của môn học lấp đầy một phần của bức tranh được vẽ ở đây.

Trong kế hoạch giảng dạy của đề cương môn Information Retrieval (§5), bài giảng này tương ứng với buổi **S01: Course Introduction** (suy ra từ tên tệp `w1-Introduction (local teaching source)`) và phục vụ các chuẩn đầu ra G1.1, G1.3, G4.1 và G4.2 (đề cương §3–§4). Bài học giới thiệu **truy xuất thông tin (information retrieval — IR)** là gì, vì sao IR thiết yếu để xử lý tình trạng quá tải thông tin và dữ liệu phi cấu trúc, lịch sử phát triển của lĩnh vực từ khoa học thư viện và hệ thống *memex* năm 1945 của Vannevar Bush đến các công cụ tìm kiếm web hiện đại, những khái niệm cốt lõi tạo nên một hệ thống IR, và vị trí của IR trong tương quan với cơ sở dữ liệu (DBs), xử lý ngôn ngữ tự nhiên (NLP), học máy (ML) cùng các ngành liên quan.

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- giải thích vì sao cần đến truy xuất thông tin dựa trên hiện tượng quá tải thông tin và tốc độ tăng trưởng của dữ liệu phi cấu trúc;
- trình bày các cột mốc lịch sử chính của IR từ Vannevar Bush (1945) qua Cranfield, SMART và TREC đến các công cụ tìm kiếm web;
- phát biểu bài toán IR điển hình (tập tài liệu, chuỗi truy vấn, danh sách tài liệu được xếp hạng), phân biệt lexical gap với semantic gap, và giải thích vì sao tính liên quan (relevance) mang tính chủ quan;
- nhận diện năm đòi hỏi đối với công cụ tìm kiếm hiện đại và các ứng dụng IR ngoài tìm kiếm web;
- so sánh IR với hệ cơ sở dữ liệu (DBs) và xử lý ngôn ngữ tự nhiên (NLP), đồng thời giải thích xu hướng hội tụ giữa các lĩnh vực này.

**Lộ trình.**

1. Phạm vi môn học và giáo trình (§1).
2. IR là gì và vì sao cần nó: quá tải thông tin và dữ liệu phi cấu trúc (§2).
3. Lịch sử ngắn gọn, từ mục lục thư viện và memex của Bush tới công cụ tìm kiếm web (§3).
4. Các khái niệm cốt lõi: truy vấn, tài liệu, độ liên quan, và bài toán IR điển hình (§4).
5. Công cụ tìm kiếm hiện đại phải làm được gì, và IR ngoài tìm kiếm web (§5).
6. IR liên hệ với cơ sở dữ liệu, NLP và các lĩnh vực khác thế nào (§6).
7. Một công cụ tìm kiếm tí hon bằng Python (§7, bổ sung).

**Trước khi bắt đầu:** không cần bài nào trước. Biết danh sách, từ điển (map) và vòng lặp là gì sẽ giúp ích cho ví dụ Python tùy chọn ở §7.

## 1. Phạm vi môn học và giáo trình

### 1.1 Thông tin môn học

Information Retrieval giới thiệu lĩnh vực truy xuất thông tin và trình bày các kỹ thuật nền tảng để xử lý thông tin (S1–S2; xem thêm đề cương §2). Bài giảng liệt kê các chủ đề cốt lõi sau (S2):

- **The Boolean Models** (Các mô hình Boolean)
- **The Vector Space Model:** Term Weighting and Scoring, TF-IDF (Mô hình không gian vector: gán trọng số từ, tính điểm, TF-IDF)
- **Index Construction:** Storing and Accessing (Xây dựng chỉ mục: lưu trữ và truy cập)
- **Documents Categorization and Clustering** (Phân loại và phân cụm tài liệu)
- **Relevance Feedback and Query Expansion** (Phản hồi liên quan và mở rộng truy vấn)
- **Evaluation in Information Retrieval** (Đánh giá trong truy xuất thông tin)
- **Link Analysis** *(tùy chọn)* (Phân tích liên kết)
- **Visual Information Retrieval System** *(Image Retrieval)* (Hệ thống truy xuất thông tin trực quan / truy xuất ảnh)

> [!note] Bổ sung (Supplementary) — đối chiếu với đề cương môn học
> Đề cương chính thức (§2–§5) mở rộng rõ hơn phần truy xuất hình ảnh và thiết kế hệ thống của môn học, bổ sung các buổi chuyên biệt về **web crawling** (S02), **local features** (S05), **bag of visual features** (S06), **image encoding** (S11), **interface design** (S12), **query operations** (S13) và **interactive search** (S14).

### 1.2 Giáo trình và tài liệu tham khảo

Giáo trình chính và các sách tham khảo trên slide trùng khớp với đề cương §7 (S3–S4):

- **Giáo trình chính (S3):** Christopher D. Manning, Prabhakar Raghavan và Hinrich Schütze, *Introduction to Information Retrieval*, Cambridge University Press, 2008 (bản trực tuyến: `http://www-nlp.stanford.edu/IR-book/`).
- **Tài liệu tham khảo thêm (S4):**
  - Ricardo Baeza-Yates và Berthier Ribeiro-Neto, *Modern Information Retrieval*, Addison-Wesley, 2011.
  - Stefan Büttcher, Charles L. A. Clarke và Gordon V. Cormack, *Information Retrieval: Implementing and Evaluating Search Engines*, MIT Press, 2010.

## 2. Truy xuất thông tin là gì và vì sao chúng ta cần nó?

### 2.1 Định nghĩa truy xuất thông tin

Slide 5 (ghi nhận nguồn từ Hongning W. @UVa) minh họa ảnh chụp kết quả tìm kiếm Google cho `"information retrieval"` (`About 11,200,000 results (0.31 seconds)`), làm nổi bật định nghĩa từ Wikipedia (S5):

> "Information retrieval is the activity of obtaining information resources relevant to an information need from a collection of information resources. Searches can be based on metadata or on full-text indexing." (S5)
> *(Truy xuất thông tin là hoạt động thu nhận các tài nguyên thông tin phù hợp với một nhu cầu thông tin từ một tập hợp các tài nguyên thông tin. Quá trình tìm kiếm có thể dựa trên siêu dữ liệu hoặc trên đánh chỉ mục toàn văn.)*

> [!note] Bổ sung (Supplementary) — định nghĩa trong giáo trình (Manning et al., Chương 1)
> Trong *Introduction to Information Retrieval* (§1.1), Manning, Raghavan và Schütze đưa ra cách phát biểu mang góc nhìn khoa học máy tính bổ sung: IR là *"tìm kiếm tư liệu (thường là văn bản) có bản chất phi cấu trúc (thường là text) nhằm thỏa mãn một nhu cầu thông tin từ bên trong các bộ sưu tập lớn (thường được lưu trên máy tính)."* Cả hai định nghĩa đều nhấn mạnh ba thành phần: một **bộ sưu tập lớn**, một **nhu cầu thông tin (information need)**, và **tính liên quan (relevance)** thay vì tra cứu theo lược đồ cứng.

### 2.2 Quá tải thông tin và quy mô dữ liệu

Vì sao chúng ta cần IR? Thứ nhất, để đối phó với tình trạng **quá tải thông tin (information overload)** (S6, S12):

> "It refers to the difficulty a person can have understanding an issue and making decisions that can be caused by the presence of too much information." — Wikipedia (S6)
> *(Thuật ngữ này chỉ sự khó khăn mà một người có thể gặp phải khi tìm hiểu một vấn đề và đưa ra quyết định do sự hiện diện của quá nhiều thông tin.)*

Slide 7–8 minh họa quy mô tạo sinh dữ liệu hiện đại (S7–S8):

- **Mỗi phút trên internet (Domo, *2018 Every Minute of the Day*, S7):** Google thực hiện **3,877,140** lượt tìm kiếm; người dùng YouTube xem **4,333,560** video; người dùng Twitter gửi **473,400** tweet; người dùng Instagram đăng **49,380** ảnh; **12,986,111** tin nhắn văn bản được gửi đi; người dùng Netflix xem trực tuyến **97,222** giờ video; The Weather Channel nhận **18,055,555** yêu cầu dự báo thời tiết; người dùng tại Mỹ tiêu thụ **3,138,420 GB** dữ liệu internet; và Amazon giao **1,111** kiện hàng.
- **Dân số số toàn cầu (We Are Social / Hootsuite, *Digital Around the World in 2020*, tháng 1/2020, S8):** trên tổng dân số thế giới **7.75 tỷ** (tỷ lệ đô thị hóa 55%), có **5.19 tỷ** người dùng điện thoại di động riêng biệt (độ phủ 67%), **4.54 tỷ** người dùng internet (độ phủ 59%), và **3.80 tỷ** người dùng mạng xã hội hoạt động (độ phủ 49%).

Slide 12 tổng kết thông điệp bằng bức ảnh một thư viện hình tròn nhiều tầng rộng lớn: *"You are here!"* (bạn đang đứng dưới sàn) trong khi *"What you want"* (cuốn sách bạn cần) nằm trên một kệ cao ở phía xa — IR là công cụ thiết yếu để xử lý tình trạng quá tải thông tin (S12).

### 2.3 Sự thống trị của dữ liệu phi cấu trúc

Thứ hai, IR cần thiết để xử lý **dữ liệu phi cấu trúc (unstructured data)** (S9–S11):

- **Dữ liệu có cấu trúc vs. dữ liệu phi cấu trúc (S9):** Trong khi hệ cơ sở dữ liệu là lựa chọn tốt cho **dữ liệu có cấu trúc (structured data)**, **dữ liệu phi cấu trúc** chiếm ưu thế vượt trội — bao gồm văn bản trong trang web hoặc email, hình ảnh, âm thanh và video — và có **ngữ nghĩa chưa biết trước (unknown semantic meaning)** (S9).
- Slide 9 trích dẫn Merrill Lynch: *"85 percent of all business information exists as unstructured data"* *(85% toàn bộ thông tin doanh nghiệp tồn tại dưới dạng dữ liệu phi cấu trúc)* (S9).
- **Tăng trưởng được thúc đẩy bởi dữ liệu phi cấu trúc (S10):** Biểu đồ tăng trưởng dữ liệu trên S10 cho thấy tổng lượng dữ liệu tăng từ **37.4 Exabytes** năm 2013 lên **125 Exabytes** năm 2017. Đến năm 2017, **79.2%** là dữ liệu phi cấu trúc (lưu qua ứng dụng và kho lưu trữ số, tăng trưởng **42.5% mỗi năm**), so với **20.8%** dữ liệu có cấu trúc (lưu trong cơ sở dữ liệu và bản sao lưu, tăng trưởng **22.4% mỗi năm**) (S10).
- **Các loại thông tin phi cấu trúc (S11):**
  - Văn bản (Text): Trang web, sách, bài báo, bài nghiên cứu, báo cáo, thư từ, blog, …
  - Hội thoại (Conversational): Email, tweet, bình luận, …
  - Đồ họa & hình ảnh, bài trình chiếu
  - Tiếng nói & video
  - Bản đồ & ảnh vệ tinh
  - Thông tin doanh nghiệp địa phương, danh bạ vàng (yellow pages), …

> [!question]- Tự kiểm tra — vì sao cần IR?
> - Trong một câu, truy xuất thông tin là gì? *Tìm, trong một bộ sưu tập lớn gồm chủ yếu dữ liệu phi cấu trúc (thường là văn bản), những mục đáp ứng một nhu cầu thông tin (S5).*
> - Nêu hai lý do trong bài giảng vì sao cần IR. *Quá tải thông tin, và phần lớn dữ liệu là phi cấu trúc, tăng nhanh hơn dữ liệu có cấu trúc (S6–S12).*

## 3. Lịch sử truy xuất thông tin và tìm kiếm web

### 3.1 Nguồn gốc ý tưởng và các cột mốc nghiên cứu chính

Ý tưởng nền tảng của IR được phổ biến trong bài báo tiên phong năm 1945 *"As We May Think"* của Vannevar Bush (S13):

- *"Wholly new forms of encyclopedias will appear, ready-made with a mesh of associative trails running through them, ready to be dropped into the memex and there amplified."* $\rightarrow$ báo trước sự ra đời của **World Wide Web (WWW)** (S13).
- *"A memex is a device in which an individual stores all his books, records, and communications, and which is mechanized so that it may be consulted with exceeding speed and flexibility."* $\rightarrow$ báo trước **Search engine** (công cụ tìm kiếm) (S13).

Slide 14 chia **các cột mốc nghiên cứu chính** thành bốn giai đoạn (S14):

| Giai đoạn | Các cột mốc tiêu biểu |
| --- | --- |
| **Cuối thập niên 1950–1960** *(nền móng của lĩnh vực)* | Công trình của Luhn về đánh chỉ mục tự động; phương pháp luận đánh giá Cranfield và các thực nghiệm chỉ mục của Cleverdon; các nghiên cứu sớm của Salton trên hệ thống SMART và thực nghiệm đi kèm (S14). |
| **Thập niên 1970–1980** *(các mô hình truy xuất)* | Mô hình không gian vector (Vector space model); các mô hình xác suất (Probabilistic models) (S14). |
| **Thập niên 1990** *(phát triển mô hình & bài toán mới)* | Mô hình ngôn ngữ (Language models); đánh giá TREC; tìm kiếm web (Web search) (S14). |
| **Từ năm 2000–nay** *(quy mô Web & giao thoa liên ngành)* | Học để xếp hạng (Learning to rank); khả năng mở rộng (ví dụ: MapReduce); tìm kiếm thời gian thực (Real-time search) (S14). |

### 3.2 Công cụ tìm kiếm web như chất xúc tác công nghiệp

World Wide Web tạo ra sự bùng nổ thông tin công bố và trở thành chất xúc tác công nghiệp chính thúc đẩy đổi mới các kỹ thuật IR (S15):

- **Công cụ tìm kiếm web đầu tiên (2/9/1993):** *"Oscar Nierstrasz tại Đại học Geneva đã viết một loạt script Perl định kỳ sao lưu các trang này và viết lại chúng sang một định dạng chuẩn."* (S15).
- **Năm 1994:** **Lycos** (khởi nguồn từ Đại học Carnegie Mellon — CMU) ra mắt và trở thành một dự án thương mại lớn (S15).
- **Sự bùng nổ của ngành công cụ tìm kiếm:** Magellan, Excite, Infoseek, Inktomi, Northern Light, AltaVista, Yahoo!, Google và Bing (S15).

Các slide 16–18 minh họa **thị phần công cụ tìm kiếm toàn cầu** qua nhiều khu vực và thời điểm (S16–S18):

- **Châu Âu, tháng 8/2020 (StatCounter GlobalStats, S16):** Google **93.24%**, Bing **3.06%**, Yandex RU **1.45%**, Yahoo! **0.84%**, DuckDuckGo **0.54%**, Ecosia **0.31%**.
- **Thị phần theo quốc gia (bản đồ StatCounter 2018, S17):** Google chiếm ưu thế ở châu Mỹ, Tây Âu, Ấn Độ (**97.35%**), Hàn Quốc (**84.41%**), Úc (**93.16%**) và Nhật Bản (**70.31%**, với Yahoo! đạt **24.03%**), trong khi các công cụ nội địa dẫn đầu ở Nga (**Yandex 51.08%** so với Google 45.27%, Mail.ru 2.12%) và Trung Quốc (**Baidu 70.26%**, Shenma 19%, Haosou 4.26%, Sogou 3.71%).
- **Các công cụ tìm kiếm hàng đầu năm 2019 (bản đồ FirstSiteGuide, S18):** thể hiện phân bố toàn cầu tương tự giữa Google, Yandex, Baidu, Shenma, Haosou, Mail.ru, Yahoo! và Bing.

### 3.3 Truy xuất thông tin trước khi có máy tính

Trước khi máy tính ra đời, việc truy xuất thông tin dựa vào các hệ thống chỉ mục vật lý như **tủ phiếu mục lục thư viện (card catalog)** — những ngăn kéo gỗ chứa các thẻ chỉ mục được sắp xếp theo chủ đề, tác giả hoặc nhan đề để tìm sách mà không cần duyệt qua từng kệ (S19).

> [!note] Bổ sung (Supplementary) — từ tủ phiếu mục lục đến chỉ mục đảo
> Tủ phiếu thư viện tách biệt **tìm kiếm** khỏi **lưu trữ**: thay vì đi dọc từng dãy giá và mở từng cuốn sách (duyệt tuyến tính), người đọc tra một thẻ đã sắp xếp để lấy ký hiệu xếp giá. Trong IR số hóa, **chỉ mục đảo (inverted index)** đóng vai trò hoàn toàn tương tự ở quy mô khổng lồ, ánh xạ mỗi từ khóa tới danh sách mã tài liệu (postings) chứa từ đó — đây là cấu trúc dữ liệu trung tâm sẽ học ở Bài 2 và Chương 1 của Manning et al.

## 4. Các khái niệm cốt lõi và bài toán IR điển hình

### 4.1 Ba khái niệm cốt lõi trong IR

Slide 20 xác định ba khối nền tảng của một hệ thống IR (S20):

1. **Biểu diễn truy vấn (Query representation):** chuyển truy vấn của người dùng thành dạng có thể đối khớp, đồng thời giải quyết hai thách thức căn bản:
   - **Khoảng cách từ vựng (Lexical gap):** sự khác nhau về hình thái bề mặt của từ, ví dụ *say* và *said* (S20).
   - **Khoảng cách ngữ nghĩa (Semantic gap):** sự khác nhau về cách diễn đạt từ ngữ cho cùng một ý niệm, ví dụ *ranking model* và *retrieval method* (S20).
2. **Biểu diễn tài liệu (Document representation):** tổ chức tài liệu bằng một **cấu trúc dữ liệu chuyên biệt để truy cập hiệu quả** (như chỉ mục đảo), đồng thời xử lý **lexical gap** và **semantic gap** (S20).
3. **Mô hình truy xuất (Retrieval model):** các thuật toán tìm ra những tài liệu **liên quan nhất (most relevant)** cho nhu cầu thông tin đã cho (S20).

### 4.2 Bài toán IR điển hình và luồng hệ thống

Một cách hình thức, **bài toán IR điển hình** được định nghĩa như sau (S21):

- **Cho trước (Given):**
  - Một tập văn bản ngôn ngữ tự nhiên (corpus of textual natural-language documents).
  - Một truy vấn người dùng dưới dạng chuỗi văn bản.
- **Tìm (Find):**
  - Một **tập tài liệu được xếp hạng (ranked set of documents)** có liên quan đến truy vấn.

Slide 22 minh họa luồng tương tác tổng quát của **IR System** (S22):

```mermaid
flowchart LR
  U["User with information need"] -->|Query String| IR["IR System"]
  C[("Document corpus")] --> IR
  IR --> R["Ranked Documents: 1. Doc1, 2. Doc2, 3. Doc3, ..."]
```

### 4.3 Tính liên quan (Relevance)

Khác với việc khớp bản ghi chính xác, **tính liên quan (relevance)** là một **đánh giá mang tính chủ quan** và có thể bao gồm nhiều khía cạnh (S23):

- Đúng **chủ đề (proper subject)**.
- Có tính **thời sự / kịp thời (timely)** (thông tin mới).
- Có tính **uy tín / thẩm quyền (authoritative)** (từ nguồn đáng tin cậy).
- Thỏa mãn mục tiêu của người dùng và cách người dùng dự định sử dụng thông tin đó (**information need**) (S23).

> [!note] Bổ sung (Supplementary) — nhu cầu thông tin và chuỗi truy vấn
> Như Manning et al. (Chương 1) nhấn mạnh, **nhu cầu thông tin (information need)** là chủ đề hay bài toán thực sự mà người dùng muốn giải quyết, còn **truy vấn (query)** chỉ là chuỗi từ khóa không hoàn hảo mà người dùng gõ vào ô tìm kiếm để diễn đạt nhu cầu đó. Vì tính liên quan được đánh giá theo *nhu cầu thông tin* chứ không phải chỉ theo *chuỗi truy vấn*, một hệ thống có thể khớp đúng mọi từ khóa trong truy vấn mà vẫn trả về tài liệu không liên quan (chẳng hạn sai nghĩa từ, thông tin lỗi thời hoặc nguồn kém tin cậy).

> [!question]- Tự kiểm tra — bài toán IR
> - Đầu vào và đầu ra của bài toán IR điển hình là gì? *Đầu vào: một bộ sưu tập tài liệu và một chuỗi truy vấn. Đầu ra: danh sách tài liệu liên quan đã xếp hạng (S21).*
> - *say* và *said*, *ranking model* và *retrieval method*: cặp nào là khoảng cách từ vựng, cặp nào là khoảng cách ngữ nghĩa? *Cặp đầu là từ vựng (dạng từ khác nhau); cặp sau là ngữ nghĩa (từ khác nhau, nghĩa liên quan) (S20).*
> - Vì sao nói độ liên quan mang tính chủ quan? *Nó phụ thuộc vào chủ đề, tính thời sự, độ uy tín và mục đích riêng của người dùng (nhu cầu thông tin), vốn khác nhau giữa các người dùng (S23).*

## 5. Công cụ tìm kiếm hiện đại và IR ngoài tìm kiếm web

### 5.1 Sự tiến hóa của công cụ tìm kiếm hiện đại

Các slide 24–25 đối chiếu giao diện tìm kiếm web thời kỳ đầu với công cụ tìm kiếm hiện đại (S24–S25):

- **Thời kỳ trước đây (In old times, S24):** Các cổng thông tin đời đầu như Yahoo! kết hợp danh mục phân loại thủ công với ô tìm kiếm cơ bản, còn giao diện Google! Beta năm 1998/1999 chỉ gồm ô nhập từ khóa tối giản và một số liên kết thư mục.
- **Thời kỳ hiện đại (Modern time, S25):** Dùng trang kết quả Google hiện đại cho truy vấn `uva` (`About 103,000,000 results (0.65 seconds)`), slide 25 chỉ ra **năm đòi hỏi** mà một công cụ tìm kiếm hiện đại phải đáp ứng đồng thời:
  1. **Đòi hỏi về khả năng hiểu (Demand of understanding):** diễn giải các truy vấn ngắn hoặc mơ hồ như `uva` (hiểu là *University of Virginia*, đồng thời hỗ trợ tìm kiếm bằng giọng nói).
  2. **Đòi hỏi về hiệu năng (Demand of efficiency):** tìm kiếm trên kho dữ liệu web khổng lồ với độ trễ dưới một giây (`0.65 seconds`).
  3. **Đòi hỏi về độ chính xác (Demand of accuracy):** xếp trang chủ chính thức có thẩm quyền (`The University of Virginia — www.virginia.edu`) lên vị trí đầu tiên.
  4. **Đòi hỏi về tính đa dạng (Demand of diversity):** kết hợp nhiều loại kết quả khác nhau trên cùng một trang (liên kết web, dải hình ảnh cho *university of virginia*, tin tức/bài viết).
  5. **Đòi hỏi về sự tiện lợi (Demand of convenience):** hiển thị các bảng tri thức có cấu trúc (bản đồ và chỉ đường, nhà sáng lập, năm thành lập 1819, linh vật, bài đăng gần đây) ngay trên trang kết quả để người dùng có câu trả lời tức thì.

### 5.2 IR không chỉ là tìm kiếm web

Tìm kiếm web chỉ là một lĩnh vực nổi bật của IR; kỹ thuật truy xuất thông tin còn là nền tảng của nhiều ứng dụng khác (S26–S30):

| Lĩnh vực ứng dụng | Ví dụ trên slide | Mối liên hệ cốt lõi với IR |
| --- | --- | --- |
| **Gợi ý (Recommendation)** (S26) | Gợi ý sách của Amazon *"Recommended Based on Your Browsing History"* (các sách đại số tuyến tính). | Đối khớp sở thích/lịch sử người dùng (nhu cầu thông tin ẩn) với danh sách mục được xếp hạng. |
| **Hỏi đáp (Question answering)** (S27) | WolframAlpha trả lời *"how to calculate derivative of gamma function"* bằng công thức $\frac{d}{dx}(\Gamma(x)) = \Gamma(x)\psi^{(0)}(x)$. | Trả về câu trả lời trực tiếp, chính xác thay vì một danh sách tài liệu. |
| **Khai phá văn bản (Text mining)** (S28) | Word cloud và mô hình chủ đề xác suất (D. M. Blei, *Probabilistic Topic Models*, CACM 2012, minh họa sơ đồ LDA và phân bố chủ đề). | Khám phá các chủ đề ẩn và mẫu thông tin trên tập văn bản lớn. |
| **Quảng cáo trực tuyến (Online advertising)** (S29) | Các khối quảng cáo tài trợ phía trên và bên cạnh kết quả tự nhiên cho truy vấn `"health care"` trên Google. | Đối khớp và xếp hạng quảng cáo phù hợp với truy vấn người dùng theo thời gian thực. |
| **Tìm kiếm doanh nghiệp (Enterprise search)** (S30) | Web search + desktop search, minh họa qua công cụ *People/Web Search* nội bộ của U.Va. | Truy xuất thông tin nhân sự, email, tệp tin và trang mạng nội bộ trong một tổ chức. |

## 6. Các lĩnh vực liên quan và ranh giới bộ môn

### 6.1 Bản đồ liên ngành và các hội nghị khoa học

Slide 31 và slide 36 đặt **Information Retrieval** ở giao điểm của một bản đồ liên ngành trải rộng giữa **Toán học / Thuật toán (Mathematics / Algorithms)** ở một bên và **Ứng dụng / Hệ thống (Applications / Systems)** ở bên kia (S31, S36):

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

Slide 36 (*"What to read?"*) liệt kê các hội nghị khoa học hàng đầu của IR và những cộng đồng lân cận (S36):

- **Information Retrieval:** SIGIR, WWW, WSDM, CIKM
- **Machine Learning / Pattern Recognition:** ICML, NIPS (NeurIPS), UAI
- **Natural Language Processing:** ACL, EMNLP, COLING
- **Data Mining:** KDD, ICDM, SDM
- **Databases:** SIGMOD, VLDB, ICDE

### 6.2 IR và Cơ sở dữ liệu (DBs)

Slide 32 đối chiếu IR truyền thống với hệ cơ sở dữ liệu, còn slide 33 cho thấy hai lĩnh vực đang xích lại gần nhau (S32–S33):

| Tiêu chí | Information Retrieval (S32) | Database Systems (S32) |
| --- | --- | --- |
| **Loại dữ liệu** | Dữ liệu phi cấu trúc | Dữ liệu có cấu trúc |
| **Ngữ nghĩa đối tượng** | Ngữ nghĩa mang tính chủ quan | Ngữ nghĩa của từng đối tượng được định nghĩa rõ ràng |
| **Truy vấn** | Truy vấn từ khóa đơn giản | Ngôn ngữ truy vấn có cấu trúc (ví dụ: SQL) |
| **Chế độ đối khớp** | Truy xuất dựa trên tính liên quan | Truy xuất chính xác |
| **Mối quan tâm chính** | Tính hiệu quả (effectiveness) là vấn đề hàng đầu, dù hiệu năng (efficiency) cũng quan trọng | Nhấn mạnh vào hiệu năng (efficiency) |

**IR và DBs đang tiến gần nhau hơn (S33):**

- **IR $\Rightarrow$ DBs:** Tìm kiếm xấp xỉ và tìm kiếm toàn văn đã được tích hợp trong các hệ cơ sở dữ liệu hiện đại, ví dụ trong MySQL (S33):

```sql
SELECT * FROM articles
WHERE MATCH (title,body) AGAINST ('database');
```

- **DBs $\Rightarrow$ IR:** Dùng trích xuất thông tin (information extraction) để chuyển dữ liệu phi cấu trúc thành dữ liệu có cấu trúc; biểu diễn bán cấu trúc (như dữ liệu XML) cho phép truy vấn kết hợp tìm kiếm văn bản với ràng buộc cấu trúc (S33).

### 6.3 IR và Xử lý ngôn ngữ tự nhiên (NLP)

Slide 34 so sánh IR với NLP, và slide 35 nêu rõ sự giao thoa giữa hai lĩnh vực (S34–S35):

| Tiêu chí | Information Retrieval (S34) | Natural Language Processing (S34) |
| --- | --- | --- |
| **Phương pháp tiếp cận** | Các phương pháp tính toán (computational) | Các phương pháp nhận thức, ký hiệu và tính toán |
| **Mức độ phân tích ngôn ngữ** | Hiểu ngôn ngữ theo hướng thống kê (nông / shallow) | Hiểu ngôn ngữ theo hướng ngữ nghĩa (sâu / deep) |
| **Quy mô** | Xử lý các bài toán quy mô lớn | (Thường xuyên) là các bài toán quy mô nhỏ hơn |

**IR và NLP đang tiến gần nhau hơn (S35):**

- **IR $\Rightarrow$ NLP:** Tập dữ liệu lớn hơn cùng các kỹ thuật NLP mạnh mẽ, mở rộng tốt (ví dụ: mô hình dịch / translation models) (S35).
- **NLP $\Rightarrow$ IR:** Phân tích sâu văn bản và truy vấn, cũng như trích xuất thông tin cho các bài toán IR có cấu trúc (S35).

### 6.4 Tổng kết bài giảng (Notes)

Slide 37 tóm tắt bài học qua ba ý chính (S37):

- IR bắt nguồn từ **khoa học thư viện** nhằm xử lý **dữ liệu phi cấu trúc**.
- IR có nhiều **lĩnh vực ứng dụng** quan trọng, ví dụ tìm kiếm web, hệ gợi ý và hỏi đáp.
- IR là một **lĩnh vực liên ngành sâu rộng**, gắn kết chặt chẽ với DBs, NLP, ML và HCI.

> [!question]- Tự kiểm tra — IR và các lĩnh vực lân cận
> - Một ngân hàng tra tài khoản 12345 bằng SQL; một sinh viên tìm "laptop rẻ để lập trình". Đâu là bài toán cơ sở dữ liệu, đâu là bài toán IR? *Cái đầu là cơ sở dữ liệu (dữ liệu có cấu trúc, câu trả lời chính xác); cái sau là IR (văn bản tự do, xếp hạng, dựa trên độ liên quan) (S32–S33).*
> - Nêu năm yêu cầu đối với một công cụ tìm kiếm hiện đại. *Hiểu, hiệu quả, chính xác, đa dạng, tiện lợi (S25).*

## 7. Bổ sung (Supplementary) — quy trình IR tối giản bằng Python

> [!example] Bổ sung (Supplementary) — minh họa chỉ mục đảo và xếp hạng tài liệu
> Để cụ thể hóa các khái niệm cốt lõi ở Mục 4, đoạn mã Python dưới đây xây dựng một **chỉ mục đảo** nhỏ (biểu diễn tài liệu để tra cứu nhanh, S20) trên năm văn bản ngắn, áp dụng bước chuẩn hóa hậu tố đơn giản để minh họa việc thu hẹp **lexical gap** (`rank` và `ranking`, S20), và trả về một **danh sách tài liệu được xếp hạng** (S21–S22) theo tần suất từ nhân với nghịch đảo tần suất tài liệu làm trơn (gợi mở cho TF-IDF ở Bài 2). Hãy chú ý cả hạn chế của chuẩn hóa ngây thơ: `retrieving` trở thành `retriev`, trong khi `retrieval` giữ nguyên là `retrieval` — điều này giải thích vì sao thực tế cần bộ tách gốc từ (stemmer/lemmatizer) chuẩn và biểu diễn ngữ nghĩa.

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

## Trọng tâm thi

> [!tip] Những gì đề thi dễ hỏi
> - **Định nghĩa IR** và hai động lực: quá tải thông tin và dữ liệu phi cấu trúc (S6–S12).
> - **Bài toán IR điển hình**: đầu vào (bộ sưu tập, truy vấn), đầu ra (tài liệu đã xếp hạng), và ba khái niệm cốt lõi (biểu diễn truy vấn, biểu diễn tài liệu, mô hình truy xuất) (S20–S21).
> - **Khoảng cách từ vựng và khoảng cách ngữ nghĩa**, mỗi loại một ví dụ (S20).
> - **Bốn yếu tố của độ liên quan** và vì sao độ liên quan mang tính chủ quan (S23).
> - **Năm yêu cầu** đối với công cụ tìm kiếm hiện đại (S25) và **các ứng dụng IR ngoài tìm kiếm web** (S26–S30).
> - **IR và cơ sở dữ liệu** theo dữ liệu, ngữ nghĩa, ngôn ngữ truy vấn, cách truy xuất và mối quan tâm chính; **IR và NLP** (S32–S35).
> - **Các mốc lịch sử**: memex của Bush (1945), Luhn, Cranfield, SMART, TREC, công cụ tìm kiếm web (S13–S18).

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Truy xuất thông tin ≠ truy vấn cơ sở dữ liệu.** Cơ sở dữ liệu làm việc trên dữ liệu có cấu trúc với lược đồ xác định rõ và trả về kết quả khớp chính xác cho các truy vấn hình thức (như SQL); IR chủ yếu xử lý dữ liệu phi cấu trúc với tính liên quan mang tính chủ quan và trả về danh sách xếp hạng cho truy vấn từ khóa hoặc ngôn ngữ tự nhiên (S9, S32).
- **IR ≠ tìm kiếm web.** Tìm kiếm web là chất xúc tác công nghiệp và ứng dụng tiêu biểu nhất, nhưng IR còn bao gồm gợi ý, hỏi đáp, khai phá văn bản, quảng cáo trực tuyến và tìm kiếm doanh nghiệp/máy tính cá nhân (S15, S26–S30).
- **Lexical gap ≠ semantic gap.** **Lexical gap** phát sinh từ sự khác biệt về hình thái bề mặt của cùng một từ (ví dụ *say* và *said*), còn **semantic gap** phát sinh khi các từ hoặc cụm từ khác nhau cùng diễn đạt những khái niệm liên quan (ví dụ *ranking model* và *retrieval method*) (S20).
- **Query ≠ information need.** Chuỗi truy vấn chỉ là phép xấp xỉ cho nhu cầu thông tin tiềm ẩn của người dùng; tính liên quan rốt cuộc là đánh giá chủ quan dựa trên mục tiêu của người dùng, tính kịp thời và độ tin cậy của nguồn (S21–S23).
- **Effectiveness và efficiency.** Trong IR, **tính hiệu quả (effectiveness)** (tìm đúng tài liệu liên quan) là vấn đề trọng tâm bên cạnh hiệu năng, trong khi cơ sở dữ liệu truyền thống nhấn mạnh **hiệu năng (efficiency)** trên truy xuất chính xác (S32).

## Tóm tắt

- Truy xuất thông tin giải quyết bài toán **quá tải thông tin** và sự áp đảo của **dữ liệu phi cấu trúc** (chiếm 85% thông tin doanh nghiệp và tăng trưởng nhanh hơn dữ liệu có cấu trúc) (S6–S12).
- Cội nguồn ý tưởng bắt đầu từ **Vannevar Bush (1945)** (*memex* và các chuỗi liên kết), tiếp nối bởi các công trình nền tảng về đánh chỉ mục và đánh giá (Luhn, phương pháp Cranfield của Cleverdon, hệ thống SMART của Salton), các mô hình truy xuất (thập niên 1970–1990), TREC và sự bùng nổ công cụ tìm kiếm web từ năm 1993 trở đi (S13–S18).
- Một hệ thống IR điển hình nhận đầu vào là **kho tài liệu** và **chuỗi truy vấn**, trả về **danh sách tài liệu được xếp hạng** nhờ kết hợp biểu diễn truy vấn, biểu diễn tài liệu (cấu trúc dữ liệu truy cập nhanh) và mô hình truy xuất — thu hẹp cả **lexical gap** lẫn **semantic gap** để đáp ứng **tính liên quan** mang tính chủ quan (S20–S23).
- Công cụ tìm kiếm hiện đại phải đồng thời đáp ứng năm đòi hỏi (**understanding, efficiency, accuracy, diversity, convenience**), và IR mở rộng sang gợi ý, hỏi đáp, khai phá văn bản, quảng cáo trực tuyến và tìm kiếm doanh nghiệp (S25–S30).
- IR mang tính liên ngành mạnh mẽ, nối kết **toán học/thuật toán** (ML, NLP, thống kê, khai phá dữ liệu) với **ứng dụng/hệ thống** (cơ sở dữ liệu, khoa học thư viện, ứng dụng web), đồng thời ngày càng hội tụ với cả DBs và NLP (S31–S37).

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **information retrieval (IR)** (truy xuất thông tin) | tìm những mục trong một bộ sưu tập lớn đáp ứng một nhu cầu thông tin |
| **unstructured data** (dữ liệu phi cấu trúc) | dữ liệu không có dạng bảng cố định, như văn bản tự do, ảnh, âm thanh |
| **corpus / collection** (bộ sưu tập) | tập tài liệu mà hệ thống tìm trong đó |
| **query** (truy vấn) | những từ người dùng gõ để diễn đạt điều họ muốn |
| **information need** (nhu cầu thông tin) | điều người dùng thực sự muốn biết; truy vấn chỉ xấp xỉ nó |
| **relevance** (độ liên quan) | mức độ một tài liệu đáp ứng nhu cầu thông tin |
| **ranking** (xếp hạng) | sắp kết quả từ liên quan nhất tới ít liên quan nhất |
| **lexical gap** (khoảng cách từ vựng) | cùng một nghĩa viết bằng các dạng từ khác nhau (*say* / *said*) |
| **semantic gap** (khoảng cách ngữ nghĩa) | các nghĩa liên quan được diễn đạt bằng những từ khác nhau |
| **retrieval model** (mô hình truy xuất) | quy tắc chấm điểm mức khớp giữa tài liệu và truy vấn |
| **inverted index** (chỉ mục ngược) | bảng ánh xạ mỗi từ tới các tài liệu chứa nó (§7) |

## Câu hỏi ôn tập

1. Nêu hai lý do khác nhau giải thích vì sao truy xuất thông tin là cần thiết trong điện toán hiện đại, kèm số liệu hoặc trích dẫn từ bài giảng.
2. Bài báo *"As We May Think"* (1945) của Vannevar Bush đã báo trước World Wide Web và công cụ tìm kiếm hiện đại như thế nào?
3. Kể tên ba cột mốc nền tảng giai đoạn cuối thập niên 1950–1960 trên slide 14 và hệ thống đánh giá chuẩn hóa ra đời vào thập niên 1990.
4. Phân biệt **lexical gap** và **semantic gap** trong biểu diễn truy vấn/tài liệu, dùng đúng ví dụ trên slide.
5. Phát biểu đầu vào, đầu ra của **bài toán IR điển hình** (S21), và giải thích bốn yếu tố ảnh hưởng đến **tính liên quan** (S23).
6. Liệt kê năm đòi hỏi của một công cụ tìm kiếm hiện đại được minh họa trên slide 25 qua truy vấn `"uva"`.
7. Kể tên bốn lĩnh vực ứng dụng IR khác ngoài tìm kiếm web tổng quát được nhắc đến trong bài giảng.
8. Đối chiếu IR và Hệ cơ sở dữ liệu theo năm khía cạnh: loại dữ liệu, ngữ nghĩa, ngôn ngữ truy vấn, chế độ truy xuất và mối quan tâm chính; nêu một ví dụ cho thấy IR và DBs đang tiến gần nhau hơn.
9. So sánh IR và NLP về mức độ hiểu ngôn ngữ và quy mô bài toán; nêu một chiều tác động qua lại giữa hai lĩnh vực.

> [!question]- Đáp án ngắn
> 1. (a) **Quá tải thông tin** — quá nhiều thông tin khiến con người khó nắm bắt vấn đề và ra quyết định (ví dụ: 3.88 triệu lượt tìm kiếm Google và 4.33 triệu video YouTube được xem mỗi phút năm 2018; 4.54 tỷ người dùng internet vào tháng 1/2020). (b) **Sự thống trị của dữ liệu phi cấu trúc** — "85% toàn bộ thông tin doanh nghiệp tồn tại dưới dạng dữ liệu phi cấu trúc" (Merrill Lynch), và dữ liệu phi cấu trúc tăng 42.5%/năm (đạt 79.2% trong 125 Exabytes năm 2017) so với 22.4%/năm của dữ liệu có cấu trúc.
> 2. Ý tưởng bách khoa toàn thư kết nối bằng *"mạng lưới các đường dẫn liên tưởng"* (mesh of associative trails) báo trước **WWW** siêu liên kết, còn *memex* — thiết bị lưu trữ cá nhân cơ giới hóa được tra cứu với *"tốc độ và sự linh hoạt vượt trội"* — báo trước **công cụ tìm kiếm**.
> 3. Cuối 1950s–1960s: đánh chỉ mục tự động của Luhn, phương pháp luận đánh giá và thực nghiệm chỉ mục Cranfield của Cleverdon, và hệ thống/thực nghiệm SMART của Salton. Chuẩn đánh giá thập niên 1990: **TREC**.
> 4. **Lexical gap** là sự lệch nhau về hình thái bề mặt của từ (ví dụ *say* và *said*); **semantic gap** là sự khác biệt giữa các thuật ngữ khác nhau biểu đạt những khái niệm liên quan (ví dụ *ranking model* và *retrieval method*).
> 5. Cho một tập văn bản ngôn ngữ tự nhiên và một chuỗi truy vấn văn bản, tìm **tập tài liệu liên quan được xếp hạng**. Tính liên quan mang tính chủ quan và phụ thuộc vào: (1) đúng chủ đề, (2) tính kịp thời, (3) nguồn uy tín, và (4) thỏa mãn mục tiêu cũng như cách sử dụng dự kiến của người dùng (**information need**).
> 6. Đòi hỏi về **khả năng hiểu (understanding)**, **hiệu năng (efficiency)**, **độ chính xác (accuracy)**, **tính đa dạng (diversity)** và **sự tiện lợi (convenience)**.
> 7. Bất kỳ bốn lĩnh vực nào trong: **gợi ý (recommendation)**, **hỏi đáp (question answering)**, **khai phá văn bản (text mining)**, **quảng cáo trực tuyến (online advertising)** và **tìm kiếm doanh nghiệp (enterprise search)** (web + desktop search).
> 8. IR: dữ liệu phi cấu trúc, ngữ nghĩa chủ quan, truy vấn từ khóa đơn giản, dựa trên tính liên quan, ưu tiên tính hiệu quả; DBs: dữ liệu có cấu trúc, ngữ nghĩa xác định rõ, SQL, truy xuất chính xác, ưu tiên hiệu năng. Ví dụ hội tụ: tìm kiếm toàn văn `MATCH (title,body) AGAINST ('database')` trong MySQL (IR $\Rightarrow$ DBs), hoặc trích xuất thông tin / tìm kiếm bán cấu trúc XML (DBs $\Rightarrow$ IR).
> 9. IR dùng phân tích ngôn ngữ theo thống kê (nông) cho bài toán quy mô lớn; NLP dùng phân tích ngữ nghĩa sâu (nhận thức/ký hiệu/tính toán) thường cho bài toán quy mô nhỏ hơn. IR $\Rightarrow$ NLP đóng góp tập dữ liệu lớn hơn và kỹ thuật mở rộng tốt (như mô hình dịch); NLP $\Rightarrow$ IR đóng góp phân tích sâu văn bản/truy vấn và trích xuất thông tin cho các tác vụ IR có cấu trúc.

## Tài liệu tham khảo

- Slide bài giảng: `w1-Introduction (local teaching source)` (slide 1–37; slide 5 ghi nhận nguồn cho slide 5–37 là Hongning W. @UVa), Information Retrieval Introduction to Information Retrieval (tài liệu môn học riêng tư, không xuất bản).
- Đề cương Information Retrieval: `Information Retrieval syllabus (local source)`, §2–§5 và §7 (riêng tư).
- Christopher D. Manning, Prabhakar Raghavan và Hinrich Schütze, *Introduction to Information Retrieval*, Cambridge University Press, 2008 — Chương 1 (tổng quan và định nghĩa).
- Các giáo trình bổ sung liệt kê trên S4 và đề cương §7: Ricardo Baeza-Yates và Berthier Ribeiro-Neto, *Modern Information Retrieval*, Addison-Wesley, 2011; Stefan Büttcher, Charles L. A. Clarke và Gordon V. Cormack, *Information Retrieval: Implementing and Evaluating Search Engines*, MIT Press, 2010.

Môn học: [[vi/Library/information-retrieval/index|Information Retrieval]]
