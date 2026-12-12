---
title: Coursera 5.1 — Mô hình entropy cực đại nâng cao (Advanced Maximum Entropy Models)
note_id: natural-language-processing-coursera-advanced-maximum-entropy-models
lang: vi
type: article
order: 51
sources:
  - slides 05-01-Maxent Model Formulation (local teaching source) (L1, slides 1–10) & transcript
  - slides 05-02-Maxent Feature Overlap (local teaching source) (L2, slides 1–9) & transcript
  - slides 05-03-Maxent Classification (local teaching source) (L3, slides 1–6) & transcript
  - slides 05-04-Maxent Smoothing (local teaching source) (L4, slides 1–15) & transcript
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 60ffa92dd2fb
tags:
  - natural-language-processing
  - coursera
  - maxent
  - entropy
  - regularization
  - smoothing
  - lecture
publish: true
subject: natural-language-processing
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Bốn bài trong thư mục Coursera `[5-1]Week 5 - Advanced Maximum Entropy Models` (Christopher Manning): slide và transcript. **(L4 S8)** = bài 4, slide 8.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại slide và lời giảng. Các khối có tiêu đề **Bổ sung (Supplementary)** thêm số liệu tính lại, đính chính và code Python chạy được, không có trong bài giảng.
> **Trạng thái duyệt.** Được tạo từ slide và transcript, chủ sở hữu ghi chú chưa duyệt lại.

## Tổng quan

[[vi/Library/natural-language-processing/coursera/maximum-entropy-classifiers|Coursera 4.1]] đã giới thiệu mô hình maxent như các mô hình mũ được khớp bằng hợp lý có điều kiện cực đại. Thư mục này giải thích phần còn lại:

1. vì sao chúng được gọi là mô hình **entropy cực đại**—phân phối đều nhất thỏa các ràng buộc về đặc trưng (L1);
2. chúng xử lý các đặc trưng **chồng lấp** thế nào (không đếm trùng) nhưng không tự động mô hình hóa **tương tác** (L2);
3. mô hình có điều kiện liên hệ thế nào với mô hình maxent đồng thời (L3);
4. cách **làm trơn** chúng: dừng sớm, tiên nghiệm Gauss (chính quy hóa L2), dữ liệu ảo và ngưỡng cắt số đếm (L4).

**Mục tiêu học tập.** Sau thư mục này, bạn có thể:

- định nghĩa entropy và giải thích nguyên lý entropy cực đại với các ràng buộc về kỳ vọng đặc trưng;
- tính phân phối maxent cho các không gian sự kiện nhỏ (ví dụ nhãn từ loại và ví dụ 2×2);
- giải thích vì sao đặc trưng bị nhân bản không bị đếm trùng, và vì sao các số hạng tương tác phải được thêm vào tường minh;
- giải thích vì sao mô hình maxent có điều kiện là mô hình đồng thời với phân phối biên của dữ liệu bị cố định;
- giải thích vì sao trọng số không chính quy hóa có thể vô hạn, và viết hàm mục tiêu cùng gradient khi có tiên nghiệm Gauss.

## 1. Nguyên lý entropy cực đại (L1)

**Ý tưởng** (L1 S2). Có rất nhiều phân phối, phần lớn rất nhọn, quá cụ thể và quá khớp. Ta muốn một phân phối **đều, trừ những chỗ cụ thể mà ta yêu cầu**. Tính đều nghĩa là entropy cao, nên ta tìm các phân phối có những tính chất mong muốn nhưng đồng thời có entropy cao. Như Thomas Jefferson viết (1781): *"Ignorance is preferable to error and he is less remote from the truth who believes nothing than he who believes what is wrong."* (Thà không biết còn hơn biết sai; người không tin gì còn gần sự thật hơn người tin vào điều sai.)

**Entropy** (L1 S3) là độ bất định của một phân phối. Một sự kiện $x$ có xác suất $p_x$ mang "độ ngạc nhiên" $\log(1/p_x)$; entropy là độ ngạc nhiên kỳ vọng:

$$H(p) = E_p\left[\log_2 \frac{1}{p_x}\right] = -\sum_x p_x \log_2 p_x$$

Một lần tung đồng xu bất định nhất khi đồng xu cân đối (L1 S3). Transcript bổ sung: một sự kiện tưởng là không thể có độ ngạc nhiên vô hạn; một sự kiện chắc chắn có độ ngạc nhiên bằng không.

**Maxent như một bài toán tối ưu có ràng buộc** (L1 S4). Ta muốn cam kết ít nhất (entropy cực đại) trong khi vẫn giống một phân phối tham chiếu (dữ liệu). Lời giải: **cực đại hóa entropy $H$ với các ràng buộc dựa trên đặc trưng**

$$E_p[f_i] = E_{\hat{p}}[f_i] \quad \Longleftrightarrow \quad \sum_{x \in f_i} p_x = C_i$$

Thêm ràng buộc (đặc trưng) **làm giảm entropy cực đại**, **làm tăng khả năng cực đại của dữ liệu**, đưa phân phối **xa phân phối đều hơn** và **gần dữ liệu hơn** (L1 S4).

**Ví dụ đồng xu** (L1 S4–S5).

