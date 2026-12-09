---
title: "CS419 — Introduction to Information Retrieval (Nhập môn truy xuất thông tin)"
note_id: cs419
lang: vi
type: course
course: CS419
semester: 2026-2027-HK1
sources:
  - "APCS_CS419.pdf (course syllabus)"
created: 2026-12-08
modified: 2026-12-08
content_status: draft
review_status: unreviewed
translation_status: current
source_revision: "d657a15085e0"
tags: [cs419, course]
publish: true
---

> [!info] Trạng thái
> Cấu trúc môn học lấy từ đề cương (`APCS_CS419.pdf`). Ghi chú bài giảng đã được viết cho toàn bộ 14 bộ slide hiện có (bao gồm các bộ slide chuyên đề năm 2026 và bài seminar). Các buổi theo đề cương không có bộ slide riêng (S02, S07, S09, S12, S15) vẫn được đánh dấu `chưa có slide`.

## Tổng quan môn học

CS419 rèn luyện kỹ năng hiểu và xây dựng hệ thống truy xuất thông tin (information retrieval) (đề cương §2). Qua bài giảng và bài tập trên lớp nhằm xây dựng hệ thống tìm kiếm, sinh viên học các phương pháp phát triển thuật toán tìm kiếm (cho văn bản và hình ảnh), thiết kế giao diện cho hệ thống tìm kiếm, và đọc, phân tích bài báo tiếng Anh.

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
| S01 | Course introduction | `CS419-w1-Introduction.pdf` | [[vi/Courses/CS419/Lecture-1-Introduction\|Bài 1]] |
| S02 | Web crawling | chưa có slide | — |
| S03–S04 | Boolean retrieval; bag of words | `CS419-w2-Boolean-VectorSpace.pdf` | [[vi/Courses/CS419/Lecture-2-Boolean-and-Vector-Space-Retrieval\|Bài 2]] |
| S05 | Local features | `CS419-w3-Local Features.pdf` | [[vi/Courses/CS419/Lecture-3-1-Local-Features\|Bài 3.1]] |
| S06 | Bag of visual features | `CS419-w3-Bag of Features.pdf` | [[vi/Courses/CS419/Lecture-3-2-Bag-of-Visual-Features\|Bài 3.2]] |
| S07 | Index construction | chưa có slide | — |
| S08 | Evaluation of IR systems | `CS419-w4-Evaluation.pdf` | [[vi/Courses/CS419/Lecture-4-Evaluation-of-IR-Systems\|Bài 4]] |
| S09 | Text retrieval systems | chưa có slide (xem thêm Bài Seminar) | — |
| S10 | Image retrieval systems | `CS419-w5-Feature Matching.pdf`, `CS419-w5-Landmark Retrieval.pdf` | [[vi/Courses/CS419/Lecture-5-1-Feature-Matching\|Bài 5.1]], [[vi/Courses/CS419/Lecture-5-2-Landmark-Retrieval\|Bài 5.2]] |
| S11 | Image encoding | `Image_Encoding.pdf` | [[vi/Courses/CS419/Lecture-6-Image-Encoding\|Bài 6]] |
| S12 | Interface design | chưa có slide | — |
| S13–S14 | Query operations; interactive search | `CS419-w8-Interactive Search.pdf`, `CS419 - 2026 - Interactive Search  Relevance Feedback for Multimedia Retrieval.pdf` | [[vi/Courses/CS419/Lecture-7-1-Interactive-Search\|Bài 7.1]], [[vi/Courses/CS419/Lecture-7-2-Interactive-Search-and-Relevance-Feedback\|Bài 7.2]] |
| S15 | Ôn tập | chưa có slide | [[vi/Courses/CS419/Exam-Preparation\|Ôn thi]] |
| Chuyên đề | Composed image retrieval (2026) | `CS419 - 2026 - Composed Image Retrieval.pdf` | [[vi/Courses/CS419/Lecture-8-1-Composed-Image-Retrieval\|Bài 8.1]] |
| Chuyên đề | Sketch-based image retrieval (2026) | `CS419 - 2026 - Sketch-Based Image Retrieval.pdf` | [[vi/Courses/CS419/Lecture-8-2-Sketch-Based-Image-Retrieval\|Bài 8.2]] |
| Chuyên đề | Knowledge graphs & RAG (2026) | `CS419 - 2026 - Knowledge Graphs  Retrieval-Augmented Generation.pdf` | [[vi/Courses/CS419/Lecture-8-3-Knowledge-Graphs-and-RAG\|Bài 8.3]] |
| Seminar | Lexical search vs. vector search | `CS419-Seminar-Lexical-vs-Vector-Search.pdf` | [[vi/Courses/CS419/Lecture-9-Lexical-vs-Vector-Search\|Bài 9]] |

