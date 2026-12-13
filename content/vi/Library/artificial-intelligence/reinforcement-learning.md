---
title: "Bài 8: Reinforcement Learning"
note_id: artificial-intelligence-reinforcement-learning
lang: vi
type: article
order: 80
sources:
  - Reinforcement Learning (local lecture, pp. 4–56)
created: 2026-12-12
modified: 2026-12-13
content_status: complete
review_status: unreviewed
tags: [artificial-intelligence, lecture, reinforcement-learning, bandits]
publish: true
subject: artificial-intelligence
source_type: lecture-derived
copyright_review: pending
visibility: default
translation_status: current
source_revision: "fcd2aada96c4"
---

> [!info] Cách đọc ghi chú này
> **Nguồn** — Nguyễn Ngọc Thảo, *Reinforcement Learning*. S12 là trang 12 trong PDF lưu cục bộ. S4–S39 trình bày quyết định tuần tự, S40–S54 đi sâu vào bandit, còn S55–S56 liệt kê nguồn.
> **Thứ tự đọc** — Bài 8 đứng sau [[vi/Library/artificial-intelligence/graph-neural-networks|GNN]] trong mục lục website. Bạn có thể học trực tiếp bài này nếu đã biết xác suất cơ bản.
> **Phạm vi** — Ví dụ robot, dịch vụ giao hàng, sơ đồ, code và bài luyện tập được soạn bổ sung. Các ghi chú về S32, S33 và S51 phân biệt chỗ cần đính chính với khác biệt do quy ước. Tác giả chưa duyệt bài này.

## Vì sao bài này quan trọng

Robot giao hàng có thể kết thúc ngay để lấy 3 điểm, hoặc mất 1 điểm sạc pin rồi nhận 6 điểm ở bước sau. Nên chọn cách nào? Câu trả lời phụ thuộc vào điều xảy ra sau mỗi hành động và mức coi trọng phần thưởng tương lai.

Có hai điểm khó. Thứ nhất, hành động hôm nay có thể thay đổi những gì agent làm được sau này. Thứ hai, khi thử một phương án ta thường không biết kết quả của các phương án còn lại. Robot minh họa hệ quả đến muộn. Ví dụ hai dịch vụ giao hàng sẽ tách riêng bài toán học khi chỉ nhận phản hồi cho lựa chọn đã thực hiện.

**Lộ trình**

1. Theo dõi một quyết định từ quan sát đến phần thưởng và tính xác suất quỹ đạo (S4–S19, S26–S27).
2. Tính return, so sánh policy và suy ra các phương trình Bellman (S20–S33).
3. Xét khi nào model giúp lập kế hoạch (S34–S39).
4. Đo regret, suy ra UCB1 và chạy mô phỏng mười arm (S40–S54).

**Trước khi bắt đầu** — Ôn tín hiệu học trong [[vi/Library/artificial-intelligence/machine-learning-basics|Machine Learning Basics]], xác suất có điều kiện và trung bình có trọng số. Phần cận tin cậy cần logarit tự nhiên. Bạn có thể tính ví dụ số trước rồi quay lại đọc phép suy dẫn.

## 1. Vòng tương tác (S4–S13)

Trong reinforcement learning (RL), **agent** thử hành động và nhận phản hồi từ **environment**. Ở thời điểm $t$, robot đọc cảm biến, chọn $A_t$, nhận $R_{t+1}$ rồi quan sát tình huống tiếp theo. Chuỗi tương tác này tạo thành một trajectory. Một episode có thể kết thúc khi giao hàng xong.

```mermaid
flowchart TD
  O["Observation at t"] --> P["Agent applies policy"]
  P --> A["Action A_t"]
  A --> E["Environment changes state"]
  E --> R["Reward R at t + 1"]
  E --> N["Next observation"]
  N --> P
  R --> L["Learning update"]
  L -.-> P
```

Trong supervised learning, một mẫu có nhãn có thể chỉ rõ nên rẽ hướng nào ở ngã tư. Ở đây robot có thể phải đợi vài phút mới nhận điểm giao hàng. Điểm đó đánh giá kết quả trên lộ trình đã đi. Nó không chỉ ra lần rẽ nào có công, cũng không cho biết đi đường khác sẽ thế nào. Xác định quyết định trước đó đóng góp ra sao vào kết quả đến muộn là bài toán **credit assignment**.

### 1.1 State và observation

**State** chứa đủ thông tin để xác định phân phối của trạng thái kế tiếp và phần thưởng khi biết hành động. **Observation** là những gì cảm biến cho thấy. Hai khung hình giống nhau có thể ứng với hai mức pin khác nhau. Ta có thể bổ sung cảm biến pin hoặc dùng lịch sử quan sát để ước lượng thông tin còn thiếu.

Với state có tính Markov, khi đã biết trạng thái và hành động hiện tại, ta không cần thêm lịch sử cũ để dự đoán phân phối của trạng thái kế tiếp và phần thưởng. Đây là giả định cần kiểm tra. Nếu hạn giao làm thay đổi khả năng hoàn thành, hãy đưa thời gian còn lại vào state. Khi chỉ quan sát được một phần, agent có thể lưu lịch sử hoặc duy trì phân phối xác suất trên các trạng thái có thể xảy ra.