- Khi không ràng buộc, $H$ theo $p_{\text{HEADS}}$ đạt cực đại tại 0.5.
- Nếu coi $p_H$ và $p_T$ là hai số tự do, mặt entropy $H(p_H, p_T)$ đạt đỉnh khi mỗi số bằng $1/e$, vì $-x \log x$ cực đại tại $x = 1/e$.
- Thêm $p_H + p_T = 1$ giới hạn ta trên một đường thẳng, trên đó cực đại là $p_H = p_T = 1/2$.
- Thêm $p_H = 0.3$ chỉ còn lại một điểm khả thi.

Mỗi ràng buộc làm giảm entropy cực đại có thể đạt được (transcript).

**Ví dụ nhãn từ loại** (L1 S6–S7). Không gian sự kiện: NN, NNS, NNP, NNPS, VBZ, VBD, với số đếm thực nghiệm 3, 5, 11, 13, 3, 1 (36 token).

| Ràng buộc | NN | NNS | NNP | NNPS | VBZ | VBD |
| --- | --- | --- | --- | --- | --- | --- |
| không có, chỉ tổng xác suất bằng 1 | 1/6 | 1/6 | 1/6 | 1/6 | 1/6 | 1/6 |
| $f_N$ = {NN, NNS, NNP, NNPS}, $E[f_N] = 32/36$ | 8/36 | 8/36 | 8/36 | 8/36 | 2/36 | 2/36 |
| thêm $f_P$ = {NNP, NNPS}, $E[f_P] = 24/36$ | 4/36 | 4/36 | 12/36 | 12/36 | 2/36 | 2/36 |

Không có ràng buộc tổng bằng một, cực đại hóa riêng từng $-p \log p$ cho mỗi kết quả $1/e$; với ràng buộc đó, phân phối đều $1/6$ thì "quá đều". Mỗi đặc trưng cố định khối xác suất của tập của nó, và **bên trong mỗi tập khối xác suất vẫn chia đều**. Ta có thể tinh chỉnh tiếp, ví dụ với một đặc trưng phân biệt danh từ số ít và số nhiều hoặc các loại động từ (L1 S7).

**Tính lồi** (L1 S8–S9). Một hàm được gọi là lồi nếu $f\left(\sum_i w_i x_i\right) \ge \sum_i w_i f(x_i)$ với $\sum_i w_i = 1$ (quy ước trên slide: hàm nằm trên các dây cung của nó). Tính lồi bảo đảm một cực đại toàn cục duy nhất, vì mọi điểm cao hơn đều đạt được bằng leo đồi tham lam. Entropy có ràng buộc $H(p) = -\sum x \log x$ có tính chất này:

- $-x \log x$ lồi theo nghĩa này;
- tổng của các hàm như vậy cũng vậy;
- miền khả thi xác định bởi các ràng buộc tuyến tính là một không gian con tuyến tính, vốn lồi;
- nên mặt entropy có ràng buộc là lồi, và cách phát biểu đối ngẫu dạng mô hình mũ hợp lý cực đại cũng vậy.

> [!note] Bổ sung — "lồi" ở đây nghĩa là "lõm"
> Bất đẳng thức trên slide $f(\sum w_i x_i) \ge \sum w_i f(x_i)$ là định nghĩa thông thường của hàm **lõm (concave)** (một cái vòm có một cực đại). Theo thuật ngữ chuẩn, entropy là lõm, log-khả năng maxent là lõm, và log-khả năng âm mà các bộ tối ưu cực tiểu hóa là lồi. Tính chất quan trọng—một cực trị toàn cục duy nhất đạt được bằng leo đồi—vẫn như nhau.

## 2. Đặc trưng chồng lấp và tương tác đặc trưng (L2)

**Đặc trưng chồng lấp không bị đếm trùng** (L2 S2). Xét không gian sự kiện 2×2 (A hoặc a) × (B hoặc b) với số đếm thực nghiệm

| | A | a |
| --- | --- | --- |
| B | 2 | 1 |
| b | 2 | 1 |

- Chỉ với "all = 1" (tổng xác suất bằng 1), mỗi ô nhận 1/4.
- Thêm đặc trưng A với $E[A] = 2/3$ cho 1/3 mỗi ô A và 1/6 mỗi ô a; trọng số $\lambda_A$ nằm trên cột A.
- Thêm **cùng đặc trưng đó hai lần** (A = 2/3 lần nữa) cho **cùng phân phối**: hai trọng số $\lambda'_A + \lambda''_A$ đơn giản cộng lại bằng $\lambda_A$ cũ.

Khác với mô hình Naive Bayes, mô hình maxent không đếm trùng bằng chứng bị nhân bản.

**Ví dụ NER** (L2 S3). Dự đoán lớp của *Grace* trong *… at Grace Road*, với từ trước là *at*, nhãn từ loại IN NNP NNP, và hình dạng x Xx Xx:

