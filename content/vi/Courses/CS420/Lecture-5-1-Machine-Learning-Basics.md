---
title: "Bài 5.1 — Học máy: các khái niệm cơ bản (Machine Learning: Basic Concepts)"
note_id: cs420-lecture-5-1
lang: vi
type: lecture
course: CS420
semester: 2026-2027-HK1
lecture: "5.1"
order: 51
sources:
  - "2025-CS420-Lecture5-P1-MachineLearning.pdf (slides 1–23)"
  - "2025-CS420-Artificial Intelligence-24TT.pdf (course syllabus, §2, §5)"
reading: "Russell & Norvig, Artificial Intelligence: A Modern Approach, 4th ed., Chapter 19 (§19.1–19.2)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: "ab93ada2c393"
tags: [cs420, machine-learning, lecture]
publish: true
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `2025-CS420-Lecture5-P1-MachineLearning.pdf`. **(S12)** = slide 12. Một số slide là hình ảnh, giới thiệu nghiên cứu hoặc video (S9, S13–S14, S16, S19); ở đây chỉ được tóm tắt.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại bài giảng kèm số slide. Các khối có tiêu đề **Bổ sung (Supplementary)** là phần giải thích và code không có trên slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.

## Tổng quan

Bài ngắn này mở đầu **Phần III — Học máy**, trong đó "các kỹ thuật như decision tree và neural network giúp agent hoạt động tự chủ" (đề cương §2). Đề cương ghi chủ đề "Machine learning: basic concepts" với chuẩn đầu ra G2.4, "giải thích các khái niệm nền tảng của học máy" (§5). Bài định nghĩa học máy, giải thích vì sao agent cần học, và điểm qua bốn nhóm — học có giám sát, không giám sát, bán giám sát và học tăng cường — trước Bài 5.2 (cây quyết định) và Bài 6.1 (mạng nơ-ron).

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- định nghĩa học máy và giải thích vì sao agent nên học;
- phân biệt học có giám sát, không giám sát, bán giám sát và học tăng cường theo dữ liệu và tín hiệu phản hồi;
- phân biệt hồi quy (regression) với phân loại (classification), phân loại nhị phân với đa lớp, và đơn nhãn với đa nhãn;
- kể tên các tác vụ không giám sát phổ biến (phân cụm, giảm chiều, phân tích kết hợp) và ứng dụng của chúng;
- xác định vị trí của học máy so với thống kê, khoa học dữ liệu và trí tuệ nhân tạo.

## 1. Học máy là gì?

**Học máy (machine learning)** cho máy khả năng **học từ kinh nghiệm quá khứ** để **nhận ra quy luật và đưa ra dự đoán** (S2). Các cách tiếp cận thường được chia thành bốn nhóm (S2): học có giám sát, không giám sát, bán giám sát và học tăng cường.

**Vì sao cần agent biết học?** (S3)

| Lý do | Ví dụ |
| --- | --- |
| Người thiết kế không lường trước được mọi tình huống | robot tìm đường trong mê cung phải học cấu trúc của từng mê cung mới |
| Môi trường thay đổi theo thời gian | agent dự đoán giá chứng khoán phải thích nghi với biến động đột ngột, từ bùng nổ đến sụp đổ |
| Không ai biết cách lập trình lời giải | nhận dạng khuôn mặt, nhận dạng vân tay |

> [!note] Bổ sung — học máy theo góc nhìn agent
> Ở Bài 0, agent ánh xạ tri giác sang hành động. Một agent biết học cải thiện ánh xạ đó từ kinh nghiệm thay vì phải viết sẵn mọi luật — đúng là điều mà các heuristic tìm kiếm và luật logic viết tay ở Phần I–II không làm được.

## 2. Học có giám sát (supervised learning)

Mô hình có giám sát học từ **các ví dụ có nhãn** để ánh xạ đầu vào sang đầu ra; mỗi ví dụ là một cặp (đầu vào $x$, đầu ra $y$) (S4). Thuật toán học biến dữ liệu có nhãn $X, y$ thành một **mô hình**, mô hình này dự đoán $\hat{y}$ cho đầu vào mới (S4). Slide 5 minh họa bằng ảnh trái cây có nhãn *Apple*, *Grapes*, *Broccoli*: sau khi huấn luyện, mô hình dự đoán nhãn của một ảnh mới.

**Hồi quy và phân loại** (S6):

- **Hồi quy (regression)** dự đoán một biến phụ thuộc **liên tục** (ví dụ giá cả).
- **Phân loại (classification)** dự đoán một biến phụ thuộc **phân loại** (một lớp).