> [!question]- Tự kiểm tra — chỉ dùng vị trí làm state
> Hai robot ở cùng vị trí nhưng chỉ một con đủ pin leo dốc. Cùng chọn “leo”, chúng có phân phối trạng thái tiếp theo khác nhau. Chỉ giữ vị trí sẽ làm mất thông tin ảnh hưởng đến kết quả.

### 1.2 Đọc một bước chuyển và tránh lệch chỉ số reward

S24 gắn $r_t$ với bước chuyển bắt đầu tại $s_t$. Ta dùng quy ước của Sutton và Barto, gọi phần thưởng nhận sau $A_t$ là $R_{t+1}$. Cả hai cách đều chỉ cùng một sự kiện. Robot bắt đầu ở trạng thái ít pin $L$, có thể sang trạng thái đã sạc $C$ rồi kết thúc ở $T_{\rm end}$.

| Trạng thái | Hành động | Phần thưởng | Trạng thái sau |
| --- | --- | --- | --- |
| $L$ | Kết thúc ngay | $+3$ | $T_{\rm end}$ |
| $L$ | Sạc | $-1$ | $C$ |
| $C$ | Giao hàng | $+6$ | $T_{\rm end}$ |

Không cộng thêm điểm khi đã ở trạng thái kết thúc. Phần thưởng cuối đã được ghi ở bước chuyển vào đó.

## 2. Policy và trajectory (S14–S19, S26–S27)

### 2.1 Chọn hành động

**Policy** quyết định cách chọn hành động. Khi biết state, policy tất định chọn $a=\pi(s)$, còn policy ngẫu nhiên lấy mẫu từ $\pi(a\mid s)$. Sạc hay dừng là lựa chọn rời rạc. Tốc độ động cơ có thể liên tục. Cần phân biệt việc robot chủ động chọn ngẫu nhiên với sự bất định của thời gian di chuyển.

**Categorical policy** gán một xác suất cho mỗi hành động rời rạc. Tại $L$, nếu xác suất kết thúc và sạc lần lượt là $(0.25,0.75)$ thì khả năng chọn sạc cao gấp ba. **Gaussian policy** cho tốc độ liên tục có thể xuất trung bình và độ lệch chuẩn dương rồi lấy mẫu tốc độ. Nếu động cơ có giới hạn, bộ điều khiển còn phải xử lý những mẫu ngoài khoảng cho phép.

### 2.2 Xác suất của một quỹ đạo đến từ đâu?

Một trajectory $\tau=(s_0,a_0,s_1,\ldots,a_{T-1},s_T)$ ghi $T$ quyết định và $T+1$ trạng thái. Gọi $\rho_0$ là phân phối ban đầu và $P$ là xác suất chuyển trạng thái. Với trạng thái và hành động rời rạc, nhân các xác suất có điều kiện dọc đường đi. Trong ví dụ này phần thưởng được xác định từ bước chuyển.

$$
P_\pi(\tau)=\rho_0(s_0)\prod_{t=0}^{T-1}
\pi(a_t\mid s_t)P(s_{t+1}\mid s_t,a_t).
$$

> [!example]- Supplementary — thêm khả năng bộ sạc bị hỏng
> Chắc chắn bắt đầu ở $L$. Xác suất chọn sạc là 0.75. Dù kết quả thế nào cũng mất 1 điểm. Sạc thành công với xác suất 0.8, nếu hỏng thì episode kết thúc. Khi đã sạc xong, robot chắc chắn giao được hàng.
>
> - Kết thúc ngay — $1(0.25)(1)=0.25$.
> - Sạc rồi giao hàng — $1(0.75)(0.8)(1)(1)=0.60$.
> - Sạc thất bại — $1(0.75)(0.2)=0.15$.
>
> Ba khả năng bao quát mọi trường hợp nên tổng xác suất bằng 1. Agent điều khiển con số 0.75 qua policy. Xác suất 0.8 thuộc về môi trường.

> [!question]- Tự kiểm tra — policy tất định có thể tạo ra nhiều quỹ đạo không?
> Có. Luôn chọn sạc vẫn có thể gặp sạc tốt hoặc hỏng. Trạng thái ban đầu ngẫu nhiên cũng có thể làm đường đi thay đổi.

## 3. Từ reward đến mục tiêu tối ưu (S20–S27)

### 3.1 Khoảng thời gian xét và hệ số chiết khấu

Reward chấm điểm một lần chuyển trạng thái. Return cộng dồn phần thưởng đến thời điểm kết thúc $T$, mỗi bước xa hơn nhân thêm hệ số chiết khấu $\gamma$. Đặt $G_T=0$.

$$
G_t=\sum_{k=0}^{T-t-1}\gamma^k R_{t+k+1}
=R_{t+1}+\gamma G_{t+1}.
$$