| Loại đặc trưng | Đặc trưng | PERS | LOC |
| --- | --- | --- | --- |
| Previous word | at | −0.73 | 0.94 |
| Current word | Grace | 0.03 | 0.00 |
| Beginning bigram | <G | 0.45 | −0.04 |
| Current POS tag | NNP | 0.47 | 0.45 |
| Prev and cur tags | IN NNP | −0.10 | 0.14 |
| Previous state | Other | −0.70 | −0.92 |
| Current signature | Xx | 0.80 | 0.46 |
| Prev state, cur sig | O-Xx | 0.68 | 0.37 |
| Prev-cur-next sig | x-Xx-Xx | −0.69 | 0.37 |
| P. state − p-cur sig | O-x-Xx | −0.20 | 0.82 |
| … | | | |
| **Tổng** | | −0.58 | 2.68 |

*Grace* tương quan với PERSON nhưng không thêm nhiều bằng chứng ngoài đặc trưng tiền tố (từ bắt đầu bằng *G*): đặc trưng tiền tố tổng quát hơn đã mang thông tin đó, nên đặc trưng từ hiện tại chỉ nhận trọng số nhỏ (0.03) (L2 S3, transcript). Tổng thể LOC thắng (2.68 so với −0.58).

**Maxent không tự động mô hình hóa tương tác** (L2 S4–S5). Với số đếm thực nghiệm

| | A | a |
| --- | --- | --- |
| B | 1 | 1 |
| b | 1 | 0 |

chỉ các ràng buộc $A = 2/3$ và $B = 2/3$ cho

| | A | a |
| --- | --- | --- |
| B | 4/9 | 2/9 |
| b | 2/9 | 1/9 |

vì ô AB nhận trọng số $\lambda_A + \lambda_B$. Nó trơn hơn dữ liệu, nhưng không phải là dữ liệu. Để khớp dữ liệu, ta phải thêm một **đặc trưng tương tác** AB với $E[AB] = 1/3$; khi đó mô hình cho 1/3, 1/3, 1/3 và 0—đúng bằng phân phối thực nghiệm (L2 S5). Transcript nêu một cách khác: chỉ riêng một đặc trưng đúng cho AB, Ab và aB cũng khớp được dữ liệu.

**Câu đố** (L2 S6). Một mô hình maxent một đặc trưng được xây trên dữ liệu thực nghiệm của S2 (hàng B 2, 1; hàng b 2, 1); đặc trưng là hàng b (hai ô *bA* và *ba*). Kỳ vọng của đặc trưng và xác suất của mô hình trên bốn kết quả là gì?

> [!example]- Bổ sung — đáp án câu đố L2 S6
> Hàng b chứa 3 trong 6 quan sát, nên kỳ vọng thực nghiệm của đặc trưng là $3/6 = 1/2$. Mô hình phải đặt tổng khối xác suất 1/2 lên hàng b và ngoài ra đều nhất có thể, nên nó chia đều 1/2 trong hàng b và 1/2 còn lại đều trong hàng B: **mọi kết quả nhận 1/4**. Trọng số của đặc trưng bằng 0—ràng buộc đã được phân phối đều thỏa sẵn, nên đặc trưng này không cho mô hình biết thêm gì.

**Chọn số hạng tương tác** (L2 S7). Với các mô hình log-tuyến tính/hồi quy logistic trong thống kê, chuẩn mực là **tìm kiếm tham lam từng bước** trên mọi số hạng tương tác khả dĩ. Không gian này tăng theo hàm mũ, nhưng không sao với các mô hình 4–8 đặc trưng. Trong NLP, mô hình thường dùng hàng trăm nghìn đặc trưng (các *khuôn mẫu* đặc trưng sinh ra hàng triệu; transcript), nên không khả thi, và các số hạng tương tác thường được **thêm bằng tay dựa trên trực giác ngôn ngữ**.

**Ví dụ tương tác trong NER** (L2 S8). Đặc trưng trạng thái trước và đặc trưng hình dạng hiện tại tương tác với nhau. "Previous state = Other" âm mạnh cho cả hai lớp thực thể (phần lớn từ không phải thực thể), còn "current signature = Xx" (viết hoa) dương mạnh; tổng của chúng gần bằng không. Đặc trưng hội P=Other, C=Xx (O-Xx) nắm bắt tương tác đó: một từ viết hoa đứng sau một từ không phải thực thể có khả năng là thực thể cao hơn nhiều so với điều hai đặc trưng riêng lẻ gợi ý (0.68 cho PERS, 0.37 cho LOC).

## 3. Mô hình maxent có điều kiện cho phân loại (L3)

Các mô hình đồng thời $P(X)$ liên hệ thế nào với các mô hình có điều kiện $P(C \mid D)$ dùng cho phân loại (L3 S2–S5)?

- Coi không gian $C \times D$ là một không gian phức hợp $X$. $C$ thường nhỏ (2–100 lớp chủ đề, nhãn từ loại, nhãn thực thể), $D$ thường khổng lồ (không gian các văn bản). Về nguyên tắc ta có thể xây mô hình trên $P(C, D)$, với kỳ vọng $E(f_i) = \sum_{(c, d) \in (C, D)} P(c, d) f_i(c, d)$, nhưng không thể liệt kê $X$ một cách hiệu quả (L3 S2).
- $D$ có thể khổng lồ hoặc vô hạn, nhưng chỉ vài $d$ xuất hiện trong dữ liệu. Thêm một đặc trưng cho mỗi $d$ và ràng buộc kỳ vọng của nó khớp dữ liệu: $\forall d \in D: P(d) = \hat{P}(d)$. Khi đó phần lớn các phần tử của $P(c, d)$ bằng không, và kỳ vọng có thể dùng tổng dễ hơn nhiều trên dữ liệu quan sát (L3 S3):

