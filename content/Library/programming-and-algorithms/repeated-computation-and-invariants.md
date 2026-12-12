---
title: "Topic 3 — Repeated Computation: Loops, Invariants, Termination, and Cost"
note_id: programming-and-algorithms-repeated-computation-and-invariants
lang: en
type: article
order: 103
sources:
  - "Programming: topic 3, updated (local source) (slides 1–43)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Stephen Prata, C++ Primer Plus, Chapter 5 (Loops and Relational Expressions); Walter Savitch, Absolute C++, 6th ed., Chapter 2 (Flow of Control)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - programming-and-algorithms
  - loops
  - invariants
  - termination
  - complexity
  - cpp
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> - **Source.** The topic slides `Programming: topic 3, updated (local source)`. **(S12)** means "slide 12". This topic revisits [[Library/programming-and-algorithms/repetition-and-loops|Lecture 3.2]] in more depth; read that lecture first.
> - **Lecture vs. extra help.** Normal text explains what the slides say. Boxes titled **Supplementary** hold the answers to the in-class questions. **Exam focus** lists what is most likely to be asked on a paper exam.
> - **Status.** Not yet checked line by line against the slides by the site owner.

## Why this topic matters

Writing a loop that runs is easy; writing one you can **trust** is not. This topic gives you three tools for checking a loop **on paper**, which is exactly what a written exam asks: a **state table** to trace it, an **invariant** to explain why it computes the right thing, and a **variant** to explain why it stops. It also counts how much work loops do.

The learning targets (S2): trace `for` and `while` loops with a state table; choose a loop boundary that matches a requirement; state a loop invariant and a termination argument; estimate the number of iterations and test edge cases. Each part has a **Core** depth (write and trace reliable loops) and an **Explore** depth (prove a loop and analyse how it fails) (S1).

The topic follows the agenda (S4):

1. repetition and tracing (S5–S9, S15–S16);
2. accumulation, input loops and boundaries (S10–S14);
3. invariants and termination (S17–S25, S28–S30);
4. digit analysis, cost and deeper puzzles (S26–S27, S31–S41);
5. review (S39, S42–S43).

**Before you start:** [[Library/programming-and-algorithms/repetition-and-loops|Lecture 3.2]] (`while`, `do … while`, `for`).

## 1. Repetition and tracing

### 1.1 A loop is a state transition

A loop has an **initial state**; each iteration **transforms** the state; a **condition** decides whether another iteration happens (S5).

```cpp
int i = 0;
while (i < 3) {
  std::cout << i << " ";
  ++i;
}
```

Use `for` when the **iteration pattern is explicit** (counting), and `while` when stopping depends on **input or a changing state**; either form can express the same computation (S6).

### 1.2 Trace before you run: the state table

A **state table** separates the condition, the body and the update; **the final, failing check is part of the trace** (S7):

| `i` before | `i < 3` | printed | `i` after |
| --- | --- | --- | --- |
| 0 | true | 0 | 1 |
| 1 | true | 1 | 2 |
| 2 | true | 2 | 3 |
| 3 | **false** | – | – |

So the program prints `0 1 2` and ends with `i == 3` (S5).

### 1.3 Counting conventions and off-by-one

For `0 ≤ i < n` the body runs **n** times (if n ≥ 0); for `1 ≤ i ≤ n` it also runs **n** times; the two forms give **different index values** (S8):

```cpp
for (int i=0; i<n; ++i) { /* 0..n-1 */ }
for (int i=1; i<=n; ++i) { /* 1..n */ }
```

**Bug court** (S9). Requirement: print the integers 1 through n, inclusive.

```cpp
for (int i = 1; i < n; ++i)
  std::cout << i << " ";
```

> [!question]- Check yourself (S8–S9)
> **n = 0, 1, 4** for the two conventions: 0 runs, 1 run, 4 runs in both; the first prints indices `0 … n−1`, the second `1 … n`.
>
> **Bug court.** The first input that shows the missing value is **n = 1**: the requirement says print `1`, but `1 < 1` is false and nothing is printed. For every n ≥ 1 the value n is missing. Fix: `i <= n`.

### 1.4 Nested loops

The **inner loop runs completely for each outer iteration**; the total work is the **sum of the inner-loop lengths** (S15). When both loops run n times, the work grows like $n^2$ (S15). If the inner length depends on `i`, as in the **triangular** loop, the total is $1 + 2 + \dots + n = \frac{n(n+1)}{2}$ (S16):

