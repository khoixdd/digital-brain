---
title: "Lecture 8: Reinforcement Learning"
note_id: artificial-intelligence-reinforcement-learning
lang: en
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
---

> [!info] How to read this note
> **Source** — Nguyễn Ngọc Thảo, *Reinforcement Learning*. S12 denotes page 12 of the local PDF. S4–S39 cover sequential decisions, S40–S54 develop bandits, and S55–S56 list sources.
> **Reading order** — Lecture 8 follows [[Library/artificial-intelligence/graph-neural-networks|GNN]] in the site catalogue. You can start here with basic probability.
> **Scope** — The robot, services, diagrams, code and exercises are original supplementary examples. Notes on S32, S33 and S51 distinguish corrections from conventions. The author has not reviewed this note yet.

## Why this lecture matters

A delivery robot can finish now for 3 points or spend 1 point charging and earn 6 on the next step. Which action is better? The answer depends on what happens after the action and how much future rewards count.

There are two difficulties. First, an action can change what the agent will be able to do later. Second, trying one choice usually hides the outcome of its alternatives. The robot illustrates delayed consequences. A second example with two delivery services isolates the problem of learning from partial feedback.

**Roadmap**

1. Follow one decision from observation to reward and assign probabilities to trajectories (S4–S19, S26–S27).
2. Compute return, compare policies and derive the Bellman equations (S20–S33).
3. Decide when a model helps with planning (S34–S39).
4. Measure regret, derive UCB1 and run a ten-arm simulation (S40–S54).

**Prerequisites** — Review the training signals in [[Library/artificial-intelligence/machine-learning-basics|Machine Learning Basics]], conditional probability and weighted averages. The confidence bound uses natural logarithms. You can follow the numerical example before studying its derivation.

## 1. The interaction loop (S4–S13)

In reinforcement learning (RL), an **agent** tries actions and receives feedback from an **environment**. At time $t$ the robot observes its sensors, selects $A_t$, receives $R_{t+1}$ and observes the next situation. A trajectory records this sequence. An episode ends, for instance, when a delivery finishes.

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

In supervised learning a labeled example might specify the correct turn at an intersection. Here the robot may receive a delivery score minutes later. The score evaluates what happened along its chosen route. It does not tell the robot which turn deserved credit, nor what would have happened along another route. Assigning that delayed feedback to earlier decisions is the **credit assignment** problem.

### 1.1 State and observation

A **state** contains enough information to predict the next state and reward distribution given an action. An **observation** is what sensors expose. Two identical camera frames may hide different battery levels. Add the battery reading or use observation history to estimate what is missing.

For a Markov state, conditioning on the current state and action makes older history unnecessary for predicting the next state and reward. This is a modeling assumption you can question. If a deadline changes what is possible, include time remaining. For a partially observed task an agent may keep a memory or a probability distribution over possible states.

> [!question]- Check yourself — location as the entire state
> Two robots occupy the same location. One has enough power to climb a hill and the other does not. Given “climb”, their next-state distributions differ. Location alone loses information that changes the outcome.

### 1.2 Read a transition without shifting the reward

S24 attaches $r_t$ to the transition starting at $s_t$. We use the Sutton and Barto convention $R_{t+1}$ for the reward received after $A_t$. Both conventions describe the same event. Below, the robot starts low on charge at $L$, can reach the charged state $C$ and ends at $T_{\rm end}$.

| State | Action | Reward | Next state |
| --- | --- | --- | --- |
| $L$ | Finish | $+3$ | $T_{\rm end}$ |
| $L$ | Charge | $-1$ | $C$ |
| $C$ | Deliver | $+6$ | $T_{\rm end}$ |

There is no extra reward for being in the terminal state. The last transition already supplied it.

## 2. Policies and trajectories (S14–S19, S26–S27)

### 2.1 Choosing an action

A **policy** selects actions. With access to state, a deterministic policy chooses $a=\pi(s)$, while a stochastic policy samples from $\pi(a\mid s)$. Charging or stopping is a discrete choice. Motor speed can be continuous. Randomness in the policy and uncertainty in travel time have different origins.

A **categorical policy** attaches one probability to each discrete action. At $L$, probabilities $(0.25,0.75)$ for finish and charge mean that charging is three times as likely. A **Gaussian policy** for a continuous speed can output a mean and a positive standard deviation, then sample a speed. For a bounded motor, the controller must also handle samples outside the legal range.

