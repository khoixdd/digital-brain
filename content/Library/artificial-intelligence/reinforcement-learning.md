---
title: Reinforcement Learning
note_id: artificial-intelligence-reinforcement-learning
lang: en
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
---

## When is a smaller reward worth taking?

A delivery robot can finish now for 3 points or spend 1 point charging and earn 6 on the next step. Which action is better? The answer depends on what happens after the action and how much future rewards count.

Review averages, probabilities and [[Library/artificial-intelligence/machine-learning-basics|learning signals]]. First trace the robot's return, then remove state transitions to study exploration in a bandit. The robot, numerical examples and code are original illustrations. Page numbers refer to the local lecture.

## The interaction loop (pp. 4–19)

In reinforcement learning (RL), an **agent** tries actions and receives feedback from an **environment**. At time $t$ the robot observes its sensors, selects $A_t$, receives $R_{t+1}$ and observes the next situation. A trajectory records this sequence. An episode ends, for instance, when a delivery finishes.

A **state** contains enough information to predict the next state and reward distribution given an action. An **observation** is what sensors expose. Two identical camera frames may hide different battery levels. Add the battery reading or use observation history to estimate what is missing.

A **policy** selects actions. With access to state, a deterministic policy chooses $a=\pi(s)$, while a stochastic policy samples from $\pi(a\mid s)$. Charging or stopping is a discrete choice. Motor speed can be continuous. Randomness in the policy and uncertainty in travel time have different origins.

## Reward, return and value (pp. 20–33)

Reward scores a single transition. Return accumulates rewards until the terminal time $T$, discounting each extra step by $\gamma$. Set $G_T=0$.

$$
G_t=\sum_{k=0}^{T-t-1}\gamma^k R_{t+k+1}
=R_{t+1}+\gamma G_{t+1}.
$$

1. Finishing immediately gives $G_0=3$.
2. After charging, the last step gives $G_1=6$. Work backward at $\gamma=0.9$ to obtain $G_0=-1+0.9(6)=4.4$.
3. Charging wins precisely when $-1+6\gamma>3$, or $\gamma>2/3$. At equality either action works.

A single run gives one return. **Value** averages over possible futures. $Q^\pi$ fixes the first action and then follows the policy. $V^\pi$ also averages over that first choice.

$$
Q^\pi(s,a)=\mathbb E_\pi[G_t\mid S_t=s,A_t=a],
\qquad V^\pi(s)=\sum_a\pi(a\mid s)Q^\pi(s,a).
$$

If the robot charges half the time and outcomes are deterministic, the initial value is $(3+4.4)/2=3.7$. The optimal value here is 4.4. In general $Q^*$ assumes optimal continuation and $V^*(s)=\max_a Q^*(s,a)$ for finite actions. An agent optimizes expected return, so paying for each charging event could accidentally reward repeated charging.

## Planning or learning from experience (pp. 34–39)

A model predicts transitions and rewards. A model-based agent can simulate a route before choosing it, as in [[Library/artificial-intelligence/monte-carlo-tree-search|Monte Carlo Tree Search]]. A model-free agent can estimate action values directly from trips or optimize a policy directly. A value estimate alone does not predict the next battery level.

## A bandit with two choices (pp. 40–48)

Suppose every round starts fresh. Choose one of two delivery services and observe only whether that service arrived on time (1 or 0). Each arm has a fixed unknown success probability $\mu_a$. Today's choice changes what we know but leaves tomorrow's options and probabilities intact. This is a stationary multi-armed bandit.

**Exploitation** chooses the largest sample mean. **Exploration** collects evidence about alternatives. If A has 6 successes in 8 trials and B has 1 in 2, greedy chooses A. With $\epsilon=0.1$, ε-greedy chooses uniformly among both arms during exploration. A therefore gets $0.9+0.1/2=0.95$ and B gets $0.05$.

## Why UCB1 picks B (pp. 49–54)

For $n$ independent samples of one arm bounded in $[0,1]$, Hoeffding's one-sided inequality bounds the chance of underestimating its mean. Set the upper bound equal to $\delta$ and solve for the bonus.

$$
\Pr(\mu_a>\hat\mu_a+u)\le e^{-2nu^2},
\qquad u=\sqrt{\frac{\ln(1/\delta)}{2n}}.
$$

Try each arm once. At decision $t$, let $N_a$ count previous pulls. Substituting $\delta=t^{-4}$ motivates the UCB1 score below. This fixed-sample argument motivates the rule. A proof over adaptive counts must also control the different possible sample sizes.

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

At round 11 the bonus for B is twice that for A because A has four times as many samples. Scores can exceed 1 because they rank actions. If B succeeds, its new mean is $0.5+(1-0.5)/3=2/3$ and its uncertainty bonus shrinks.

**Bayesian UCB** instead uses an upper quantile of the posterior for each arm's mean. To read the experiment on p. 54, separate estimation accuracy from cumulative pseudo-regret $\sum_t(\max_a\mu_a-\mu_{a_t})$. Sampling a weak arm often can improve its estimate while increasing regret. One run cannot establish a universal winner.

## Summary

| Quantity | Robot or service example |
| --- | --- |
| Reward | Charging costs 1 point |
| Return | Charging then delivering yields 4.4 |
| Value | Equal choice probabilities give 3.7 in expectation |
| UCB1 | Uncertainty makes B worth trying |

**Key terms** · policy · trajectory · discount · action value · exploration · regret

## Review questions

> [!question]- What if the discount is 0.5?
> Charging yields 2 points. Take the immediate 3.

> [!question]- Why initialize every arm?
> With zero pulls, both the sample mean and the UCB1 bonus divide by zero.

[[Library/artificial-intelligence/index|Artificial Intelligence Foundations]]

## References

- Nguyễn Ngọc Thảo, *Reinforcement Learning*, local lecture, pp. 4–54, acknowledgements pp. 55–56.
- Sutton & Barto, *Reinforcement Learning: An Introduction*, 2nd ed., MIT Press, 2018, chapters 2–3.
- OpenAI, [Key Concepts in RL](https://spinningup.openai.com/en/latest/spinningup/rl_intro.html).
- Lilian Weng, [The Multi-Armed Bandit Problem and Its Solutions](https://lilianweng.github.io/posts/2018-01-23-multi-armed-bandit/).
