---
title: Information Retrieval — Truy xuất thông tin
note_id: subject-information-retrieval
lang: vi
type: subject
sources:
  - Information Retrieval syllabus (local source) (course syllabus)
created: 2026-12-08
modified: 2026-12-12
content_status: draft
review_status: unreviewed
translation_status: current
source_revision: 0745f1289cf3
tags:
  - information-retrieval
  - course
publish: true
subject: information-retrieval
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!warning] Bản nháp đang hiển thị
> Ghi chú này chưa hoàn thiện; trạng thái được giữ nguyên khi khôi phục theo yêu cầu của chủ sở hữu.


> [!info] Trạng thái
> Cấu trúc môn học lấy từ đề cương (`Information Retrieval syllabus (local source)`). Ghi chú bài giảng đã được viết cho toàn bộ 14 bộ slide hiện có (bao gồm các bộ slide chuyên đề năm 2026 và bài seminar). Các buổi theo đề cương không có bộ slide riêng (S02, S07, S09, S12, S15) vẫn được đánh dấu `chưa có slide`.

## Tổng quan môn học

Information Retrieval rèn luyện kỹ năng hiểu và xây dựng hệ thống truy xuất thông tin (information retrieval) (đề cương §2). Qua bài giảng và bài tập trên lớp nhằm xây dựng hệ thống tìm kiếm, sinh viên học các phương pháp phát triển thuật toán tìm kiếm (cho văn bản và hình ảnh), thiết kế giao diện cho hệ thống tìm kiếm, và đọc, phân tích bài báo tiếng Anh.

## Mục tiêu học tập

Mục tiêu môn học (đề cương §3):

- **G1** — Hiểu và mô tả các thuật toán text retrieval.
- **G2** — Hiểu và mô tả các thuật toán image retrieval.
- **G3** — Hiểu và mô tả các hệ thống tìm kiếm.
- **G4** — Tự học và cập nhật kiến thức.
- **G5** — Làm việc nhóm và thuyết trình hiệu quả.

Chuẩn đầu ra môn học (đề cương §4) bao gồm hiểu các định nghĩa IR (G1.1), độ đo đánh giá (G1.2), thuật toán truy xuất văn bản (G1.3), đặc trưng thị giác (G2.1), thuật toán truy xuất ảnh (G2.2), hệ thống tìm kiếm tương tác (G3.1), thiết kế giao diện tìm kiếm (G3.2), đọc tài liệu tiếng Anh và tự học (G4.1–G4.2), cùng kỹ năng giao tiếp và tư duy phản biện (G5.1–G5.2).

## Mục lục

Các buổi học theo kế hoạch giảng dạy trong đề cương (§5). Vì tên nhiều tệp slide khác với tên buổi học trong đề cương, việc ghép slide với buổi học được suy luận từ tiêu đề và chủ đề.