$$E(f_i) = \sum_{(c, d) \in (C, D)} P(c, d) f_i(c, d) = \sum_{(c, d) \in (C, D) \wedge \hat{P}(d) > 0} P(c, d) f_i(c, d)$$

- Khi các phân phối biên của $D$ đã cố định, thứ duy nhất có thể thay đổi là phân phối có điều kiện (L3 S4):

$$P(c, d) = P(c \mid d) P(d) = P(c \mid d) \hat{P}(d)$$

- Vậy **mô hình có điều kiện là mô hình đồng thời với ràng buộc biên**, và trong mô hình này **cực đại hóa khả năng đồng thời và khả năng có điều kiện là tương đương** (L3 S5).

## 4. Làm trơn, tiên nghiệm và chính quy hóa (L4)

**Vì sao cần làm trơn** (L4 S2):

- **Quy mô.** Mô hình maxent trong NLP có thể có hơn một triệu đặc trưng; chỉ lưu một mảng tham số cũng tốn bộ nhớ.
- **Thưa thớt.** Rất dễ quá khớp; nhiều đặc trưng thấy khi huấn luyện sẽ không bao giờ xuất hiện lại khi kiểm thử.
- **Tối ưu.** Trọng số đặc trưng có thể **vô hạn**, và các bộ giải lặp có thể mất rất lâu để đi tới những giá trị vô hạn đó.

**Một ví dụ đồng xu** (L4 S3–S4). Với các đặc trưng {Heads} và {Tails},

$$p_{\text{HEADS}} = \frac{e^{\lambda_H}}{e^{\lambda_H} + e^{\lambda_T}}, \qquad p_{\text{TAILS}} = \frac{e^{\lambda_T}}{e^{\lambda_H} + e^{\lambda_T}}$$

Thực ra chỉ có một bậc tự do, $\lambda = \lambda_H - \lambda_T$:

$$p_{\text{HEADS}} = \frac{e^{\lambda}}{e^{\lambda} + e^{0}}, \qquad p_{\text{TAILS}} = \frac{e^{0}}{e^{\lambda} + e^{0}}$$

—đường cong logistic kinh điển (transcript). Với $h$ lần ngửa và $t$ lần sấp, log-khả năng của dữ liệu là

$$\log P(h, t \mid \lambda) = h \log p_{\text{HEADS}} + t \log p_{\text{TAILS}} = h\lambda - (t + h)\log(1 + e^{\lambda})$$

Với 2/2 tối ưu là $\lambda = 0$; với 3/1 nó dương ($p_H = 3/4$); với 4/0 khả năng tăng mãi khi $\lambda$ tăng, nên tối ưu là $\lambda = \infty$ (L4 S4).

**Dừng sớm (early stopping)** (L4 S5). Trường hợp 4/0 có hai vấn đề: $\lambda$ tối ưu là $\infty$, một chặng đường dài với bộ tối ưu; và phân phối học được nhọn y như phân phối thực nghiệm (không làm trơn). Một cách sửa là **dừng tối ưu sớm**, sau vài vòng lặp: $\lambda$ vẫn hữu hạn (dù lớn), và việc tối ưu không kéo dài mãi. Đầu vào 4/0, đầu ra gần 1/0 (ví dụ trong transcript: dừng ở $\lambda = 5$, khoảng 99% ngửa). Cách này phổ biến trong các công trình maxent ban đầu.

**Tiên nghiệm (MAP)** (L4 S6). Giả sử ta có kỳ vọng tiên nghiệm rằng tham số sẽ không quá lớn. Ta có thể cân bằng bằng chứng ủng hộ tham số lớn (hoặc vô hạn) với tiên nghiệm này; bằng chứng không bao giờ đánh bại hoàn toàn tiên nghiệm, nên tham số được làm trơn và giữ hữu hạn. Hàm mục tiêu trở thành khả năng hậu nghiệm cực đại:

$$\underbrace{\log P(C, \lambda \mid D)}_{\text{posterior}} = \underbrace{\log P(\lambda)}_{\text{prior}} + \underbrace{\log P(C \mid D, \lambda)}_{\text{evidence}}$$

(hậu nghiệm = tiên nghiệm + bằng chứng, trong không gian log).

**Tiên nghiệm Gauss (bậc hai, L2)** (L4 S7). Trực giác: tham số không nên lớn. Hình thức hóa: mỗi tham số có phân phối tiên nghiệm Gauss với trung bình $\mu_i$ và phương sai $\sigma_i^2$:

$$P(\lambda_i) = \frac{1}{\sigma_i \sqrt{2\pi}} \exp\left(-\frac{(\lambda_i - \mu_i)^2}{2\sigma_i^2}\right)$$