## Ghi chú bài giảng

- [[vi/Courses/CS419/Lecture-1-Introduction|Bài 1 — Giới thiệu về Truy xuất thông tin]]
- [[vi/Courses/CS419/Lecture-2-Boolean-and-Vector-Space-Retrieval|Bài 2 — Truy xuất Boolean và Mô hình Không gian Vector]]
- [[vi/Courses/CS419/Lecture-3-1-Local-Features|Bài 3.1 — Đặc trưng cục bộ]]
- [[vi/Courses/CS419/Lecture-3-2-Bag-of-Visual-Features|Bài 3.2 — Túi đặc trưng thị giác]]
- [[vi/Courses/CS419/Lecture-4-Evaluation-of-IR-Systems|Bài 4 — Đánh giá hệ thống truy xuất thông tin]]
- [[vi/Courses/CS419/Lecture-5-1-Feature-Matching|Bài 5.1 — Khớp đặc trưng]]
- [[vi/Courses/CS419/Lecture-5-2-Landmark-Retrieval|Bài 5.2 — Truy vấn địa danh]]
- [[vi/Courses/CS419/Lecture-6-Image-Encoding|Bài 6 — Mã hóa ảnh]]
- [[vi/Courses/CS419/Lecture-7-1-Interactive-Search|Bài 7.1 — Tìm kiếm tương tác với phản hồi liên quan]]
- [[vi/Courses/CS419/Lecture-7-2-Interactive-Search-and-Relevance-Feedback|Bài 7.2 — Tìm kiếm tương tác & Phản hồi liên quan cho truy xuất đa phương tiện]]
- [[vi/Courses/CS419/Lecture-8-1-Composed-Image-Retrieval|Bài 8.1 — Truy xuất ảnh kết hợp]]
- [[vi/Courses/CS419/Lecture-8-2-Sketch-Based-Image-Retrieval|Bài 8.2 — Truy vấn ảnh dựa trên phác thảo]]
- [[vi/Courses/CS419/Lecture-8-3-Knowledge-Graphs-and-RAG|Bài 8.3 — Đồ thị tri thức & Tạo sinh tăng cường truy xuất]]
- [[vi/Courses/CS419/Lecture-9-Lexical-vs-Vector-Search|Bài 9 — Tìm kiếm từ vựng và Tìm kiếm vector]]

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

Xem [[vi/Courses/CS419/Exam-Preparation|Ôn thi CS419]] để có danh sách kiểm tra theo từng bài, câu hỏi luyện tập kèm đáp án thu gọn và bảng công thức.

## Tài liệu tham khảo

Giáo trình (đề cương §7):

- Christopher D. Manning, Prabhakar Raghavan và Hinrich Schütze, *Introduction to Information Retrieval*, Cambridge University Press, 2008.
- Ricardo Baeza-Yates và Berthier Ribeiro-Neto, *Modern Information Retrieval*, Addison-Wesley, 2011.
- Stefan Büttcher, Charles Clarke và Gordon Cormack, *Information Retrieval: Implementing and Evaluating Search Engines*, MIT Press, 2010.
- Richard Szeliski, *Computer Vision: Algorithms and Applications*, 2nd ed., 2022 (được trích dẫn trên các slide về đặc trưng thị giác, khớp đặc trưng, truy vấn địa danh, mã hóa ảnh và tìm kiếm tương tác).