**Các kiểu phân loại** (S7–S8):

| Phân biệt | Ý nghĩa | Ví dụ |
| --- | --- | --- |
| Nhị phân (binary) | hai lớp | phát hiện thư rác (spam / không spam) |
| Đa lớp (multi-class) | hơn hai lớp | phát hiện đối tượng (xe, người, chó, …) |
| Đơn nhãn (single-label) | đúng một trong nhiều lớp **loại trừ nhau** | một trái cây là "Apple" hoặc "Banana", không thể cả hai |
| Đa nhãn (multi-label) | nhiều lớp **không loại trừ nhau** cùng lúc | một ảnh được gắn cả "Beach" và "Sunset" |

Slide 9 giới thiệu các ứng dụng nghiên cứu của các nhóm tại HCMUS: phân loại cấu trúc protein ở nhiều mức, phân đoạn khối u não 3D (Huynh và cộng sự, PSIVT) và phân đoạn polyp (MEGANet, Bui và cộng sự, WACV 2024).

> [!example] Bổ sung — một bài hồi quy và một bài phân loại bằng số
> *Hồi quy:* khớp đường thẳng bình phương tối thiểu với $(1, 2.1), (2, 3.9), (3, 6.2), (4, 7.8), (5, 10.1)$ cho $y \approx 1.99x + 0.05$, nên dự đoán tại $x = 6$ khoảng 11.99 — một con số. *Phân loại:* bộ phân loại 1-láng giềng gần nhất huấn luyện trên (khối lượng, đường kính) của táo và nho gán nhãn một trái cây mới (160 g, 7.2 cm) là *Apple* — một lớp. Cả hai đều có giám sát: dữ liệu huấn luyện mang sẵn đáp án. (Code ở Mục 6.)

## 3. Học không giám sát (unsupervised learning)

Mô hình không giám sát học từ **các ví dụ không có nhãn** để mô tả quy luật và hiểu biết trong dữ liệu (S10). Slide 11: dữ liệu không nhãn được mô hình đã huấn luyện nhóm thành các nhóm (Group 1, 2, 3) mà không ai đặt tên từ trước.

Các tác vụ phổ biến (S12):

| Tác vụ | Đầu vào → đầu ra | Ví dụ ứng dụng (S13–S14) |
| --- | --- | --- |
| **Phân cụm (clustering)** | điểm dữ liệu thô → các điểm đã phân cụm | sinh học (phân loại sinh vật), phát hiện cộng đồng trong mạng xã hội, phân cụm tài liệu trong truy xuất thông tin |
| **Giảm chiều (dimensionality reduction)** | dữ liệu nhiều chiều → ít chiều | trực quan hóa, nén dữ liệu |
| **Phân tích kết hợp (association analysis)** | dữ liệu giao dịch → các mối quan hệ | các mặt hàng thường được mua cùng nhau |
| (thêm) **Phát hiện ngoại lai (outlier detection)** | — | tìm các điểm bất thường (S13) |

Slide 14 giới thiệu một phân tích Twitter và YouTube trong bầu cử Mỹ 2020 (Shevtsov và cộng sự, arXiv 2020) như một nghiên cứu điển hình về học không giám sát.

> [!example] Bổ sung — k-means trên sáu điểm
> Với $k = 2$ và tâm ban đầu 1.0 và 2.0, k-means trên $\{1.0, 1.5, 2.0, 8.0, 8.5, 9.0\}$ hội tụ về hai cụm $\{1.0, 1.5, 2.0\}$ và $\{8.0, 8.5, 9.0\}$ với tâm 1.5 và 8.5. Không dùng nhãn nào: các nhóm đến từ cấu trúc của dữ liệu.

## 4. Học bán giám sát và học tăng cường

**Học bán giám sát (semi-supervised learning)** (S15): mô hình được huấn luyện với **một lượng nhỏ dữ liệu có nhãn và một lượng lớn dữ liệu không nhãn**. Slide 16 giới thiệu một ví dụ tại HCMUS: học bán giám sát với capsule network cho phát hiện hành động trong video (RIVF 2023) — gán nhãn từng khung hình của mọi video là rất tốn kém.

**Học tăng cường (reinforcement learning, RL)** (S17–S18): agent học bằng cách **tương tác với môi trường**, nhận **phần thưởng** cho các hành động của mình. Học đi xe đạp bằng thử và sai là phép so sánh trên slide (S18); slide 19 là một video minh họa. (Học tăng cường có trong kế hoạch giảng dạy của đề cương, nhưng chưa có slide cho chủ đề này.)