Điều này phạt tham số khi trôi quá xa khỏi giá trị trung bình tiên nghiệm, thường là $\mu = 0$ (một đặc trưng trọng số không thì không liên quan đến phân loại). **$2\sigma^2 = 1$ hoạt động tốt một cách đáng ngạc nhiên.** (Câu đùa trên slide—"They don't even capitalize my name anymore!"—là Gauss than phiền về chữ "gaussian" viết thường.) Transcript bổ sung rằng $\sigma$ nhỏ hơn nhiều nhanh chóng gây vấn đề, còn $2\sigma^2$ trong khoảng từ 1/2 đến 1,000 thường đều ổn.

**Tác động lên hàm mục tiêu và gradient** (L4 S8–S9). Với tiên nghiệm Gauss:

- mô hình đánh đổi một phần việc khớp kỳ vọng để có tham số nhỏ hơn;
- khi nhiều đặc trưng có thể giải thích một điểm dữ liệu, **các đặc trưng phổ biến hơn thường nhận nhiều trọng số hơn**;
- độ chính xác nhìn chung tăng.

Hàm mục tiêu và đạo hàm trở thành

$$\log P(C, \lambda \mid D) = \sum_{(c, d) \in (C, D)} \log P(c \mid d, \lambda) - \sum_i \frac{(\lambda_i - \mu_i)^2}{2\sigma_i^2} + k$$

$$\frac{\partial \log P(C, \lambda \mid D)}{\partial \lambda_i} = \text{actual}(f_i, C) - \text{predicted}(f_i, \lambda) - \frac{\lambda_i - \mu_i}{\sigma^2}$$

và khi lấy trung bình tiên nghiệm bằng 0 (L4 S9), số hạng phạt là $\sum_i \lambda_i^2 / 2\sigma^2$ và số hạng gradient thêm vào là $-\lambda_i / \sigma^2$. Tại điểm tối ưu, kỳ vọng dự đoán của mỗi đặc trưng nhỏ hơn kỳ vọng thực tế một chút. Đồ thị trên slide cho đồng xu 4/0 cho thấy $2\sigma^2 = \infty$ (không tiên nghiệm) không có cực đại hữu hạn, còn $2\sigma^2 = 10$ và $2\sigma^2 = 1$ có cực đại hữu hạn, gần 0 hơn với tiên nghiệm mạnh hơn.

> [!warning] Hai chỗ sai trong hàm mục tiêu ở L4 S8–S9
> - Slide viết $\log P(C, \lambda \mid D) = \log P(C \mid D, \lambda) - \log P(\lambda)$. Theo L4 S6, tiên nghiệm được **cộng vào**: $\log P(C \mid D, \lambda) + \log P(\lambda)$. Thay log-tiên nghiệm Gauss, $\log P(\lambda) = -\sum_i (\lambda_i - \mu_i)^2/2\sigma_i^2 + k$, cho ra dạng có phạt, mà slide sau đó viết đúng.
> - Trong dạng có phạt đó, slide lấy tổng của $P(c \mid d, \lambda)$; đúng ra phải là $\log P(c \mid d, \lambda)$, tức log-khả năng có điều kiện. Đạo hàm trên cùng các slide là đúng.

**Vì sao đặc trưng phổ biến hơn nhận trọng số** (transcript). Ta trả giá phạt của tiên nghiệm cho một trọng số khác không chỉ một lần, nhưng được lợi từ nó ở mọi điểm dữ liệu mà đặc trưng có ích. Một đặc trưng có ích trên nhiều điểm có thể vượt qua tiên nghiệm; một đặc trưng chỉ giúp một nhúm điểm thì không.

**Làm trơn trong NER** (L4 S10). Trong mô hình cho *Grace*, nhờ làm trơn, các đặc trưng tiền tố (<G) và nhãn đơn (NNP) phổ biến hơn có trọng số lớn hơn các đặc trưng cả từ (*Grace*) và cặp nhãn (IN NNP) cụ thể hơn. Các đặc trưng hội vẫn nhận trọng số khi chúng thực sự thêm thông tin, như O-Xx (transcript).

**Gán nhãn từ loại** (L4 S11; Toutanova et al. 2003):

| | Độ chính xác tổng thể | Độ chính xác trên từ chưa biết |
| --- | --- | --- |
| Không làm trơn | 96.54 | 85.20 |
| Có làm trơn | 97.10 | 88.20 |

Làm trơn **làm mềm phân phối**, **đẩy trọng số sang các đặc trưng giải thích tốt hơn**, **cho phép đổ nhiều đặc trưng vào mô hình một cách an toàn**, và **tăng tốc hội tụ** (nếu cả hai mô hình được phép hội tụ). Transcript giải thích các đường cong huấn luyện: không làm trơn, độ chính xác kiểm thử tăng đến đỉnh rồi giảm khi mô hình quá khớp (dừng sớm quanh 100 vòng lặp sẽ cho khoảng 96.87); có làm trơn, độ chính xác tăng đến khi hội tụ. Mức tăng trên từ chưa biết (+3 điểm) quan trọng nhất trong ứng dụng.

**Chính quy hóa** (L4 S12). Nói về "tiên nghiệm" và "ước lượng MAP" là ngôn ngữ Bayes; thống kê tần suất gọi là **chính quy hóa (regularization)**, và tiên nghiệm Gauss là **chính quy hóa L2**. Tên gọi không làm thay đổi gì về toán.