| Buổi | Chủ đề (đề cương) | Slide | Ghi chú |
| --- | --- | --- | --- |
| S01 | Course introduction | `w1-Introduction (local teaching source)` | [[vi/Library/information-retrieval/introduction\|Bài 1]] |
| S02 | Web crawling | chưa có slide | — |
| S03–S04 | Boolean retrieval; bag of words | `w2-Boolean-Vector Space (local teaching source)` | [[vi/Library/information-retrieval/boolean-and-vector-space-retrieval\|Bài 2]] |
| S05 | Local features | `w3-Local Features (local teaching source)` | [[vi/Library/information-retrieval/local-features\|Bài 3.1]] |
| S06 | Bag of visual features | `w3-Bag of Features (local teaching source)` | [[vi/Library/information-retrieval/bag-of-visual-features\|Bài 3.2]] |
| S07 | Index construction | chưa có slide | — |
| S08 | Evaluation of IR systems | `w4-Evaluation (local teaching source)` | [[vi/Library/information-retrieval/evaluation-of-ir-systems\|Bài 4]] |
| S09 | Text retrieval systems | chưa có slide (xem thêm Bài Seminar) | — |
| S10 | Image retrieval systems | `w5-Feature Matching (local teaching source)`, `w5-Landmark Retrieval (local teaching source)` | [[vi/Library/information-retrieval/feature-matching\|Bài 5.1]], [[vi/Library/information-retrieval/landmark-retrieval\|Bài 5.2]] |
| S11 | Image encoding | `Image Encoding (local teaching source)` | [[vi/Library/information-retrieval/image-encoding\|Bài 6]] |
| S12 | Interface design | chưa có slide | — |
| S13–S14 | Query operations; interactive search | `w8-Interactive Search (local teaching source)`, `Interactive Search Relevance Feedback for Multimedia Retrieval (local teaching source)` | [[vi/Library/information-retrieval/interactive-search\|Bài 7.1]], [[vi/Library/information-retrieval/interactive-search-and-relevance-feedback\|Bài 7.2]] |
| S15 | Ôn tập | chưa có slide | [[vi/Library/information-retrieval/study-review\|Ôn thi]] |
| Chuyên đề | Composed image retrieval (2026) | `Composed Image Retrieval (local teaching source)` | [[vi/Library/information-retrieval/composed-image-retrieval\|Bài 8.1]] |
| Chuyên đề | Sketch-based image retrieval (2026) | `Sketch-Based Image Retrieval (local teaching source)` | [[vi/Library/information-retrieval/sketch-based-image-retrieval\|Bài 8.2]] |
| Chuyên đề | Knowledge graphs & RAG (2026) | `Knowledge Graphs Retrieval-Augmented Generation (local teaching source)` | [[vi/Library/information-retrieval/knowledge-graphs-and-rag\|Bài 8.3]] |
| Seminar | Lexical search vs. vector search | `Seminar-Lexical-vs-Vector-Search (local teaching source)` | [[vi/Library/information-retrieval/lexical-vs-vector-search\|Bài 9]] |

## Ghi chú bài giảng

- [[vi/Library/information-retrieval/introduction|Bài 1 — Giới thiệu về Truy xuất thông tin]]
- [[vi/Library/information-retrieval/boolean-and-vector-space-retrieval|Bài 2 — Truy xuất Boolean và Mô hình Không gian Vector]]
- [[vi/Library/information-retrieval/local-features|Bài 3.1 — Đặc trưng cục bộ]]
- [[vi/Library/information-retrieval/bag-of-visual-features|Bài 3.2 — Túi đặc trưng thị giác]]
- [[vi/Library/information-retrieval/evaluation-of-ir-systems|Bài 4 — Đánh giá hệ thống truy xuất thông tin]]
- [[vi/Library/information-retrieval/feature-matching|Bài 5.1 — Khớp đặc trưng]]
- [[vi/Library/information-retrieval/landmark-retrieval|Bài 5.2 — Truy vấn địa danh]]
- [[vi/Library/information-retrieval/image-encoding|Bài 6 — Mã hóa ảnh]]
- [[vi/Library/information-retrieval/interactive-search|Bài 7.1 — Tìm kiếm tương tác với phản hồi liên quan]]
- [[vi/Library/information-retrieval/interactive-search-and-relevance-feedback|Bài 7.2 — Tìm kiếm tương tác & Phản hồi liên quan cho truy xuất đa phương tiện]]
- [[vi/Library/information-retrieval/composed-image-retrieval|Bài 8.1 — Truy xuất ảnh kết hợp]]
- [[vi/Library/information-retrieval/sketch-based-image-retrieval|Bài 8.2 — Truy vấn ảnh dựa trên phác thảo]]
- [[vi/Library/information-retrieval/knowledge-graphs-and-rag|Bài 8.3 — Đồ thị tri thức & Tạo sinh tăng cường truy xuất]]
- [[vi/Library/information-retrieval/lexical-vs-vector-search|Bài 9 — Tìm kiếm từ vựng và Tìm kiếm vector]]

## Bài tập và ví dụ có lời giải