Khi $\gamma=1$, mọi phần thưởng trong tổng hữu hạn có trọng số như nhau. Khi $\gamma=0$, chỉ phần thưởng ngay sau hành động có ý nghĩa. Bài toán liên tục có thể không có bước cuối. Nếu độ lớn phần thưởng không vượt quá $M$ và $0\le\gamma<1$, tổng cấp số nhân cho cận trên của độ lớn return là $M/(1-\gamma)$.

> [!example]- Supplementary — vì sao phần thưởng đầu có số mũ bằng 0
> Với chuỗi $2,0,8$ và $\gamma=0.5$, tính ngược từ cuối được $G_2=8$, $G_1=0+0.5(8)=4$, $G_0=2+0.5(4)=4$. Khai triển trực tiếp cũng được $2+0.5(0)+0.25(8)=4$. Bắt đầu số mũ từ 1 sẽ chiết khấu thừa một lần.

### 3.2 Trường hợp sạc luôn hoạt động

1. Kết thúc ngay cho $G_0=3$.
2. Nếu sạc, bước cuối cho $G_1=6$. Tính ngược với $\gamma=0.9$ được $G_0=-1+0.9(6)=4.4$.
3. Sạc có lợi hơn khi $-1+6\gamma>3$, tức $\gamma>2/3$. Tại ngưỡng này hai lựa chọn ngang nhau.

> [!question]- Nếu hệ số chiết khấu là 0.5 thì sao?
> Sạc chỉ cho return bằng 2. Nên nhận ngay 3 điểm.

### 3.3 Kỳ vọng return khi sạc có thể hỏng

Mục tiêu lấy trung bình return trên các đường đi do policy và môi trường cùng tạo ra. Với tập quỹ đạo rời rạc, ta viết S27 thành

$$
J(\pi)=\mathbb E_{\tau\sim P_\pi}[G_0]
=\sum_\tau P_\pi(\tau)G_0(\tau),\qquad
\pi^*\in\arg\max_\pi J(\pi).
$$

> [!example]- Supplementary — mỗi đường đi chỉ nhân xác suất một lần
> Với $\gamma=0.9$, ba đường ở mục 2.2 cho $3,4.4,-1$. Đóng góp từng đường là $0.25(3)=0.75$, $0.60(4.4)=2.64$ và $0.15(-1)=-0.15$. Tổng bằng **3.24**. Nếu nhân 2.64 thêm với 0.75 thì đã tính xác suất chọn sạc hai lần.

Thiết kế reward ảnh hưởng trực tiếp đến hành vi. Nếu chỉ cần cắm sạc là nhận điểm nhiều lần, robot có thể học cách ở mãi tại trạm. Hãy thử tìm hành vi tối đa hóa phần thưởng vừa thiết kế rồi kiểm tra xem nó có thực sự phục vụ mục tiêu giao hàng không.

## 4. Bốn hàm giá trị (S28–S32)

Một lần chạy cho một return. **Value** lấy kỳ vọng trên các diễn biến có thể xảy ra. $Q^\pi$ cố định hành động đầu tiên rồi làm theo policy. $V^\pi$ tính trung bình cả lựa chọn đầu tiên.

$$
Q^\pi(s,a)=\mathbb E_\pi[G_t\mid S_t=s,A_t=a],
\qquad V^\pi(s)=\sum_a\pi(a\mid s)Q^\pi(s,a).
$$

| Hàm | Quyết định đầu | Các bước sau |
| --- | --- | --- |
| $V^\pi(s)$ | Lấy mẫu theo $\pi$ | Theo $\pi$ |
| $Q^\pi(s,a)$ | Cố định $a$ | Theo $\pi$ |
| $V^*(s)$ | Chọn tối ưu | Hành động tối ưu |
| $Q^*(s,a)$ | Cố định $a$ | Hành động tối ưu |

Khi sạc luôn tốt và chọn đều hai cách, $V^\pi(L)=(3+4.4)/2=3.7$. Khi sạc có thể hỏng, xét riêng trường hợp đã chọn sạc. Giá trị hành động là $0.8(4.4)+0.2(-1)=3.32$. Lấy trung bình theo policy ở mục 2 lại được $0.25(3)+0.75(3.32)=3.24$. Không có quỹ đạo thực tế nào nhận đúng 3.24.

> [!warning] Supplementary — phân biệt hành động với giá trị ở S32
> Dòng cuối S32 dùng giá trị lớn nhất trong khi cần tìm hành động. Với tập hành động hữu hạn, dùng
>
> $$
> V^*(s)=\max_a Q^*(s,a),\qquad
> a^*(s)\in\arg\max_a Q^*(s,a).
> $$
>
> Khi sạc có thể hỏng, giá trị lớn nhất là 3.32. Hành động đạt giá trị đó là **sạc**. Ký hiệu thuộc tập cho phép nhiều hành động đồng hạng.