**Dữ liệu ảo** (L4 S13). Một lựa chọn khác là làm trơn dữ liệu, không phải tham số: biến 4/0 thành 5/1, tương đương thêm hai điểm dữ liệu và tương tự làm trơn cộng một cho mô hình sinh. Nhưng thật khó biết nên tạo dữ liệu nhân tạo nào cho một mô hình có hàng triệu tham số mà không lấn át dữ liệu thật (transcript).

**Ngưỡng cắt số đếm** (L4 S14). Trong NLP, các đặc trưng có số đếm thực nghiệm thấp thường bị loại bỏ. Đây là một cách làm trơn rất yếu và gián tiếp—tương đương khóa trọng số của chúng bằng không, tức một tiên nghiệm Gauss trung bình không và phương sai không. Nó loại bỏ chính những đặc trưng cần làm trơn nhất và tăng tốc ước lượng nhờ thu nhỏ mô hình, **nhưng ngưỡng cắt số đếm nhìn chung làm giảm độ chính xác khi đã có làm trơn thích hợp**. Khuyến nghị: không dùng ngưỡng cắt số đếm trừ khi bắt buộc vì lý do bộ nhớ. Transcript cũng nhắc tới tiên nghiệm L1 như một cách khác, mới hơn, để giảm số đặc trưng, không được trình bày ở đây.

> [!note] Bổ sung — kiểm tra hai con số từ transcript
> Với đồng xu 4/0, tối ưu khi $2\sigma^2 = 1$ là $\lambda = 0.67$, tức $P(H) = 0.663$—đúng "khoảng hai phần ba là ngửa" như người giảng mô tả. Với $2\sigma^2 = 10$ là $\lambda = 2.13$, $P(H) = 0.894$; câu "khoảng 95 phần trăm" của người giảng là lỏng ($\lambda = 2$ đã cho 0.881). Với phiên bản dữ liệu ảo 5/1, trọng số hợp lý cực đại là $\lambda = \log 5 = 1.61$, không phải "khoảng 1.2". Mục 5 tính các giá trị này.

## 5. Bổ sung — khớp maxent và làm trơn bằng Python

Chương trình khớp các mô hình maxent đồng thời trên không gian sự kiện nhỏ bằng leo gradient (gradient = thực tế − dự đoán, trừ thêm $\lambda/\sigma^2$ khi có tiên nghiệm). Nó tái tạo ví dụ nhãn từ loại của L1, các ví dụ chồng lấp và tương tác cùng câu đố của L2, và các ví dụ đồng xu của L4.

```python
import math

def fit_maxent(events, counts, features, two_sigma_sq=None, steps=20000, lr=0.5):
    """Joint maxent over a finite event space: P(x) ∝ exp(Σ λ_i f_i(x)).
    Gradient ascent on Σ_x count(x) log P(x) − Σ λ_i² / (2σ²); gradient = actual − predicted − λ/σ²."""
    n = sum(counts)
    lam = [0.0] * len(features)
    for _ in range(steps):
        scores = [math.exp(sum(l * f(x) for l, f in zip(lam, features))) for x in events]
        z = sum(scores)
        p = [s / z for s in scores]
        for i, f in enumerate(features):
            actual = sum(c * f(x) for x, c in zip(events, counts))
            predicted = n * sum(pi * f(x) for x, pi in zip(events, p))
            penalty = 2 * lam[i] / two_sigma_sq if two_sigma_sq else 0.0
            lam[i] += lr * (actual - predicted - penalty) / n
    return p, lam

# L1 S6-S7: six POS tags, empirical counts 3 5 11 13 3 1 (36 tokens)
tags = ["NN", "NNS", "NNP", "NNPS", "VBZ", "VBD"]
counts = [3, 5, 11, 13, 3, 1]
f_N = lambda t: t.startswith("NN")
f_P = lambda t: t in ("NNP", "NNPS")
for name, feats in [("no features", []), ("f_N", [f_N]), ("f_N + f_P", [f_N, f_P])]:
    p, _ = fit_maxent(tags, counts, feats)
    print(f"{name:11s}", " ".join(f"{round(36 * x, 2):g}/36" for x in p))

# L2: a 2x2 space of outcomes (A or a) x (B or b)
cells = [("A", "B"), ("a", "B"), ("A", "b"), ("a", "b")]
fA = lambda x: x[0] == "A"
fB = lambda x: x[1] == "B"
fAB = lambda x: x == ("A", "B")
fb = lambda x: x[1] == "b"
def show(counts, feats):
    p, lam = fit_maxent(cells, counts, feats)
    return " ".join(f"{c[0]}{c[1]}={x:.3f}" for c, x in zip(cells, p)), [round(l, 3) for l in lam]
overlap = [2, 1, 2, 1]                   # S2: B row 2 1, b row 2 1
print("overlap, A      :", show(overlap, [fA]))
print("overlap, A twice:", show(overlap, [fA, fA]))
interact = [1, 1, 1, 0]                  # S4: B row 1 1, b row 1 0
print("interaction, A+B   :", show(interact, [fA, fB])[0])
print("interaction, A+B+AB:", show(interact, [fA, fB, fAB])[0])
print("quiz (feature b)   :", show(overlap, [fb])[0])

# L4 S3-S9: coin with one parameter λ, P(heads) = e^λ / (1 + e^λ), Gaussian prior with mean 0
def best_lambda(h, t, two_sigma_sq=None):
    lam = 0.0
    for _ in range(200000):
        grad = h - (h + t) * math.exp(lam) / (1 + math.exp(lam))
        if two_sigma_sq:
            grad -= 2 * lam / two_sigma_sq
        lam += 0.01 * grad
    return lam
for h, t in [(2, 2), (3, 1), (4, 0)]:
    row = []
    for s in [None, 10, 1]:
        lam = best_lambda(h, t, s)
        row.append(f"2σ²={'∞' if s is None else s}: λ={lam:.2f} P(H)={math.exp(lam) / (1 + math.exp(lam)):.3f}")
    print(f"{h}/{t}:", " | ".join(row))
print("virtual data 5/1: λ =", round(math.log(5), 3))
# no features 6/36 6/36 6/36 6/36 6/36 6/36
# f_N         8/36 8/36 8/36 8/36 2/36 2/36
# f_N + f_P   4/36 4/36 12/36 12/36 2/36 2/36
# overlap, A      : ('AB=0.333 aB=0.167 Ab=0.333 ab=0.167', [0.693])
# overlap, A twice: ('AB=0.333 aB=0.167 Ab=0.333 ab=0.167', [0.347, 0.347])
# interaction, A+B   : AB=0.444 aB=0.222 Ab=0.222 ab=0.111
# interaction, A+B+AB: AB=0.333 aB=0.333 Ab=0.333 ab=0.000
# quiz (feature b)   : AB=0.250 aB=0.250 Ab=0.250 ab=0.250
# 2/2: 2σ²=∞: λ=0.00 P(H)=0.500 | 2σ²=10: λ=0.00 P(H)=0.500 | 2σ²=1: λ=0.00 P(H)=0.500
# 3/1: 2σ²=∞: λ=1.10 P(H)=0.750 | 2σ²=10: λ=0.88 P(H)=0.706 | 2σ²=1: λ=0.33 P(H)=0.583
# 4/0: 2σ²=∞: λ=8.99 P(H)=1.000 | 2σ²=10: λ=2.13 P(H)=0.894 | 2σ²=1: λ=0.67 P(H)=0.663
# virtual data 5/1: λ = 1.609
```