```cpp
for (int i=1; i<=n; ++i)
  for (int j=1; j<=i; ++j)
    ++count;
```

The opening puzzle (S3) is a **harmonic** loop, where the inner bound **shrinks** as `i` grows:

```cpp
long long count=0;
for (int i=1; i<=n; ++i)
  for (int j=1; j<=n/i; ++j)
    ++count;
```

> [!question]- Check yourself (S3, S15–S16)
> - **Square loop, n = 3**: 3 × 3 = **9**.
> - **Triangular loop, n = 4**: 1 + 2 + 3 + 4 = **10** = 4 × 5 / 2.
> - **Harmonic loop, n = 8**: the inner lengths are 8/1, 8/2, …, 8/8 with integer division: **8, 4, 2, 2, 1, 1, 1, 1**, total **20**.
> - **Explore: its order.** The total is about $n(1 + \frac12 + \frac13 + \dots + \frac1n)$, and that harmonic sum grows like $\ln n$, so the work grows like $n \log n$: between n and $n^2$.

## 2. Accumulation, input loops and boundaries

### 2.1 Accumulators

**Initialize an accumulator to the identity value** (0 for a sum, 1 for a product), add each iteration's contribution, and describe **what has been processed so far** (S10):

```cpp
long long sum = 0;
for (int i = 1; i <= n; ++i)
  sum += i;
```

### 2.2 Lab 1: sum and average

Read n, then n integers. Core: count and sum them, and print the average when n > 0. Explore: handle overflow and input failure. Process the values **as they arrive**, without an array (S11). Tests (S12): n = 0 (no average, a clear message); n = 1 (the average is that value); mixed positive and negative values; a missing value (an input error).

> [!example]- Supplementary — A sketch
> ```text
> read n; if it fails or n < 0 → error
> sum = 0 (long long), count = 0
> repeat n times:
>     read x; if it fails → "missing value" error, stop
>     sum += x; count += 1
> if count == 0 → "no values, no average"
> else print (double)sum / count
> ```
> Using `long long` for `sum` and converting to `double` before dividing avoid both overflow (for reasonable n) and integer division.

### 2.3 Sentinels and input failure

A **sentinel** is a special value that tells the program to **stop**; it is **not part of the data**. Input **failure** is a different reason to stop (S13):

```cpp
int x{};
while (std::cin >> x && x != -1) {
  // process x
}
```

Short-circuit evaluation makes this safe: the right side `x != -1` is evaluated **only after the read succeeded**, so a stale `x` is never used after a failed read (S14).

> [!question]- Check yourself (S10, S13)
> **Trace n = 4** of the sum loop: before i = 1, 2, 3, 4, 5 the sum is 0, 1, 3, 6, 10. Before each `i`, **`sum` is the sum of 1 … i − 1**.
>
> **What if −1 is a valid value?** Then it cannot be the sentinel: read the count first, use a value outside the data range, or stop at end of input instead.

## 3. Invariants and termination

### 3.1 Why a loop stops: the variant

A **variant** is a **nonnegative quantity that decreases** on every iteration; since it cannot decrease forever, the loop must stop. For `i` from 0 to n, the variant is $n - i$ (S17). **The update must happen on every path that continues the loop** (S17).

Two classic failures:

- **Unsigned countdown** (S18): `for (unsigned i=3; i>=0; --i)` never stops. An `unsigned` is always ≥ 0, and after 0 it **wraps** to 4294967295. It prints `3 2 1 0 4294967295 …`. The termination proof assumed `i` could become negative, which is false for unsigned.
- **`continue` that skips the update** (S19):

```cpp
int i=0;
while (i<n) {
  if (skip(i)) continue;
  ++i;
}
```

> [!question]- Check yourself (S18–S19)
> **Repair the countdown without changing the type**: `for (unsigned i = 4; i-- > 0; )` tests then decrements, printing 3 2 1 0; or put `if (i == 0) break;` at the end of the body.
>
> **Stuck input for S19**: any n > 0 where `skip(0)` is true: `continue` jumps back to the test with `i` still 0, forever.

### 3.2 Loop invariants

A **loop invariant** is a statement that is **true before every check of the condition** (S20). Proving it takes three steps (S20):