> [!tip] Bổ sung — tín hiệu phản hồi trông như thế nào
> | Nhóm | Tín hiệu huấn luyện | Đầu ra điển hình |
> | --- | --- | --- |
> | Có giám sát | đáp án đúng $y$ cho mỗi đầu vào | một bộ dự đoán $x \mapsto \hat{y}$ |
> | Không giám sát | không có | các nhóm, biểu diễn ít chiều, các luật |
> | Bán giám sát | đáp án cho một ít đầu vào | một bộ dự đoán tận dụng cả dữ liệu không nhãn |
> | Tăng cường | phần thưởng sau khi hành động, có thể bị trễ | một policy: trạng thái → hành động |

## 5. Bức tranh tổng thể

- **Các họ thuật toán** (S20, danh sách không đầy đủ): hồi quy, chính quy hóa (regularization), dựa trên thực thể (instance-based), giảm chiều, phân cụm, cây quyết định, support vector machine, học luật kết hợp, mạng nơ-ron nhân tạo, Bayes, ensemble, tiến hóa, học sâu, learning classifier system.
- **Các lĩnh vực liên quan** (S21): học máy (có giám sát, không giám sát, tăng cường) nằm trong trí tuệ nhân tạo, vốn là một phần của khoa học máy tính; nó giao với thống kê và toán học, và cùng với tri thức miền và dữ liệu tạo nên **khoa học dữ liệu** (khai phá dữ liệu, phân tích dự đoán, mô hình hóa, nhận dạng mẫu).
- Học máy là một bước then chốt của **quy trình khoa học dữ liệu**, cung cấp công cụ phân tích dữ liệu để hiểu sâu hơn, và thách thức của dữ liệu khổng lồ thúc đẩy nghiên cứu các thuật toán học mới (S22).

> [!note] Bổ sung — liên hệ với phần còn lại của môn học
> Một số họ ở trên đã xuất hiện: thuật toán tiến hóa (Bài 1.3), phương pháp Bayes (Bài 4.3). Tiếp theo là cây quyết định (Bài 5.2), rồi mạng nơ-ron nhân tạo (Bài 6.1).

## 6. Bổ sung — ba bối cảnh học trong vài dòng Python

```python
# Supervised regression: least-squares line y = a*x + b (continuous target, slide 6).
xs, ys = [1, 2, 3, 4, 5], [2.1, 3.9, 6.2, 7.8, 10.1]
n = len(xs)
mx, my = sum(xs) / n, sum(ys) / n
a = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs)
b = my - a * mx
print(f"regression: y = {a:.2f}x + {b:.2f}; prediction at x = 6: {a * 6 + b:.2f}")

# Supervised classification: 1-nearest neighbour on labelled fruit (categorical target, slides 5-6).
fruit = [((150, 7.0), "Apple"), ((170, 7.5), "Apple"), ((5, 1.5), "Grapes"), ((6, 1.7), "Grapes")]  # (weight g, diameter cm)
nearest = lambda q: min(fruit, key=lambda ex: sum((u - v) ** 2 for u, v in zip(ex[0], q)))[1]
print("classification:", nearest((160, 7.2)), nearest((7, 1.6)))

# Unsupervised: k-means with k = 2 on unlabelled 1-D points (clustering, slides 11-12).
points, centers = [1.0, 1.5, 2.0, 8.0, 8.5, 9.0], [1.0, 2.0]
for _ in range(10):
    groups = [[p for p in points if min(range(2), key=lambda k: abs(p - centers[k])) == k] for k in range(2)]
    centers = [sum(g) / len(g) for g in groups]
print("clusters:", groups, "centers:", centers)
# regression: y = 1.99x + 0.05; prediction at x = 6: 11.99
# classification: Apple Grapes
# clusters: [[1.0, 1.5, 2.0], [8.0, 8.5, 9.0]] centers: [1.5, 8.5]
```

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Hồi quy hay phân loại là do kiểu đầu ra** (liên tục hay phân loại), không do thuật toán: cây quyết định và mạng nơ-ron đều làm được cả hai.
- **Đa lớp ≠ đa nhãn.** Đa lớp: một nhãn trong nhiều nhãn; đa nhãn: nhiều nhãn cùng lúc.
- **Không giám sát ≠ "không có cấu trúc".** Thuật toán tìm ra cấu trúc mà không được cho đáp án; diễn giải các nhóm là việc của chúng ta.
- **Bán giám sát vẫn dùng nhãn** — chỉ là ít; học tăng cường dùng phần thưởng, không dùng nhãn.
- **Học máy là một phần của AI**, không đồng nghĩa với AI; Phần I–II của môn học là AI không có học.