Đọc kết quả:

- Các phân phối nhãn đúng bằng các phân phối ở L1 S6–S7.
- Thêm đặc trưng A hai lần giữ nguyên phân phối và chia trọng số $\log 2 = 0.693$ thành $0.347 + 0.347$.
- A + B cho 4/9, 2/9, 2/9, 1/9; thêm AB tái tạo đúng dữ liệu (ô cuối tiến về 0 khi các trọng số tăng không giới hạn).
- Đặc trưng của câu đố cho phân phối đều.
- Không có tiên nghiệm, trọng số cho 4/0 cứ tăng mãi (8.99 sau một số bước cố định—thực chất là dừng sớm); với $2\sigma^2 = 10$ hoặc $1$, nó dừng ở một giá trị hữu hạn.

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Maxent = mô hình mũ hợp lý cực đại.** Cực đại hóa entropy với các ràng buộc kỳ vọng và cực đại hóa khả năng của một mô hình mũ là hai cách nhìn (bài toán gốc và đối ngẫu) của cùng một lời giải (L1 S4, S9).
- **Chồng lấp và tương tác.** Đặc trưng bị nhân bản hoặc chồng lấp không bị đếm trùng; nhưng phép hội của hai đặc trưng không được mô hình hóa trừ khi bạn thêm nó làm một đặc trưng (L2 S2–S5).
- **Trọng số ≠ tầm quan trọng khi đứng riêng.** Một đặc trưng cụ thể (từ hiện tại *Grace*) có thể nhận trọng số nhỏ vì một đặc trưng tổng quát hơn (tiền tố *G*) đã giải thích dữ liệu, nhất là khi có tiên nghiệm (L2 S3, L4 S10).
- **Trọng số vô hạn.** Các mẫu tuyệt đối trong dữ liệu (4/0) đẩy trọng số không chính quy hóa ra vô cực; đây vừa là vấn đề quá khớp vừa là vấn đề tối ưu (L4 S4–S5).
- **Tiên nghiệm = chính quy hóa.** "Tiên nghiệm Gauss trung bình 0" và "chính quy hóa L2" là cùng một số hạng phạt (L4 S12); ngưỡng cắt số đếm là trường hợp cực đoan với phương sai 0 (L4 S14).
- **Làm trơn thường giúp tăng độ chính xác,** đặc biệt trên từ chưa biết (L4 S11).

## Tóm tắt