> [!question]- Tự kiểm tra — khi nào hai hàm Q khác nhau?
> Thêm lựa chọn bỏ giao hàng tại C với 0 điểm. Policy luôn bỏ cuộc làm giá trị hành động sạc khi sạc tốt bằng −1. Nếu tiếp tục tối ưu, giá trị vẫn là 4.4. Khác biệt nằm hoàn toàn ở quyết định kế tiếp.

## 5. Dùng phương trình Bellman để kiểm tra tính nhất quán (S33)

Bắt đầu từ đẳng thức của $G_t$ ở mục 3. Cố định trạng thái và hành động đầu. Phần thưởng đầu nhận ngay. Khi đã biết trạng thái Markov kế tiếp, kỳ vọng của phần còn lại theo cùng policy chính là giá trị của trạng thái đó. Gọi $p(s',r\mid s,a)$ là xác suất đồng thời của trạng thái kế tiếp và reward. Với các tập hữu hạn ta có

$$
Q^\pi(s,a)=\sum_{s',r}p(s',r\mid s,a)
\left[r+\gamma V^\pi(s')\right].
$$

Khi đánh giá policy, lấy trung bình các giá trị hành động theo policy hiện tại. Khi tìm cách điều khiển tối ưu, chọn giá trị tiếp diễn lớn nhất tại trạng thái kế tiếp.

$$
V^\pi(s)=\sum_a\pi(a\mid s)\sum_{s',r}p(s',r\mid s,a)
\left[r+\gamma V^\pi(s')\right].
$$

$$
Q^*(s,a)=\sum_{s',r}p(s',r\mid s,a)
\left[r+\gamma\max_b Q^*(s',b)\right].
$$

> [!note] Supplementary — quy ước ở S33
> S33 viết phần tiếp diễn không có hệ số chiết khấu. Dạng đó áp dụng khi không chiết khấu và return xác định. Với bài toán có chiết khấu, thêm $\gamma$. Ở trạng thái kết thúc, phần tiếp diễn bằng 0. Nếu có thời hạn cố định, hãy đưa thời gian còn lại vào state hoặc dùng hàm giá trị phụ thuộc thời điểm.

> [!example]- Supplementary — tìm độ tin cậy tối thiểu
> Nếu xác suất sạc thành công là $p$ thì $V(C)=6$. Cả hai nhánh đều mất 1 điểm khi sạc. Giá trị hành động là $-1+0.9[p(6)+(1-p)0]$. Muốn vượt 3, giải $5.4p>4$ được $p>20/27\approx0.7407$. Khi $p=0.7$, giá trị chỉ là 2.78 nên kết thúc ngay.

> [!question]- Tự kiểm tra — có tối đa hóa trên kết quả sạc không?
> Không. Ta chọn hành động rồi lấy kỳ vọng trên các kết quả của nó. Chọn luôn kết quả tốt nhất sẽ ngầm cho phép robot quyết định bộ sạc có hỏng hay không.

## 6. Học model-based và model-free (S34–S39)

Model dự đoán chuyển trạng thái và phần thưởng. Agent model-based có thể mô phỏng một lộ trình trước khi chọn, như trong [[vi/Library/artificial-intelligence/monte-carlo-tree-search|Monte Carlo Tree Search]]. Agent model-free có thể ước lượng giá trị hành động trực tiếp từ các chuyến đi hoặc tối ưu thẳng policy. Biết giá trị hành động vẫn chưa cho ta biết mức pin tiếp theo.

Phép tính ở mục 5 là một bước cập nhật dựa trên model vì ta liệt kê các trạng thái sau cùng xác suất tương ứng. Nếu có nhật ký chuyến đi, ta cũng có thể lấy trung bình return thực tế sau khi sạc. Cách này ước lượng giá trị hành động mà không cần ước lượng trước xác suất hỏng. Nếu sau khi sạc vẫn còn lựa chọn khác thì cách hành động trong nhật ký cũng ảnh hưởng đến kết quả.

> [!note] Supplementary — cách xem minh họa robot tập chạy
> Với agent tập chạy như ở S38, hãy xác định số đo khớp nó quan sát được, lệnh điều khiển có thể phát và phần thưởng khuyến khích tiến về trước. Chỉ xem video chạy thành công chưa đủ để biết thuật toán dùng model động lực học, tối ưu trực tiếp policy hay ước lượng hàm giá trị.

## 7. Bài toán multi-armed bandit (S40–S46)

### 7.1 Giữ sự bất định, bỏ phần chuyển trạng thái của robot

Giả sử mỗi vòng ta chọn một trong hai dịch vụ giao hàng và chỉ biết dịch vụ đã chọn có đến đúng giờ hay không (1 hoặc 0). Mỗi arm có xác suất thành công cố định $\mu_a$ chưa biết. Lựa chọn hôm nay giúp ta hiểu thêm về dịch vụ, còn các lựa chọn và xác suất ngày mai vẫn như cũ. Đây là multi-armed bandit dừng.

Mỗi phần thưởng tuân theo phân phối Bernoulli, với xác suất thành công $\mu_a$ và thất bại $1-\mu_a$. Từ đây dùng $t=1,2,\ldots$ để đánh số lượt và $r_t$ cho phần thưởng quan sát ở lượt $t$. Giá trị arm $Q(a)$ chính là trung bình thật của nó. Thuật toán chọn arm không được xem bảng trung bình thật, dù trình mô phỏng cần bảng đó để sinh kết quả.

```mermaid
flowchart TD
  E["Counts and empirical means"] --> S["Select one arm"]
  S --> R["Observe only its reward"]
  R --> U["Update selected arm"]
  U --> E
  S -.-> D["Evaluation only"]
  M["True means in simulator"] -.-> D
  D --> G["Cumulative pseudo-regret"]
```

### 7.2 Regret đo điều gì?

Đặt $\mu_*=\max_a\mu_a$ và $\Delta_a=\mu_*-\mu_a$. Mỗi lần chọn $a$, ta bỏ lỡ $\Delta_a$ phần thưởng theo kỳ vọng. Nhóm các lần chọn cùng arm cho ta pseudo-regret tích lũy của chuỗi hành động đã xảy ra. S45 lấy thêm kỳ vọng trên các lịch sử mà thuật toán có thể gặp.

$$
\bar R_T=\sum_{t=1}^{T}(\mu_*-\mu_{a_t})
=\sum_a N_T(a)\Delta_a,\qquad
\mathcal L_T=\mathbb E[\bar R_T].
$$

> [!example]- Supplementary — gặp may khi chọn arm kém hơn
> Giả sử xác suất thật là 0.8 và 0.5. Chuỗi A, B, B, A cho 1, 1, 1, 0. Tổng quan sát là 3. Nếu cố định bốn lựa chọn này, tổng kỳ vọng bằng $0.8+0.5+0.5+0.8=2.6$. Luôn chọn A cho kỳ vọng 3.2, chênh lệch 0.6. Hai lượt B dù thành công vẫn đóng góp $2(0.3)=0.6$ vào pseudo-regret.

> [!question]- Tự kiểm tra — nếu hai dịch vụ tốt ngang nhau?
> Mọi độ chênh đều bằng 0. Phần thưởng quan sát vẫn có thể khác nhau. Một lần giao thất bại chưa đủ kết luận quyết định sai.

## 8. Học trung bình và khám phá (S47–S48)

### 8.1 Chỉ cập nhật arm vừa chọn

Giả sử một dịch vụ đã được thử $n$ lần với trung bình $\hat\mu_n$. Tổng phần thưởng trước đó là $n\hat\mu_n$. Cộng phần thưởng mới $r$ rồi chia cho số lần thử mới.

$$
\hat\mu_{n+1}=\frac{n\hat\mu_n+r}{n+1}
=\hat\mu_n+\frac{r-\hat\mu_n}{n+1}.
$$

Sai số $r-\hat\mu_n$ cho biết cần điều chỉnh theo hướng nào. Mẫu số quyết định mức điều chỉnh. Arm không được chọn không cung cấp quan sát mới. Gán cho nó một số 0 sẽ âm thầm làm sai cả trung bình lẫn mức bất định.

> [!example]- Supplementary — theo dõi bảng sau từng lựa chọn
> Mỗi ô ghi (số lần chọn, trung bình). Dấu gạch ngang chỉ arm chưa được thử.
>
> | Lượt | Chọn | Thưởng | A | B |
> | --- | --- | --- | --- | --- |
> | 1 | A | 1 | (1, 1) | — |
> | 2 | B | 0 | (1, 1) | (1, 0) |
> | 3 | A | 0 | (2, 0.5) | (1, 0) |
> | 4 | B | 1 | (2, 0.5) | (2, 0.5) |
> | 5 | A | 1 | (3, 2/3) | (2, 0.5) |

### 8.2 Greedy và ε-greedy

Greedy thuần túy có thể mắc kẹt. Nếu dịch vụ tốt thất bại ngay lần đầu, ước lượng của nó có thể đứng mãi ở 0 trong khi đối thủ kém hơn vẫn giữ trung bình dương. Không thử lại thì thuật toán không phát hiện được sai lầm ban đầu.

**Exploitation** chọn trung bình mẫu cao nhất. **Exploration** thu thập thêm bằng chứng về phương án khác. Nếu A thành công 6 trong 8 lần và B thành công 1 trong 2 lần, greedy chọn A. Với $\epsilon=0.1$, ε-greedy chọn đều giữa cả hai arm khi khám phá. Do đó xác suất chọn A là $0.9+0.1/2=0.95$, còn B là $0.05$.

> [!question]- Tự kiểm tra — ε có phải xác suất chọn arm kém hơn?
> Khi khám phá đều trên cả $K$ arm và chỉ có một arm dẫn đầu, xác suất chọn khác greedy là $\epsilon(K-1)/K$. Bản thân arm dẫn đầu theo ước lượng vẫn có thể kém hơn trong thực tế. Một số cài đặt chỉ khám phá các arm còn lại nên công thức sẽ khác.

## 9. Cận tin cậy trên (S48–S53)

### 9.1 Từ Hoeffding đến phần cộng khuyến khích khám phá

Khám phá đều vẫn có thể chọn một dịch vụ đã thất bại rất nhiều lần. **Upper confidence bound** đặt câu hỏi với bằng chứng hiện có, arm này có thể tốt đến mức nào. Ta cộng một khoản vào trung bình mẫu rồi chọn điểm cao nhất.

Với $n$ mẫu độc lập của một arm có giá trị trong $[0,1]$, bất đẳng thức Hoeffding một phía chặn xác suất đánh giá thấp trung bình thật. Đặt cận trên bằng $\delta$ rồi giải để tìm phần cộng thêm.

$$
\Pr(\mu_a>\hat\mu_a+u)\le e^{-2nu^2},
\qquad u=\sqrt{\frac{\ln(1/\delta)}{2n}}.
$$

> [!note] Supplementary — kiểm tra số mẫu ở S51
> S51 dùng $t$ ở số mũ rồi chuyển sang số lần chọn arm trong biểu thức cuối. Số mũ phải dùng số phần thưởng độc lập **của chính arm đang xét**. Với $n$ mẫu cố định, đặt $e^{-2nu^2}=\delta$ và $0<\delta<1$. Lấy log được $-2nu^2=\ln\delta$. Chia cho $-2n$ rồi lấy căn dương. Nếu dùng số lượt toàn cục làm cỡ mẫu cho mọi arm, phần cộng sẽ giống nhau cho tất cả.

### 9.2 Tính UCB1 bằng tay

Thử mỗi arm một lần. Tại lượt quyết định $t$, gọi $N_a$ là số lần đã chọn arm đó. Thay $\delta=t^{-4}$ cho ta công thức tính điểm UCB1 dưới đây. Lập luận này giả sử cỡ mẫu cố định. Khi số lần chọn phụ thuộc kết quả trước đó, chứng minh đầy đủ còn phải xét các cỡ mẫu có thể xảy ra.

$$
a_t=\arg\max_a\left(\hat\mu_a+\sqrt{\frac{2\ln t}{N_a}}\right).
$$

Quay lại mười quan sát ở mục 8.2. Lượt tiếp theo là $t=11$ và $2\ln 11\approx4.7958$.

| Arm | Số lần thử | Trung bình | Phần cộng | Điểm |
| --- | --- | --- | --- | --- |
| A | 8 | 0.75 | $\sqrt{4.7958/8}\approx0.774$ | 1.524 |
| B | 2 | 0.50 | $\sqrt{4.7958/2}\approx1.549$ | 2.049 |

Ở lượt 11, phần cộng thêm của B gấp đôi A vì số mẫu của A gấp bốn lần B. Điểm xếp hạng hành động có thể lớn hơn 1. Nếu B thành công, trung bình mới là $0.5+(1-0.5)/3=2/3$ và phần cộng do bất định giảm xuống.

> [!question]- Vì sao phải thử từng arm lúc đầu?
> Khi số lần thử bằng 0, cả trung bình mẫu lẫn phần cộng UCB1 đều có mẫu số bằng 0.

### 9.3 Bayesian UCB và Thompson sampling

S53 minh họa điểm cận trên dựa trên phân phối Gaussian. Nếu hậu nghiệm của trung bình chưa biết là Gaussian, một phân vị cao cố định có dạng trung bình hậu nghiệm cộng một hệ số nhân với độ lệch chuẩn hậu nghiệm. Đại lượng bất định ở đây là trung bình. Kể cả khi biết rất chính xác tỷ lệ giao thành công, ta vẫn khó đoán kết quả từng chuyến.

> [!example]- Supplementary — mô hình Bernoulli để đọc S54
> Bắt đầu với tiên nghiệm đều $\operatorname{Beta}(1,1)$ cho xác suất thành công từng arm. Mỗi thành công tăng tham số thứ nhất lên một, mỗi thất bại tăng tham số thứ hai lên một. A có hậu nghiệm $\operatorname{Beta}(7,3)$ với trung bình 0.7. B có $\operatorname{Beta}(2,2)$ với trung bình 0.5. Bayesian UCB so sánh các phân vị cao của hậu nghiệm. Thompson sampling lấy mẫu một tỷ lệ từ mỗi hậu nghiệm rồi chọn mẫu cao nhất. Xem thêm bài hướng dẫn bandit của Weng.

## 10. Supplementary — chạy và diễn giải thí nghiệm

### 10.1 Kiểm tra hai phép tính tay

> [!example]- Python — tính ngược return và quyết định UCB1 tiếp theo
> ```python
> from math import log, sqrt
>
> rewards = [-1, 6]
> g = 0
> for r in reversed(rewards):
>     g = r + 0.9 * g
> print(round(g, 2))
>
> trials = {"A": (6, 8), "B": (1, 2)}
> t = 1 + sum(n for wins, n in trials.values())
> scores = {a: wins / n + sqrt(2 * log(t) / n)
>           for a, (wins, n) in trials.items()}
> print({a: round(x, 3) for a, x in scores.items()})
> print(max(scores, key=scores.get))
> # 4.4
> # {'A': 1.524, 'B': 2.049}
> # B
> ```

### 10.2 Đọc ba biểu đồ ở S54

S54 dùng mười arm Bernoulli có trung bình $0,0.1,\ldots,0.9$ trong 10.000 bước. Nên đọc cả ba biểu đồ cùng nhau.

1. **Bên trái** — Regret tích lũy tăng nhanh khi liên tục chọn phương án có chi phí cơ hội cao. Đoạn thoải hơn cho thấy độ chênh trung bình thấp hơn trong khoảng đó.
2. **Ở giữa** — So ước lượng với đường chéo. Sai số lớn ở các arm hiếm khi thử vẫn có thể đi cùng quyết định tốt.
3. **Bên phải** — Xem tỷ lệ chọn từng arm. Cùng là bỏ lỡ arm tốt nhất nhưng chọn arm đứng nhì và chọn arm tệ nhất gây thiệt hại khác nhau.

Thí nghiệm độc lập dưới đây giữ nguyên trung bình và số lượt, so sánh greedy, ε-greedy và UCB1. S54 còn có Bayesian UCB và Thompson sampling. Vì không biết chuỗi ngẫu nhiên của slide, các con số bên dưới chỉ mô tả lần thực nghiệm này.

> [!example]- Python — mười arm, mười seed, không cần thư viện ngoài
> Mỗi arm có chuỗi phần thưởng riêng. Với cùng seed, lần thứ năm chọn arm đó cho cùng một mẫu ở mọi chiến lược. Mỗi phương pháp thử từng arm một lần, khi hòa ưu tiên chỉ số nhỏ nhất và dùng bộ sinh riêng để khám phá. Ba cột là pseudo-regret tích lũy trung bình, số lần chọn arm 9 trung bình và trung bình của các ước lượng cuối cho arm 9.
>
> ```python
> from math import log, sqrt
> from random import Random
>
> def run(method, seed, horizon=10000):
>     means = [i / 10 for i in range(10)]
>     streams = [Random(100 * seed + i) for i in range(10)]
>     rng = Random(100 * seed + 10)
>     n, q = [0] * 10, [0.0] * 10
>     regret = 0.0
>     for t in range(1, horizon + 1):
>         if t <= 10:
>             a = t - 1
>         elif method == "epsilon" and rng.random() < 0.1:
>             a = rng.randrange(10)
>         else:
>             score = q
>             if method == "ucb":
>                 score = [v + sqrt(2 * log(t) / k) for v, k in zip(q, n)]
>             a = max(range(10), key=score.__getitem__)
>         reward = int(streams[a].random() < means[a])
>         n[a] += 1
>         q[a] += (reward - q[a]) / n[a]
>         regret += max(means) - means[a]
>     assert sum(n) == horizon
>     assert abs(regret - sum(k * (0.9 - m) for k, m in zip(n, means))) < 1e-6
>     return regret, n[9], q[9]
>
> for method in ["greedy", "epsilon", "ucb"]:
>     rows = [run(method, s) for s in range(10)]
>     print(method, [round(sum(col) / len(col), 3) for col in zip(*rows)])
> # greedy [207.38, 7983.5, 0.835]
> # epsilon [468.14, 9015.7, 0.898]
> # ucb [358.61, 8360.4, 0.898]
> ```

**Đọc kết quả.** Trên các seed này, ε-greedy chọn arm 9 khoảng 9.016 lần, nhiều hơn UCB1 với khoảng 8.360 lần. Tuy vậy ε-greedy chịu regret cao hơn. Chọn arm 0 một lần làm mất phần thưởng kỳ vọng bằng chín lần chọn arm 8. Chia tổng regret cho tổng lượt chọn sai trên các lần chạy cho khoảng 0.476 mỗi lần với ε-greedy và 0.219 với UCB1.

Greedy có regret trung bình thấp nhất trong thử nghiệm nhỏ này. Các mẫu đầu và cách phá hòa đều ảnh hưởng kết quả. Hãy đảo thứ tự các arm rồi chạy lại. Muốn so sánh rộng hơn, cần thay đổi độ chênh giữa các arm và số lượt, báo cáo độ biến động giữa các seed và xem riêng những lần chạy mà thất bại ban đầu để lại ảnh hưởng lâu dài.

> [!question]- Tự kiểm tra — dịch vụ thực tế có hiển thị được chính xác regret này?
> Chỉ khi biết các trung bình thật. Trong mô phỏng, phần đánh giá biết chúng. Nếu đưa vào bước chọn hành động thì thuật toán đã được cung cấp chính thông tin nó cần học.

## Những nhầm lẫn thường gặp và điểm cần phân biệt

- Một hành động tối ưu vẫn có thể nhận reward âm. Cần so sánh return đầy đủ với cùng hệ số chiết khấu.
- Policy ngẫu nhiên lấy mẫu hành động. Môi trường ngẫu nhiên sinh kết quả theo hành động đã chọn. Cả hai đều có thể tạo quỹ đạo khác nhau.
- Điểm UCB cao có thể do ít dữ liệu. Muốn ước lượng tỷ lệ thành công, hãy dùng trung bình mẫu hoặc hậu nghiệm.
- Bandit vẫn có lịch sử học dù xác suất của các dịch vụ cố định. Số lần thử và các ước lượng thuộc về thuật toán học.

## Tóm tắt

| Đại lượng | Ví dụ robot hoặc dịch vụ |
| --- | --- |
| Reward | Sạc tốn 1 điểm |
| Return | Sạc rồi giao hàng được 4.4 |
| Value | Chọn đều hai cách cho kỳ vọng 3.7 |
| UCB1 | B đáng thử vì còn ít dữ liệu |
| Kỳ vọng return | Sạc có thể hỏng và policy chọn sạc 75% cho kỳ vọng 3.24 |
| Regret | Chi phí phụ thuộc độ chênh của từng arm được chọn |

## Thuật ngữ chính

| Thuật ngữ | Ý nghĩa |
| --- | --- |
| Agent / environment | Bên quyết định / hệ thống phản hồi hành động |
| Observation | Thông tin agent quan sát được |
| Policy | Quy tắc chọn hành động |
| Trajectory | Chuỗi trạng thái và lựa chọn |
| Discount | Hệ số nhân sau mỗi bước trì hoãn |
| State value | Kỳ vọng return từ một trạng thái |
| Action value | Kỳ vọng return khi cố định hành động đầu |
| Bellman backup | Kết hợp phần thưởng tức thời với giá trị tiếp diễn |
| Exploration / exploitation | Thu thập bằng chứng / khai thác ước lượng hiện tại |
| Regret gap | Phần thưởng kỳ vọng mất đi khi chọn một arm |

## Câu hỏi ôn tập

1. Vì sao ảnh từ camera có thể không thỏa tính Markov?
2. Nếu chọn sạc với xác suất 0.6 và độ tin cậy là 0.8, xác suất chọn sạc rồi thất bại là bao nhiêu?
3. Tính return của $1,-2,4$ với $\gamma=0.5$.
4. $Q^\pi$ và $V^\pi$ khác nhau ở đâu?
5. Phép lấy giá trị lớn nhất trong phương trình tối ưu trả về gì?
6. Vì sao sạc hỏng vẫn mất 1 điểm?
7. Cập nhật trung bình 0.6 sau năm lượt nếu lần tiếp theo thành công.
8. Với bốn arm và $\epsilon=0.2$, xác suất chọn arm dẫn đầu duy nhất là bao nhiêu?
9. Giữ nguyên số thứ tự lượt, nếu cỡ mẫu tăng gấp bốn thì phần cộng thay đổi ra sao?
10. Hai policy bỏ lỡ arm tốt nhất số lần như nhau có thể chịu regret khác nhau không?

> [!question]- Supplementary — đáp án gợi ý
> 1. Mức pin hay tốc độ có thể thay đổi kết quả tương lai dù hình ảnh giống nhau.
> 2. $0.6(1-0.8)=0.12$.
> 3. $1-0.5(2)+0.25(4)=1$.
> 4. Hàm đầu cố định hành động đầu. Hàm sau lấy kỳ vọng theo lựa chọn đầu của policy.
> 5. Một giá trị số. Dùng argmax để lấy tập hành động đạt giá trị đó.
> 6. Mô hình tính phí ngay khi thử sạc. Chỉ phần tiếp diễn phụ thuộc việc sạc thành công.
> 7. $(5\cdot0.6+1)/6=2/3$.
> 8. $1-0.2+0.2/4=0.85$.
> 9. Giảm một nửa vì cỡ mẫu nằm dưới căn ở mẫu số.
> 10. Có. Phải cộng độ chênh với arm tốt nhất ở từng lần chọn.

## Tài liệu tham khảo

- Nguyễn Ngọc Thảo, *Reinforcement Learning*, local lecture, pp. 4–54, acknowledgements pp. 55–56.
- Sutton & Barto, *Reinforcement Learning: An Introduction*, 2nd ed., MIT Press, 2018, chapters 2–3.
- OpenAI, [Key Concepts in RL](https://spinningup.openai.com/en/latest/spinningup/rl_intro.html).
- Lilian Weng, [The Multi-Armed Bandit Problem and Its Solutions](https://lilianweng.github.io/posts/2018-01-23-multi-armed-bandit/).
- Auer, Cesa-Bianchi & Fischer, [Finite-time Analysis of the Multiarmed Bandit Problem](https://doi.org/10.1023/A:1013689704352), Machine Learning 47, 235–256 (2002), Theorem 1.

[[vi/Library/artificial-intelligence/graph-neural-networks|Trước · GNN]] · [[vi/Library/artificial-intelligence/index|Artificial Intelligence Foundations]] · [[vi/Library/artificial-intelligence/study-review|Ôn tập]]