## Tóm tắt

- Học máy cho máy học từ kinh nghiệm để tìm quy luật và dự đoán; agent cần nó vì người thiết kế không lường trước được mọi thứ, môi trường thay đổi, và có những lời giải không thể lập trình.
- Học có giám sát học từ các cặp có nhãn; đó là hồi quy (liên tục) hoặc phân loại (phân loại: nhị phân hoặc đa lớp, đơn nhãn hoặc đa nhãn).
- Học không giám sát mô tả dữ liệu không nhãn: phân cụm, giảm chiều, phân tích kết hợp, phát hiện ngoại lai.
- Học bán giám sát kết hợp ít nhãn với nhiều dữ liệu không nhãn; học tăng cường học từ phần thưởng qua tương tác.
- Học máy là một phần của AI và là công cụ then chốt của khoa học dữ liệu, cùng với thống kê và tri thức miền.

## Câu hỏi ôn tập

1. Nêu ba lý do xây dựng agent biết học, mỗi lý do một ví dụ.
2. Dữ liệu huấn luyện của mô hình có giám sát là gì, và mô hình cho ra gì?
3. Phân loại mỗi tác vụ là hồi quy hay phân loại: giá nhà, thư rác, nhiệt độ ngày mai, chữ số viết tay.
4. Gắn nhãn ảnh với mọi đối tượng có trong ảnh là đa lớp hay đa nhãn?
5. Kể tên ba tác vụ không giám sát và một ứng dụng của mỗi tác vụ.
6. Khi nào học bán giám sát hữu ích?
7. Tín hiệu huấn luyện trong học tăng cường khác học có giám sát thế nào?
8. Học máy nằm ở đâu so với AI, thống kê và khoa học dữ liệu?

> [!question]- Đáp án ngắn
> 1. Tình huống không lường trước (mê cung mới), môi trường thay đổi (thị trường chứng khoán), không có chương trình nào biết trước (nhận dạng khuôn mặt).
> 2. Các cặp có nhãn $(x, y)$; một dự đoán $\hat{y}$ cho đầu vào mới.
> 3. Hồi quy, phân loại, hồi quy, phân loại.
> 4. Đa nhãn (nhiều nhãn không loại trừ nhau cho mỗi ảnh).
> 5. Phân cụm (nhóm tài liệu), giảm chiều (trực quan hóa), phân tích kết hợp (sản phẩm mua cùng nhau); ngoài ra còn phát hiện ngoại lai.
> 6. Khi nhãn đắt đỏ nhưng dữ liệu không nhãn dồi dào (ví dụ khung hình video).
> 7. RL nhận phần thưởng (có thể bị trễ) cho chính hành động của nó, không nhận đáp án đúng cho từng đầu vào.
> 8. Học máy là một lĩnh vực con của AI (trong khoa học máy tính), giao với thống kê; cùng tri thức miền và dữ liệu, nó là lõi của khoa học dữ liệu.

## Tài liệu tham khảo

- Slide bài giảng: `2025-CS420-Lecture5-P1-MachineLearning.pdf`, CS420 Artificial Intelligence (tài liệu môn học riêng tư, không xuất bản).
- Đề cương CS420: `2025-CS420-Artificial Intelligence-24TT.pdf`, §2 và §5 (riêng tư).
- Lời cảm ơn ở slide 23: Maria-Florina Balcan, *Introduction to Machine Learning* 10-401, Carnegie Mellon University, Spring 2018; Ryan Urbanowicz, *An Introduction to Machine Learning*, PA CURE Machine Learning Workshop, University of Pennsylvania.
- Các công trình nghiên cứu ở slide 9, 14 và 16 được ghi tác giả và nơi công bố trên slide; chúng là ví dụ, không phải tài liệu bắt buộc.
- Stuart Russell và Peter Norvig, *Artificial Intelligence: A Modern Approach*, 4th ed., Pearson, 2020 — Chương 19, "Learning from Examples" (giáo trình trong đề cương).

Bài trước: [[vi/Courses/CS420/Lecture-4-3-Bayesian-Networks|Bài 4.3]] · Môn học: [[vi/Courses/CS420/index|CS420]] · Ôn thi: [[vi/Courses/CS420/Exam-Preparation|Ôn thi CS420]]