- Nguyên lý maxent chọn phân phối có entropy cao nhất (đều nhất) khớp với kỳ vọng thực nghiệm của các đặc trưng được chọn; mỗi đặc trưng làm giảm entropy có thể đạt được và đưa mô hình về gần dữ liệu (L1).
- Maxent xử lý đặc trưng chồng lấp mà không đếm trùng, nhưng hiệu ứng tương tác cần các đặc trưng hội tường minh, mà người làm NLP thường thêm bằng tay (L2).
- Một mô hình có điều kiện $P(c \mid d)$ là một mô hình maxent đồng thời có phân phối biên của dữ liệu cố định theo thực nghiệm, nên cực đại hóa khả năng đồng thời và có điều kiện trùng nhau (L3).
- Trọng số không chính quy hóa có thể phân kỳ; dừng sớm, tiên nghiệm Gauss (chính quy hóa L2, $2\sigma^2 = 1$ là mặc định tốt), dữ liệu ảo và ngưỡng cắt số đếm là các lựa chọn làm trơn, trong đó tiên nghiệm Gauss được khuyến nghị (L4).

## Câu hỏi ôn tập

1. Định nghĩa entropy như độ ngạc nhiên kỳ vọng. Entropy cực đại có thể đạt được thay đổi thế nào khi thêm ràng buộc?
2. Với số đếm nhãn NN 3, NNS 5, NNP 11, NNPS 13, VBZ 3, VBD 1, phân phối maxent với các ràng buộc $f_N$ và $f_P$ là gì?
3. Vì sao thêm cùng một đặc trưng hai lần không làm thay đổi mô hình maxent, khác với Naive Bayes?
4. Trong ví dụ tương tác 2×2, vì sao các đặc trưng A và B cho ô AB 4/9, và điều gì sửa được nó?
5. Có thể xem một mô hình có điều kiện $P(c \mid d)$ là một mô hình maxent đồng thời như thế nào?
6. Vì sao trọng số tối ưu là vô hạn với 4 lần ngửa và 0 lần sấp? Nêu hai cách khắc phục.
7. Viết gradient của log-khả năng có phạt với tiên nghiệm Gauss trung bình 0. Nó hàm ý điều gì tại điểm tối ưu?
8. Vì sao ngưỡng cắt số đếm thường làm giảm độ chính xác khi đã dùng làm trơn thích hợp?

> [!question]- Đáp án ngắn
> 1. $H(p) = E_p[\log_2(1/p_x)] = -\sum_x p_x \log_2 p_x$. Mỗi ràng buộc thu hẹp tập khả thi, nên entropy cực đại giảm (và khả năng của dữ liệu tăng).
> 2. $f_N$ cố định danh từ ở 32/36 và $f_P$ cố định danh từ riêng ở 24/36; trong mỗi tập khối xác suất chia đều: NN 4/36, NNS 4/36, NNP 12/36, NNPS 12/36, VBZ 2/36, VBD 2/36.
> 3. Ràng buộc $E[f] = \hat{E}[f]$ là như nhau dù phát biểu một hay hai lần; mô hình chỉ chia trọng số giữa các bản sao ($\lambda' + \lambda'' = \lambda$). Naive Bayes nhân từng bản sao vào riêng.
> 4. Ô AB là ô duy nhất cả hai đặc trưng cùng kích hoạt, nên điểm của nó là $e^{\lambda_A + \lambda_B}$, và lời giải nhất quán với A = 2/3 và B = 2/3 là tích 2/3 × 2/3 = 4/9. Thêm một đặc trưng hội AB với kỳ vọng 1/3 (hoặc một đặc trưng cho {AB, Ab, aB}) tái tạo được dữ liệu.
> 5. Cố định mọi phân phối biên $P(d) = \hat{P}(d)$ bằng cách thêm một đặc trưng cho mỗi $d$ quan sát được; khi đó $P(c, d) = P(c \mid d)\hat{P}(d)$, chỉ phân phối có điều kiện thay đổi được, và cực đại hóa khả năng đồng thời và có điều kiện là tương đương.
> 6. $\log P = 4\lambda - 4\log(1 + e^{\lambda})$ tăng với mọi $\lambda$, tiến về 0 khi $\lambda \to \infty$. Cách khắc phục: dừng sớm, tiên nghiệm Gauss (chính quy hóa L2), dữ liệu ảo (ví dụ 5/1).
> 7. $\partial/\partial\lambda_i = \text{actual}(f_i) - \text{predicted}(f_i, \lambda) - \lambda_i/\sigma^2$. Tại điểm tối ưu, số đếm dự đoán nhỏ hơn số đếm thực tế một lượng $\lambda_i/\sigma^2$, và các trọng số giữ hữu hạn.
> 8. Ngưỡng cắt đặt trọng số của các đặc trưng hiếm bằng đúng không (một tiên nghiệm phương sai không), bỏ đi thông tin mà tiên nghiệm Gauss sẽ giữ lại ở dạng đã co lại; nó chủ yếu đáng làm để tiết kiệm bộ nhớ.

## Tài liệu tham khảo

- Coursera NLP (Christopher Manning), slide Tuần 5.1 `slides_05-01` đến `slides_05-04` và transcript (tài liệu riêng của môn học, không công bố).
- Các công trình được trích trên slide: Toutanova et al. (2003), gán nhãn từ loại có và không làm trơn.

Quay lại [[vi/Library/natural-language-processing/coursera/index|Natural Language Processing Coursera]] · [[vi/Library/natural-language-processing/index|Natural Language Processing]].