1. **initialization**: it holds before the first check;
2. **maintenance**: if it holds before an iteration, it still holds after it;
3. **termination**: when the loop stops, the invariant **together with the exit condition** gives the result.

**Sum invariant** (S21): before iteration i, `sum = 1 + … + (i − 1)`. Initially i = 1 and sum = 0 (the empty sum). Adding i makes it true for i + 1. When the loop stops, i = n + 1, so sum = 1 + … + n.

**Invariant vs. goal** (S24): the goal ("sum is correct") describes only the **exit**; an invariant describes **every intermediate state**, and is useful when it is **strong enough** to imply the goal at exit. "sum is the sum of 1 … i − 1" is such a statement.

> [!question]- Check yourself (S25)
> ```cpp
> int count=0;
> for (int i=1; i<=n; ++i) {
>   if (i%2==0) ++count;
> }
> ```
> **Invariant at the top of the loop:** `count` is the number of even numbers in 1 … i − 1 (it does **not** include the current `i` yet). At exit (i = n + 1): `count` = the number of even numbers in 1 … n, which is n / 2.

### 3.3 Repeated squaring (Explore)

```cpp
long long r=1, x=3; unsigned e=13;
while (e) {
  if (e%2) r*=x;
  e/=2;
  if (e) x*=x;
}
std::cout << r;
```

(S22) **Invariant** (S23): at every loop head, $r \cdot x^e = 3^{13}$. If e is even, $x^e = (x^2)^{e/2}$; if e is odd, one factor x moves into r. Halving a positive e gives the termination argument; at e = 0 the invariant says $r = 3^{13}$ (S23).

> [!question]- Check yourself (S22–S23): trace
> | Loop head | r | x | e | Multiplications so far |
> | --- | --- | --- | --- | --- |
> | 1 | 1 | 3 | 13 | 0 |
> | 2 | 3 | 9 | 6 | 2 (r·x, x·x) |
> | 3 | 3 | 81 | 3 | 3 (x·x) |
> | 4 | 243 | 6561 | 1 | 5 (r·x, x·x) |
> | exit | 1594323 | 6561 | 0 | **6** (r·x) |
>
> Output `1594323` = $3^{13}$ with 6 multiplications instead of 12. **e = 0** must return 1 because $x^0 = 1$ for any nonzero base: the loop body never runs and r stays 1.

### 3.4 Overflow and other proof obligations

- Even if every input fits in an `int`, the **accumulated total may not**: two values of 2 147 483 647 each are valid `int`s, but their sum 4 294 967 294 is not (S28). The proof assumes arithmetic stays defined; check a bound or use a wider type such as `long long` (S28).
- `continue` jumps to the next iteration; `break` leaves the loop. Both **change what must be proved** (S29).

```cpp
for (int i=1; i<=n; ++i) {
  if (i%2!=0) continue;
  std::cout << i << " ";
}
```

prints `2 4 6` for n = 6 (S29).

**Maximum without an array** (S30): process n values as a stream; the invariant is "before reading item i, `best` is the maximum of the items already read"; initialize `best` from the **first** item when n > 0.

## 4. Digits, cost and deeper puzzles

### 4.1 Lab 2: a digit analyser

Read a nonnegative n; count its digits and compute their sum; **n = 0 has one digit** (S26):

```cpp
int digits=0, sum=0;
do {
  sum += n%10;
  ++digits;
  n/=10;
} while (n!=0);
```

The `do … while` is the point: it runs **at least once**, so n = 0 gives 1 digit. Tests (S26): n = 0 → 1 digit, sum 0; n = 7 → 1, 7; n = 1200 → 4 digits, sum 3. **Invariant** (S27): original = processed + place × remaining, where each step removes the last digit of `remaining`, and the digit sum has accumulated exactly the digits removed so far.

### 4.2 The cost of repeated work

Two correct loops can have **very different running times**. **Count iterations before benchmarking**; asymptotic notation describes **growth**, not a fixed speed (S31). At n = 1000: n iterations is 1 000, $n^2$ is 1 000 000.

### 4.3 Boundaries in finite arithmetic (Explore)

- `for (int i=1; i<=n; ++i)` with **n = INT_MAX** never stops correctly: `i <= INT_MAX` is always true, and `++i` past INT_MAX is signed overflow, which is undefined (S32). State a practical input bound, or use another iteration form.
- **A changing bound** (S33–S34):