### 2.2 Where does a trajectory probability come from?

A trajectory $\tau=(s_0,a_0,s_1,\ldots,a_{T-1},s_T)$ records $T$ decisions and $T+1$ states. Write $\rho_0$ for the initial distribution and $P$ for the transition probabilities. For discrete states and actions, multiply each conditional probability along the path. Here rewards are determined by transitions.

$$
P_\pi(\tau)=\rho_0(s_0)\prod_{t=0}^{T-1}
\pi(a_t\mid s_t)P(s_{t+1}\mid s_t,a_t).
$$

> [!example]- Supplementary — add a faulty charger
> Start at $L$ with certainty. Choose charge with probability 0.75. Charging costs 1 either way. It succeeds with probability 0.8, otherwise the episode ends. Once charged, delivery is certain.
>
> - Finish now — $1(0.25)(1)=0.25$.
> - Charge and deliver — $1(0.75)(0.8)(1)(1)=0.60$.
> - Charge and fail — $1(0.75)(0.2)=0.15$.
>
> These alternatives exhaust the possibilities, so the probabilities sum to 1. The agent controls 0.75 through its policy. The environment supplies 0.8.

> [!question]- Check yourself — can a deterministic policy produce different trajectories?
> Yes. Always charging still permits success and failure. A random initial state can also change the path.

## 3. From reward to an objective (S20–S27)

### 3.1 Horizon and discount

Reward scores a single transition. Return accumulates rewards until the terminal time $T$, discounting each extra step by $\gamma$. Set $G_T=0$.

$$
G_t=\sum_{k=0}^{T-t-1}\gamma^k R_{t+k+1}
=R_{t+1}+\gamma G_{t+1}.
$$

With $\gamma=1$ the finite sum counts every reward equally. With $\gamma=0$ only the next reward matters. In a continuing task there may be no final step. When rewards have magnitude at most $M$ and $0\le\gamma<1$, the geometric series bounds the absolute discounted return by $M/(1-\gamma)$.

> [!example]- Supplementary — why the first reward has exponent zero
> For rewards $2,0,8$ at $\gamma=0.5$, start at the end. $G_2=8$, $G_1=0+0.5(8)=4$, $G_0=2+0.5(4)=4$. Expanding gives $2+0.5(0)+0.25(8)=4$. Starting the exponent at one discounts everything an extra time.

### 3.2 The working charger

1. Finishing immediately gives $G_0=3$.
2. After charging, the last step gives $G_1=6$. Work backward at $\gamma=0.9$ to obtain $G_0=-1+0.9(6)=4.4$.
3. Charging wins precisely when $-1+6\gamma>3$, or $\gamma>2/3$. At equality either action works.

> [!question]- What if the discount is 0.5?
> Charging yields 2 points. Take the immediate 3.

### 3.3 Expected return with the faulty charger

The objective averages returns over paths that the policy and environment jointly generate. For discrete trajectories, S27 becomes

$$
J(\pi)=\mathbb E_{\tau\sim P_\pi}[G_0]
=\sum_\tau P_\pi(\tau)G_0(\tau),\qquad
\pi^*\in\arg\max_\pi J(\pi).
$$

> [!example]- Supplementary — weight each complete path exactly once
> At $\gamma=0.9$ the three paths in §2.2 yield $3,4.4,-1$. Their contributions are $0.25(3)=0.75$, $0.60(4.4)=2.64$ and $0.15(-1)=-0.15$. The sum is **3.24**. Multiplying 2.64 by 0.75 again would count the decision to charge twice.

A reward function is a design decision. If the robot could repeatedly earn points just for plugging in, it might learn to stay at the charging station. Test the behavior that maximizes the proposed reward before assuming it matches the delivery goal.

## 4. Four value functions (S28–S32)

A single run gives one return. **Value** averages over possible futures. $Q^\pi$ fixes the first action and then follows the policy. $V^\pi$ also averages over that first choice.

$$
Q^\pi(s,a)=\mathbb E_\pi[G_t\mid S_t=s,A_t=a],
\qquad V^\pi(s)=\sum_a\pi(a\mid s)Q^\pi(s,a).
$$

