---
title: Reinforcement Learning — Học tăng cường
note_id: artificial-intelligence-reinforcement-learning
lang: vi
type: article
order: 80
sources:
  - Reinforcement Learning (local lecture, pp. 4–56)
created: 2026-12-12
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags: [artificial-intelligence, lecture, reinforcement-learning, bandits]
publish: true
subject: artificial-intelligence
source_type: lecture-derived
copyright_review: pending
visibility: default
translation_status: current
source_revision: "59f3e47072aa"
---

## Khi nào nên chọn phần thưởng nhỏ hơn?

Robot giao hàng có thể kết thúc ngay để lấy 3 điểm, hoặc mất 1 điểm sạc pin rồi nhận 6 điểm ở bước sau. Nên chọn cách nào? Câu trả lời phụ thuộc vào điều xảy ra sau mỗi hành động và mức coi trọng phần thưởng tương lai.

Bạn cần nắm trung bình, xác suất và [[vi/Library/artificial-intelligence/machine-learning-basics|tín hiệu học]]. Ta sẽ tính return của robot rồi xét bài toán bandit, nơi ta có thể tập trung vào việc khám phá mà không cần theo dõi chuyển trạng thái. Robot, các ví dụ số và code được viết riêng cho bài này. Số trang dẫn đến slide lưu cục bộ.

## Vòng tương tác (tr. 4–19)

Trong reinforcement learning (RL), **agent** thử hành động và nhận phản hồi từ **environment**. Ở thời điểm $t$, robot đọc cảm biến, chọn $A_t$, nhận $R_{t+1}$ rồi quan sát tình huống tiếp theo. Chuỗi tương tác này tạo thành một trajectory. Một episode có thể kết thúc khi giao hàng xong.

**State** chứa đủ thông tin để xác định phân phối của trạng thái kế tiếp và phần thưởng khi biết hành động. **Observation** là những gì cảm biến cho thấy. Hai khung hình giống nhau có thể ứng với hai mức pin khác nhau. Ta có thể bổ sung cảm biến pin hoặc dùng lịch sử quan sát để ước lượng thông tin còn thiếu.

**Policy** quyết định cách chọn hành động. Khi biết state, policy tất định chọn $a=\pi(s)$, còn policy ngẫu nhiên lấy mẫu từ $\pi(a\mid s)$. Sạc hay dừng là lựa chọn rời rạc. Tốc độ động cơ có thể liên tục. Cần phân biệt việc robot chủ động chọn ngẫu nhiên với sự bất định của thời gian di chuyển.

## Reward, return và value (tr. 20–33)

Reward chấm điểm một lần chuyển trạng thái. Return cộng dồn phần thưởng đến thời điểm kết thúc $T$, mỗi bước xa hơn nhân thêm hệ số chiết khấu $\gamma$. Đặt $G_T=0$.

$$
G_t=\sum_{k=0}^{T-t-1}\gamma^k R_{t+k+1}
=R_{t+1}+\gamma G_{t+1}.
$$

1. Kết thúc ngay cho $G_0=3$.
2. Nếu sạc, bước cuối cho $G_1=6$. Tính ngược với $\gamma=0.9$ được $G_0=-1+0.9(6)=4.4$.
3. Sạc có lợi hơn khi $-1+6\gamma>3$, tức $\gamma>2/3$. Tại ngưỡng này hai lựa chọn ngang nhau.

Một lần chạy cho một return. **Value** lấy kỳ vọng trên các diễn biến có thể xảy ra. $Q^\pi$ cố định hành động đầu tiên rồi làm theo policy. $V^\pi$ tính trung bình cả lựa chọn đầu tiên.

$$
Q^\pi(s,a)=\mathbb E_\pi[G_t\mid S_t=s,A_t=a],
\qquad V^\pi(s)=\sum_a\pi(a\mid s)Q^\pi(s,a).
$$

Nếu robot sạc với xác suất một nửa và kết quả mỗi lựa chọn là tất định, giá trị ban đầu bằng $(3+4.4)/2=3.7$. Giá trị tối ưu ở đây là 4.4. Tổng quát hơn, $Q^*$ giả định các bước sau đều tối ưu và $V^*(s)=\max_a Q^*(s,a)$ khi tập hành động hữu hạn. Agent tối đa hóa kỳ vọng return, nên nếu thưởng mỗi lần sạc, ta có thể vô tình khuyến khích robot sạc đi sạc lại.

## Lập kế hoạch hay học từ trải nghiệm (tr. 34–39)

Model dự đoán chuyển trạng thái và phần thưởng. Agent model-based có thể mô phỏng một lộ trình trước khi chọn, như trong [[vi/Library/artificial-intelligence/monte-carlo-tree-search|Monte Carlo Tree Search]]. Agent model-free có thể ước lượng giá trị hành động trực tiếp từ các chuyến đi hoặc tối ưu thẳng policy. Biết giá trị hành động vẫn chưa cho ta biết mức pin tiếp theo.