```cpp
int n=5;
for (int i=0; i<n; ++i) {
  --n;
}
```

runs **3** times: (i, n) goes (0, 5) → (1, 4) → (2, 3) → (3, 2), and `3 < 2` stops it. The variant n − i drops by 2 each iteration (5, 3, 1, then −1), so "runs n times" is wrong (S34).

### 4.4 Euclid's algorithm

```cpp
unsigned a=144, b=89;
while (b!=0) {
  unsigned r=a%b;
  a=b; b=r;
}
std::cout << a;
```

(S35) The pair (a, b) changes but its **common divisors stay the same**; `b` is a **decreasing nonnegative variant**, because a remainder is always smaller than the divisor.

> [!question]- Check yourself (S35)
> The remainders are 55, 34, 21, 13, 8, 5, 3, 2, 1, 0, and the output is **1**: 144 and 89 have no common divisor except 1. **Why Fibonacci inputs?** 144 and 89 are consecutive Fibonacci numbers, and each remainder is the previous Fibonacci number: the remainders shrink as **slowly** as possible, so this is Euclid's worst case.

### 4.5 Prime test

For n ≥ 2, search for a divisor d with **2 ≤ d ≤ n/d** (S37):

```cpp
for (int d=2; d<=n/d; ++d) {
  if (n%d==0) return false;
}
return true;
```

**Why it is enough** (S38): if n = a × b with both a and b greater than √n, then a × b > n; so a composite n always has a divisor **at most √n**, and the loop searches exactly that range. d increases after every unsuccessful test, so the loop terminates (S41).

> [!question]- Check yourself (S37–S38, S41)
> - **Why `d <= n/d` instead of `d*d <= n`?** For n near INT_MAX, `d*d` can overflow; `n/d` cannot.
> - **n = 2**: `2 <= 2/2 = 1` is false, so no divisor is tested → prime. **n = 4**: d = 2 divides 4 → composite. **n = 9**: d = 2 no, d = 3 divides → composite. **n = 25**: d = 2, 3, 4 no, d = 5 divides → composite.
> - **Why n = 1 needs a separate case**: the loop does nothing and would return "prime", but 1 is not prime by definition.

### 4.6 A formula instead of a loop

The sum 1 + … + n has a **closed form** (S40):

```cpp
long long sum = 1LL * n * (n + 1) / 2;
```

It replaces n iterations with three operations, but intermediates can still overflow: `n + 1` is computed in `int`, so with n = INT_MAX it overflows **before** the multiplication (S40).

## 5. Review

**Exit ticket** (S39): state an invariant for a sum loop; give a termination argument for a counting loop; explain the n = 0 digit case; find one failure caused by a changing bound.

**Synthesis** (S42): a student claims this works for all nonnegative n:

```cpp
int s=0;
for (int i=1; i<=n; ++i) s+=i;
```

> [!question]- Check yourself (S39, S42)
> - Traces: n = 0 → 0; n = 1 → 1; n = 4 → 10.
> - Invariant: before iteration i, s = 1 + … + (i − 1). Variant: n + 1 − i.
> - **A claim the code cannot guarantee for all int n**: "s = n(n+1)/2". It overflows once n(n+1)/2 exceeds INT_MAX, i.e. for n ≥ 65 536; and for n = INT_MAX the loop itself overflows `i`.
> - Exit-ticket answers: the sum invariant above; "n − i is nonnegative and decreases by 1"; n = 0 has one digit, which needs a `do … while` or a special case; the shrinking-bound loop of section 4.3.

**Next** (S43): arrays and indexed data; bring a question about what happens when an index leaves an array.

## Exam focus

> [!tip] What a paper exam is likely to ask
> - **Fill in a state table** for a loop, including the last failing check; give the output and the final values (S5, S7).
> - **Count iterations**: `i < n` vs `i <= n`; nested square ($n^2$), triangular ($n(n+1)/2$) and harmonic loops (S3, S8, S15–S16).
> - **Find the off-by-one input** (S9) and **the input that makes a loop run forever** (unsigned countdown, `continue` skipping the update, `i <= INT_MAX`) (S18–S19, S32).
> - **State an invariant** for a sum, count, maximum or digit loop, and the **three proof steps** (S20–S27, S30).
> - **Give a variant** (a decreasing nonnegative quantity) to show termination (S17, S34–S35).
> - **Trace** repeated squaring, Euclid's algorithm and the prime test (S22, S35, S37–S38).
> - **Overflow in accumulators and formulas** (S28, S40).