| Function | First decision | Later behavior |
| --- | --- | --- |
| $V^\pi(s)$ | Sample from $\pi$ | Follow $\pi$ |
| $Q^\pi(s,a)$ | Fix $a$ | Follow $\pi$ |
| $V^*(s)$ | Choose an optimal action | Act optimally |
| $Q^*(s,a)$ | Fix $a$ | Act optimally |

With the reliable charger and equal probabilities for both actions, $V^\pi(L)=(3+4.4)/2=3.7$. With the faulty charger, condition on having already chosen charge. The action value is $0.8(4.4)+0.2(-1)=3.32$. Averaging over the policy from §2 gives $0.25(3)+0.75(3.32)=3.24$ again. No actual trajectory earned exactly 3.24.

> [!warning] Supplementary — action versus value on S32
> The last expression on S32 uses a maximum where it asks for an action. For finite actions use
>
> $$
> V^*(s)=\max_a Q^*(s,a),\qquad
> a^*(s)\in\arg\max_a Q^*(s,a).
> $$
>
> In the faulty case, the maximum is 3.32. The maximizing action is **charge**. Membership allows ties.

> [!question]- Check yourself — when can the two Q functions differ?
> Add an option to abandon delivery at C for zero. A policy that always abandons gives the reliable charging action value −1. Optimal continuation still gives 4.4. The difference lies entirely in the next decision.

## 5. Bellman equations as a consistency check (S33)