Các ví dụ có lời giải, bài tập trên slide và code Python chạy được nằm ngay trong từng ghi chú bài giảng (lời giải bài tập lớn và đồ án không được xuất bản):

- Bài 1: tách từ/chuẩn hóa và minh họa tối giản chỉ mục ngược xếp hạng kết quả bằng Python.
- Bài 2: chạy tay `INTERSECT` trên postings list, phép `AND` sắp xếp theo tần suất, và cosine similarity TF-IDF dưới tuyến tính chuẩn hóa lúc lập chỉ mục với bộ tích lũy.
- Bài 3.1: gradient sai phân hữu hạn, trị riêng ma trận cấu trúc, đáp ứng góc Harris $R$ trên mảng ảnh tổng hợp và chuẩn hóa chiếu sáng SIFT.
- Bài 3.2: lượng tử hóa từ điển thị giác $k$-means 2D, truy vấn inverted-file TF-IDF và Spatial Pyramid Matching (`SPM`) 63 chiều.
- Bài 4: Precision@$k$, Recall@$k$, $F_1$, R-Precision, AP, MAP (kể cả bài tập hai truy vấn ở slide 26), 11 điểm nội suy P–R và CG/DCG/IDCG/NDCG.
- Bài 5.1: NNDR của Lowe, quét đường cong ROC, RANSAC tịnh tiến 2D và DLT chuẩn hóa + RANSAC homography.
- Bài 5.2: quy trình truy vấn địa danh ba giai đoạn (shortlist BoVW, xác minh hình học, mở rộng truy vấn trung bình).
- Bài 6: histogram Spatial Pyramid, đồng nhất thức $L_2^2$ và cosine trên mặt cầu đơn vị, các hàm mất mát contrastive/triplet/NT-Xent và khoảng cách cực tiểu mức đối tượng.
- Bài 7.1: Optimal Query, Standard Rocchio, Ide Regular, Ide "Dec Hi" và xếp hạng lại bằng pseudo-relevance feedback.
- Bài 7.2: Rocchio trong không gian embedding, đánh giá phần dư (lời giải bài tập slide 79), trôi truy vấn AQE so với $\alpha$QE, lọc $k$-reciprocal và cập nhật Bayes PicHunter.
- Bài 8.1: trộn tuyến tính so với SLERP, độ nhạy của recall/AP với nhãn thiếu trong CIR (slide 32) và kết hợp cổng phần dư TIRG.
- Bài 8.2: căn chỉnh lề bộ ba liên phương thức qua khoảng cách miền phác thảo–ảnh tổng hợp với `Acc@1`, `P@2` và `mAP`.
- Bài 8.3: Reciprocal Rank Fusion (ví dụ slide 15), truy xuất lai BM25 + vector đặc, duyệt đồ thị tri thức đa bước và các thước đo đánh giá RAG.
- Bài 9: bão hòa tần suất từ BM25 ($k_1 = 1.2$), tái hiện bảng RRF slide 38 và hợp nhất lai vượt trội từng phương pháp riêng lẻ.

## Ôn thi

Xem [[vi/Library/information-retrieval/study-review|Ôn thi Information Retrieval]] để có danh sách kiểm tra theo từng bài, câu hỏi luyện tập kèm đáp án thu gọn và bảng công thức.

## Tài liệu tham khảo

Giáo trình (đề cương §7):

- Christopher D. Manning, Prabhakar Raghavan và Hinrich Schütze, *Introduction to Information Retrieval*, Cambridge University Press, 2008.
- Ricardo Baeza-Yates và Berthier Ribeiro-Neto, *Modern Information Retrieval*, Addison-Wesley, 2011.
- Stefan Büttcher, Charles Clarke và Gordon Cormack, *Information Retrieval: Implementing and Evaluating Search Engines*, MIT Press, 2010.
- Richard Szeliski, *Computer Vision: Algorithms and Applications*, 2nd ed., 2022 (được trích dẫn trên các slide về đặc trưng thị giác, khớp đặc trưng, truy vấn địa danh, mã hóa ảnh và tìm kiếm tương tác).