## Common misconceptions and important distinctions

- **"The trace ends with the last body run."** It ends with the failing condition check (S7).
- **"`for (unsigned i = n; i >= 0; --i)` counts down to 0."** It never stops (S18).
- **"An invariant is the final answer."** It holds at every loop head; the answer follows at exit (S20, S24).
- **"The loop runs n times"** is false when the bound changes inside the loop (S33–S34).
- **"If every input fits, the sum fits."** It may not (S28).
- **"`d * d <= n` is always safe."** It can overflow; `d <= n / d` cannot (S37).

## Summary

| Idea | Rule | Slides |
| --- | --- | --- |
| Loop = state transition | initial state, transformation, condition | S5–S6 |
| State table | include the final failing check | S7 |
| Counting | `0..n-1` and `1..n` both run n times | S8–S9 |
| Accumulator | start at the identity value | S10 |
| Sentinel loop | `while (cin >> x && x != -1)` | S13–S14 |
| Nested work | sum of inner lengths: $n^2$, $n(n+1)/2$, $\approx n \log n$ | S3, S15–S16 |
| Variant | nonnegative, decreasing: proves termination | S17–S19 |
| Invariant | initialization, maintenance, termination | S20–S25 |
| Repeated squaring | $r \cdot x^e$ constant; $3^{13}$ in 6 multiplications | S22–S23 |
| Digits | `do … while`; n = 0 has one digit | S26–S27 |
| Overflow | accumulators, `i <= INT_MAX`, `n + 1` | S28, S32, S40 |
| Euclid, primes | remainder decreases; divisors up to √n | S35, S37–S38, S41 |

## Key terms

| Term | Meaning in plain words |
| --- | --- |
| **state table** | a table of variable values at each condition check |
| **off-by-one** | a loop that does one iteration too many or too few |
| **accumulator** | a variable that collects a running total |
| **identity value** | the starting value that changes nothing: 0 for sums, 1 for products |
| **sentinel** | a special input meaning "stop" |
| **variant** | a nonnegative quantity that decreases each iteration, proving the loop stops |
| **loop invariant** | a statement true before every condition check |
| **closed form** | a formula that gives the result without a loop |

## Review questions

1. Write the state table of `int i = 0; while (i < 3) { cout << i; ++i; }`.
2. How many times do `for (i = 0; i < n; ++i)` and `for (i = 1; i <= n; ++i)` run? What values does `i` take?
3. How many increments do the square, triangular and harmonic loops do for n = 4?
4. Why does `for (unsigned i = 3; i >= 0; --i)` never stop?
5. State the three steps of an invariant proof, and the invariant of the sum loop.
6. Why does the digit analyser use `do … while`?
7. How many times does the shrinking-bound loop of slide 33 run?
8. Why is checking divisors up to √n enough in a prime test?

> [!question]- Short answers
> 1. (0, true, print 0, 1), (1, true, 1, 2), (2, true, 2, 3), (3, false) (S7).
> 2. Both n times; `0 … n−1` and `1 … n` (S8).
> 3. 16, 10, and 4 + 2 + 1 + 1 = 8.
> 4. An unsigned value is never negative; after 0 it wraps around (S18).
> 5. Initialization, maintenance, termination; before iteration i, sum = 1 + … + (i − 1) (S20–S21).
> 6. So that n = 0 is processed once and counted as one digit (S26).
> 7. 3 times (S33–S34).
> 8. A composite n = a × b cannot have both factors above √n (S38).

## References

- Topic slides: `Programming: topic 3, updated (local source)` (*Topic 3 · Loops, invariants, termination, and cost*, slides 1–43), Programming & Algorithmic Thinking Introduction to Computer Science (course material, not published).
- Programming & Algorithmic Thinking syllabus: `Programming & Algorithmic Thinking syllabus (local source)`, §5 teaching plan.
- Stephen Prata, *C++ Primer Plus*, chapter 5.
- Walter Savitch, *Absolute C++*, 6th ed., chapter 2.

Previous: [[Library/programming-and-algorithms/repetition-and-loops|Lecture 3.2]] · Next: [[Library/programming-and-algorithms/functions-and-strings|Lecture 4]] · Course: [[Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