## Bandit với hai lựa chọn (tr. 40–48)

Giả sử mỗi vòng ta chọn một trong hai dịch vụ giao hàng và chỉ biết dịch vụ đã chọn có đến đúng giờ hay không (1 hoặc 0). Mỗi arm có xác suất thành công cố định $\mu_a$ chưa biết. Lựa chọn hôm nay giúp ta hiểu thêm về dịch vụ, còn các lựa chọn và xác suất ngày mai vẫn như cũ. Đây là multi-armed bandit dừng.

**Exploitation** chọn trung bình mẫu cao nhất. **Exploration** thu thập thêm bằng chứng về phương án khác. Nếu A thành công 6 trong 8 lần và B thành công 1 trong 2 lần, greedy chọn A. Với $\epsilon=0.1$, ε-greedy chọn đều giữa cả hai arm khi khám phá. Do đó xác suất chọn A là $0.9+0.1/2=0.95$, còn B là $0.05$.

## Vì sao UCB1 chọn B (tr. 49–54)

Với $n$ mẫu độc lập của một arm có giá trị trong $[0,1]$, bất đẳng thức Hoeffding một phía chặn xác suất đánh giá thấp trung bình thật. Đặt cận trên bằng $\delta$ rồi giải để tìm phần cộng thêm.

$$
\Pr(\mu_a>\hat\mu_a+u)\le e^{-2nu^2},
\qquad u=\sqrt{\frac{\ln(1/\delta)}{2n}}.
$$

Thử mỗi arm một lần. Tại lượt quyết định $t$, gọi $N_a$ là số lần đã chọn arm đó. Thay $\delta=t^{-4}$ cho ta công thức tính điểm UCB1 dưới đây. Lập luận này giả sử cỡ mẫu cố định. Khi số lần chọn phụ thuộc kết quả trước đó, chứng minh đầy đủ còn phải xét các cỡ mẫu có thể xảy ra.

$$
a_t=\arg\max_a\left(\hat\mu_a+\sqrt{\frac{2\ln t}{N_a}}\right).
$$

```python
from math import log, sqrt

rewards = [-1, 6]
g = 0
for r in reversed(rewards):
    g = r + 0.9 * g
print(round(g, 2))

trials = {"A": (6, 8), "B": (1, 2)}
t = 1 + sum(n for wins, n in trials.values())
scores = {a: wins / n + sqrt(2 * log(t) / n)
          for a, (wins, n) in trials.items()}
print({a: round(x, 3) for a, x in scores.items()})
print(max(scores, key=scores.get))
# 4.4
# {'A': 1.524, 'B': 2.049}
# B
```

Ở lượt 11, phần cộng thêm của B gấp đôi A vì số mẫu của A gấp bốn lần B. Điểm xếp hạng hành động có thể lớn hơn 1. Nếu B thành công, trung bình mới là $0.5+(1-0.5)/3=2/3$ và phần cộng do bất định giảm xuống.

**Bayesian UCB** dùng phân vị cao của phân phối hậu nghiệm cho trung bình từng arm. Khi đọc thí nghiệm ở trang 54, hãy phân biệt độ chính xác của ước lượng với pseudo-regret tích lũy $\sum_t(\max_a\mu_a-\mu_{a_t})$. Thử một arm kém nhiều lần có thể giúp ước lượng chính xác hơn nhưng cũng làm tăng regret. Một lần chạy chưa đủ để kết luận thuật toán nào luôn tốt nhất.

## Tóm tắt

| Đại lượng | Ví dụ robot hoặc dịch vụ |
| --- | --- |
| Reward | Sạc tốn 1 điểm |
| Return | Sạc rồi giao hàng được 4.4 |
| Value | Chọn đều hai cách cho kỳ vọng 3.7 |
| UCB1 | B đáng thử vì còn ít dữ liệu |

**Thuật ngữ** · policy · trajectory · discount · action value · exploration · regret

## Câu hỏi ôn tập

> [!question]- Nếu hệ số chiết khấu là 0.5 thì sao?
> Sạc chỉ cho return bằng 2. Nên nhận ngay 3 điểm.

> [!question]- Vì sao phải thử từng arm lúc đầu?
> Khi số lần thử bằng 0, cả trung bình mẫu lẫn phần cộng UCB1 đều có mẫu số bằng 0.

[[vi/Library/artificial-intelligence/index|Artificial Intelligence Foundations]]

## Tài liệu tham khảo

- Nguyễn Ngọc Thảo, *Reinforcement Learning*, local lecture, pp. 4–54, acknowledgements pp. 55–56.
- Sutton & Barto, *Reinforcement Learning: An Introduction*, 2nd ed., MIT Press, 2018, chapters 2–3.
- OpenAI, [Key Concepts in RL](https://spinningup.openai.com/en/latest/spinningup/rl_intro.html).
- Lilian Weng, [The Multi-Armed Bandit Problem and Its Solutions](https://lilianweng.github.io/posts/2018-01-23-multi-armed-bandit/).