Start with the identity for $G_t$ in §3. Condition on the first state and action. The first reward is immediate. Once we know the next Markov state, the expected remainder under the same policy is its state value. Denote the joint probability of the next state and reward by $p(s',r\mid s,a)$. For finite sets we obtain

$$
Q^\pi(s,a)=\sum_{s',r}p(s',r\mid s,a)
\left[r+\gamma V^\pi(s')\right].
$$

Average these action values under the current policy for evaluation. For optimal control, select the largest continuation value at the next state.

$$
V^\pi(s)=\sum_a\pi(a\mid s)\sum_{s',r}p(s',r\mid s,a)
\left[r+\gamma V^\pi(s')\right].
$$

$$
Q^*(s,a)=\sum_{s',r}p(s',r\mid s,a)
\left[r+\gamma\max_b Q^*(s',b)\right].
$$

> [!note] Supplementary — the convention on S33
> S33 writes the continuation without a discount factor. That form applies to the undiscounted case when the return is well defined. For a discounted problem include $\gamma$. At a terminal state the continuation is zero. With a fixed deadline, include remaining time in the state or index the value function by time.

> [!example]- Supplementary — solve for the minimum reliability
> If charging succeeds with probability $p$, then $V(C)=6$. The charge action pays −1 on both branches. Its value is $-1+0.9[p(6)+(1-p)0]$. To beat 3, solve $5.4p>4$, giving $p>20/27\approx0.7407$. At $p=0.7$ its value is 2.78, so finish now.

> [!question]- Check yourself — should we maximize over the charger outcome?
> No. We choose an action and average its possible outcomes. Taking the best outcome would implicitly let the robot control whether the charger works.

## 6. Model-based and model-free learning (S34–S39)

A model predicts transitions and rewards. A model-based agent can simulate a route before choosing it, as in [[Library/artificial-intelligence/monte-carlo-tree-search|Monte Carlo Tree Search]]. A model-free agent can estimate action values directly from trips or optimize a policy directly. A value estimate alone does not predict the next battery level.

The calculation in §5 is a model-based backup because it enumerates possible next states using their probabilities. With records of past trips we could instead average realized returns after charging. This estimates an action value without first estimating the failure probability. The recorded behavior after charging matters when further choices remain.

> [!note] Supplementary — how to read a locomotion demo
> For a running agent like the example on S38, identify the joint measurements it observes, the motor commands it can issue and the reward that favors forward progress. A video of successful motion alone cannot tell you whether the learner used a dynamics model, optimized a policy directly or estimated a value function.

## 7. Multi-armed bandits (S40–S46)

### 7.1 Keep the uncertainty, remove the route

Suppose every round starts fresh. Choose one of two delivery services and observe only whether that service arrived on time (1 or 0). Each arm has a fixed unknown success probability $\mu_a$. Today's choice changes what we know but leaves tomorrow's options and probabilities intact. This is a stationary multi-armed bandit.

Each reward follows a Bernoulli distribution, with success probability $\mu_a$ and failure probability $1-\mu_a$. For this section use $t=1,2,\ldots$ for rounds and $r_t$ for the observed reward in round $t$. The arm value $Q(a)$ is simply its mean. The learner never sees the table of true means, even though the simulator needs it to generate outcomes.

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

### 7.2 What regret measures

Write $\mu_*=\max_a\mu_a$ and $\Delta_a=\mu_*-\mu_a$. Each time we choose $a$ we give up $\Delta_a$ in expected reward. Grouping the same choices together yields the cumulative pseudo-regret for a realized action sequence. S45 takes the expectation over the learner's possible histories.

$$
\bar R_T=\sum_{t=1}^{T}(\mu_*-\mu_{a_t})
=\sum_a N_T(a)\Delta_a,\qquad
\mathcal L_T=\mathbb E[\bar R_T].
$$

> [!example]- Supplementary — a lucky outcome on the weaker arm
> Suppose the true rates are 0.8 and 0.5. Actions A, B, B, A earn 1, 1, 1, 0. The observed total is 3. The expected total for those four fixed choices is $0.8+0.5+0.5+0.8=2.6$. Always choosing A gives 3.2 in expectation, so the gap is 0.6. The two successful B trials still contribute $2(0.3)=0.6$ to pseudo-regret.

> [!question]- Check yourself — what if both services are equally good?
> Every gap is zero. Observed rewards can still differ. A failed delivery alone does not establish that the decision was poor.

## 8. Learning a mean and exploring (S47–S48)

### 8.1 Update only the selected arm

Suppose one service has been tried $n$ times with mean $\hat\mu_n$. Its past reward sum is $n\hat\mu_n$. Add the next reward $r$ and divide by the new count.

$$
\hat\mu_{n+1}=\frac{n\hat\mu_n+r}{n+1}
=\hat\mu_n+\frac{r-\hat\mu_n}{n+1}.
$$

The prediction error $r-\hat\mu_n$ tells us which direction to move. The divisor controls the size of the change. An unchosen arm supplies no reward observation. Entering a zero for it would quietly change both its mean and its uncertainty.

> [!example]- Supplementary — trace the table after each choice
> Each cell contains (count, mean). The dash indicates an unobserved arm.
>
> | Round | Action | Reward | A | B |
> | --- | --- | --- | --- | --- |
> | 1 | A | 1 | (1, 1) | — |
> | 2 | B | 0 | (1, 1) | (1, 0) |
> | 3 | A | 0 | (2, 0.5) | (1, 0) |
> | 4 | B | 1 | (2, 0.5) | (2, 0.5) |
> | 5 | A | 1 | (3, 2/3) | (2, 0.5) |

### 8.2 Greedy and ε-greedy

A purely greedy learner can get stuck. If a good service fails on its first trial, its estimate can stay at zero while a weaker competitor keeps a positive average. Without another sample, the learner never discovers its initial mistake.

**Exploitation** chooses the largest sample mean. **Exploration** collects evidence about alternatives. If A has 6 successes in 8 trials and B has 1 in 2, greedy chooses A. With $\epsilon=0.1$, ε-greedy chooses uniformly among both arms during exploration. A therefore gets $0.9+0.1/2=0.95$ and B gets $0.05$.

> [!question]- Check yourself — is ε the probability of choosing an inferior arm?
> Under uniform exploration over all $K$ arms with one greedy winner, the probability of departing from the greedy choice is $\epsilon(K-1)/K$. The greedy winner itself may be inferior in truth. Some implementations explore only among the other arms, which changes the formula.

## 9. Upper Confidence Bounds (S48–S53)

### 9.1 From Hoeffding to an exploration bonus

Uniform exploration keeps trying even a service with a long record of failures. An **upper confidence bound** asks how good an arm could plausibly be given its evidence. We add a bonus to the empirical mean and choose the highest score.

For $n$ independent samples of one arm bounded in $[0,1]$, Hoeffding's one-sided inequality bounds the chance of underestimating its mean. Set the upper bound equal to $\delta$ and solve for the bonus.

$$
\Pr(\mu_a>\hat\mu_a+u)\le e^{-2nu^2},
\qquad u=\sqrt{\frac{\ln(1/\delta)}{2n}}.
$$

> [!note] Supplementary — follow the sample count on S51
> S51 uses $t$ in the exponent before using the arm count in the final expression. The exponent concerns the number of independent rewards **from this arm**. For $n$ fixed samples, set $e^{-2nu^2}=\delta$ with $0<\delta<1$. Taking logs gives $-2nu^2=\ln\delta$. Divide by $-2n$ and take the positive square root. Substituting the global round for every arm's sample count would give every arm the same bonus.

### 9.2 UCB1 by hand

Try each arm once. At decision $t$, let $N_a$ count previous pulls. Substituting $\delta=t^{-4}$ motivates the UCB1 score below. This fixed-sample argument motivates the rule. A proof over adaptive counts must also control the different possible sample sizes.

$$
a_t=\arg\max_a\left(\hat\mu_a+\sqrt{\frac{2\ln t}{N_a}}\right).
$$

Return to the ten observations in §8.2. For the next decision $t=11$ and $2\ln 11\approx4.7958$.

| Arm | Pulls | Mean | Bonus | Score |
| --- | --- | --- | --- | --- |
| A | 8 | 0.75 | $\sqrt{4.7958/8}\approx0.774$ | 1.524 |
| B | 2 | 0.50 | $\sqrt{4.7958/2}\approx1.549$ | 2.049 |

At round 11 the bonus for B is twice that for A because A has four times as many samples. Scores can exceed 1 because they rank actions. If B succeeds, its new mean is $0.5+(1-0.5)/3=2/3$ and its uncertainty bonus shrinks.

> [!question]- Why initialize every arm?
> With zero pulls, both the sample mean and the UCB1 bonus divide by zero.

### 9.3 Bayesian UCB and Thompson sampling

S53 illustrates an upper score based on a Gaussian distribution. Under a Gaussian posterior for the unknown mean, a fixed upper quantile has the form posterior mean plus a multiplier times posterior standard deviation. The uncertainty here concerns the mean. Individual deliveries can remain unpredictable even after we know their success rate accurately.

> [!example]- Supplementary — a Bernoulli alternative for reading S54
> Start with a uniform $\operatorname{Beta}(1,1)$ prior for each success rate. Every success adds one to the first parameter, every failure adds one to the second. A has posterior $\operatorname{Beta}(7,3)$ with mean 0.7. B has $\operatorname{Beta}(2,2)$ with mean 0.5. Bayesian UCB compares upper posterior quantiles. Thompson sampling draws one plausible rate per arm and chooses the best draw. Both use the whole posterior in different ways. See Weng's bandit tutorial.

## 10. Supplementary — run and interpret the experiments

### 10.1 Check the two hand calculations

> [!example]- Python — backward return and the next UCB1 decision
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

### 10.2 Read the three panels on S54

S54 uses ten Bernoulli arms with means $0,0.1,\ldots,0.9$ for 10,000 steps. Read the plots together.

1. **Left** — Cumulative regret grows quickly when costly choices persist. A flatter segment means a lower average gap over those steps.
2. **Middle** — Compare the estimates with the diagonal. Large errors on rarely tried arms can coexist with good decisions.
3. **Right** — Inspect the fraction of trials for each arm. Distinguish choosing the second-best arm from choosing the worst, even when both count as a miss.

The following independent experiment uses the same means and horizon. It compares greedy, ε-greedy and UCB1. S54 also shows Bayesian UCB and Thompson sampling. We do not know its random streams, so the numbers below belong to this experiment only.

> [!example]- Python — ten arms, ten seeds, no external packages
> Each arm has its own reward stream. Its fifth pull gives the same draw to every strategy for a fixed seed. Each method tries every arm once, ties favor the lowest index, and exploration uses a separate generator. The three columns are mean cumulative pseudo-regret, mean pulls of arm 9 and mean final estimate for arm 9.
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

**Interpret the output.** Across these seeds, ε-greedy chooses arm 9 about 9,016 times, more often than UCB1 at about 8,360. Yet ε-greedy incurs more regret. A single pull of arm 0 costs as much expected reward as nine pulls of arm 8. Dividing total regret by the number of nonoptimal pulls across runs gives about 0.476 per miss for ε-greedy and 0.219 for UCB1.

Greedy has the smallest mean regret in this small run. Its initial samples and deterministic tie rule matter. Try reversing the arm order and rerunning. To compare algorithms more broadly, vary the reward gaps and horizon, report variability across seeds and inspect individual runs where early failures persist.

> [!question]- Check yourself — can a real service display this exact regret?
> Only if the true means are available. In this simulation they are known to the evaluator. Passing them to the action selector would give it information the learner is supposed to discover.

## Common misconceptions and important distinctions

- Reward after an action can be negative even when that action is optimal. Compare complete returns under the same discount.
- A stochastic policy samples actions. A stochastic environment samples outcomes conditional on those actions. Either can produce different trajectories.
- A large UCB score can reflect limited evidence. Use the empirical mean or posterior for estimating a success rate.
- A bandit has a learning history even when the service probabilities stay fixed. The counts and estimates belong to the learner.

## Summary

| Quantity | Robot or service example |
| --- | --- |
| Reward | Charging costs 1 point |
| Return | Charging then delivering yields 4.4 |
| Value | Equal choice probabilities give 3.7 in expectation |
| UCB1 | Uncertainty makes B worth trying |
| Expected return | Faulty charger and a 75% charge policy yield 3.24 |
| Regret | Cost depends on the gap of every chosen arm |

## Key terms

| Term | Meaning |
| --- | --- |
| Agent / environment | Decision maker / system responding to actions |
| Observation | Information accessible to the agent |
| Policy | Rule for selecting actions |
| Trajectory | Sequence of states and choices |
| Discount | Weight applied per step of delay |
| State value | Expected return from a state |
| Action value | Expected return given the first action |
| Bellman backup | Combine immediate reward with continuation value |
| Exploration / exploitation | Gather evidence / use current estimates |
| Regret gap | Expected reward lost per choice of an arm |

## Review questions

1. Why might a camera image fail the Markov assumption?
2. With a 0.6 probability of charging and 0.8 reliability, what is the probability of charging and failing?
3. Compute the return of $1,-2,4$ at $\gamma=0.5$.
4. What differs between $Q^\pi$ and $V^\pi$?
5. What does the maximum in the optimality equation select?
6. Why does the faulty charger cost 1 even when it fails?
7. Update a sample mean of 0.6 after five pulls and a new success.
8. For four arms and $\epsilon=0.2$, how often is the unique greedy arm chosen?
9. At a fixed round, what happens to the confidence bonus if the sample count quadruples?
10. Can two policies miss the best arm equally often and incur different regret?

> [!question]- Supplementary — suggested answers
> 1. Battery charge or speed may change future outcomes without changing the image.
> 2. $0.6(1-0.8)=0.12$.
> 3. $1-0.5(2)+0.25(4)=1$.
> 4. The former fixes the first action. The latter averages over the policy's first choice.
> 5. A numerical value. Use argmax to recover the set of maximizing actions.
> 6. The model charges for attempting the action. Only the continuation depends on success.
> 7. $(5\cdot0.6+1)/6=2/3$.
> 8. $1-0.2+0.2/4=0.85$.
> 9. It halves because the count is under a square root in the denominator.
> 10. Yes. Sum the gaps of the chosen arms, including how far each fell short.

## References

- Nguyễn Ngọc Thảo, *Reinforcement Learning*, local lecture, pp. 4–54, acknowledgements pp. 55–56.
- Sutton & Barto, *Reinforcement Learning: An Introduction*, 2nd ed., MIT Press, 2018, chapters 2–3.
- OpenAI, [Key Concepts in RL](https://spinningup.openai.com/en/latest/spinningup/rl_intro.html).
- Lilian Weng, [The Multi-Armed Bandit Problem and Its Solutions](https://lilianweng.github.io/posts/2018-01-23-multi-armed-bandit/).
- Auer, Cesa-Bianchi & Fischer, [Finite-time Analysis of the Multiarmed Bandit Problem](https://doi.org/10.1023/A:1013689704352), Machine Learning 47, 235–256 (2002), Theorem 1.

[[Library/artificial-intelligence/graph-neural-networks|Previous · GNN]] · [[Library/artificial-intelligence/index|Artificial Intelligence Foundations]] · [[Library/artificial-intelligence/study-review|Study review]]
