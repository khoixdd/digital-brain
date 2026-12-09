---
title: "Topic 3 — Repeated Computation: Loops, Invariants, Termination, and Cost"
note_id: cs160-topic-3
lang: en
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "T3"
order: 103
sources:
  - "CS160_Topic3_Updated.pdf (slides 1–43)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Stephen Prata, C++ Primer Plus, Chapter 5 (Loops and Relational Expressions); Walter Savitch, Absolute C++, 6th ed., Chapter 2 (Flow of Control)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs160, loops, invariants, termination, complexity, cpp, lecture]
publish: true
---

> [!info] How to read this note
> **Source.** Lecture slides `CS160_Topic3_Updated.pdf` (*C++ / Topic 3 — Repeated computation*, slides 1–43). A reference such as **(S12)** points to slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture content with slide references. Blocks titled **Supplementary** (and Section 6) add explanations, worked solutions, edge-case analyses, and runnable C++/Python verification code that are not on the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Prerequisite.** [[Courses/CS160/Topic-2-Decisions-and-Boolean-Logic|Topic 2]]: Boolean expressions, short-circuit evaluation (`&&`, `||`), and conditional branching.

## Overview

In the CS160 syllabus teaching plan (§5), Topic 3 covers *repetition* alongside selective execution; matching `CS160_Topic3_Updated.pdf` to the repetition half of Topic 3 in the updated modern C++ slide series is inferred from its title (S1). While [[Courses/CS160/Topic-2-Decisions-and-Boolean-Logic|Topic 2]] focused on single decisions, this lecture moves from **writing and tracing reliable loops** (Core) to **proving loop correctness and analyzing failure modes** (Explore) (S1). Following the agenda on Slide 4, the lecture covers five connected themes (S4):

1. Repetition and state-table tracing, including choosing exact loop boundaries (S3–S9);
2. Accumulation, streaming input with sentinels, and nested/triangular loops (S10–S16);
3. Termination arguments (variants) and three-step loop-invariant proofs (S17–S25);
4. Digit analysis, integer overflow inside loops, `continue`/`break`, and iteration cost (S26–S32);
5. Deeper puzzles (mutating bounds, Euclid's algorithm), primality testing, closed-form formulas, and synthesis (S33–S43).

**Learning objectives.** After this lecture you should be able to (S2):

- trace `for` and `while` loops using a state table that separates condition checks, body actions, and updates;
- choose a loop boundary (`0 <= i < n` vs. `1 <= i <= n`) that matches a requirement without off-by-one or overflow bugs;
- state a loop invariant and a nonnegative decreasing variant to argue partial correctness and termination;
- estimate iteration counts (linear, quadratic, logarithmic, and harmonic) and test edge cases such as $n = 0$, $n = 1$, input failure, and `INT_MAX`.

## 1. Repetition, Tracing, and Loop Boundaries

### 1.1 Opening challenge: nested loop with harmonic work

(S3–S4)

The lecture opens with a prediction puzzle involving a nested loop whose inner upper bound `n / i` shrinks as the outer index `i` grows (S3):

```cpp
long long count=0;
for (int i=1; i<=n; ++i)
  for (int j=1; j<=n/i; ++j)
    ++count;
```

Slide 3 asks two questions (S3):

- **Core:** For $n = 8$, predict the exact number of increments by listing the eight inner loop lengths.
- **Explore:** Does the total work grow like $n$, $n \log n$, or $n^2$? Prove the order.

> [!example]- Supplementary — worked solution for Slide 3 ($n = 8$ and asymptotic bound)
> **Exact count for $n = 8$:** For each outer value $i \in \{1, 2, \dots, 8\}$, integer division `8 / i` gives $\lfloor 8 / i \rfloor$ inner iterations:
>
> | $i$ | `8 / i` | Inner iterations (`j = 1..8/i`) | Running `count` |
> | --- | --- | --- | --- |
> | $1$ | $8$ | $8$ | $8$ |
> | $2$ | $4$ | $4$ | $12$ |
> | $3$ | $2$ | $2$ | $14$ |
> | $4$ | $2$ | $2$ | $16$ |
> | $5$ | $1$ | $1$ | $17$ |
> | $6$ | $1$ | $1$ | $18$ |
> | $7$ | $1$ | $1$ | $19$ |
> | $8$ | $1$ | $1$ | $20$ |
>
> So for $n = 8$, `count` equals **$20$**.
>
> **Order of growth ($\Theta(n \log n)$):** For any $n \ge 1$, the exact increment count is
>
> $$
> T(n) = \sum_{i=1}^{n} \left\lfloor \frac{n}{i} \right\rfloor
> $$
>
> Because $\frac{n}{i} - 1 < \left\lfloor \frac{n}{i} \right\rfloor \le \frac{n}{i}$, we can sandwich $T(n)$ using the $n$-th harmonic number $H_n = \sum_{i=1}^{n} \frac{1}{i}$:
>
> $$
> n H_n - n < T(n) \le n H_n
> $$
>
> Since $\ln(n + 1) \le H_n \le 1 + \ln n$, the total grows as **$\Theta(n \log n)$** — strictly faster than linear ($n$) and much slower than quadratic ($n^2$). Section 6 verifies these counts in Python.

### 1.2 Loops as state transitions: `for`, `while`, and state tables

(S5–S7)

A loop acts as a **state transition** (S5):

- The loop starts with an **initial state**.
- Each iteration transforms that state.
- A condition determines whether another iteration occurs.

Example (S5):

```cpp
int i = 0;
while (i < 3) {
  std::cout << i << " ";
  ++i;
}
```

In class, students predict the output (`0 1 2 `) and the final value of `i` (`3`) (S5).

Both `for` and `while` can express the exact same computation, though each fits a different situation (S6):

- Use **`for`** when the iteration pattern (initialization, stopping test, and step) is explicit (S6).
- Use **`while`** when stopping depends on evolving input or state (S6).

```cpp
for (int i = 0; i < n; ++i) { /* work */ }
int i = 0;
while (i < n) { /* work; ++i; */ }
```

To verify behavior before running code, build a **state table** that separates the condition, body, and update — and explicitly include the **final failed condition** as the last row of the trace (S7):

| `i` before | `i < 3` | printed | `i` after |
| --- | --- | --- | --- |
| `0` | `true` | `0` | `1` |
| `1` | `true` | `1` | `2` |
| `2` | `true` | `2` | `3` |
| `3` | `false` | `-` | `-` |

*State table from Slide 7 (S7).*

> [!note] Supplementary — `for` vs. `while` subtleties in C++
> Although Slide 6 notes that either form can express the same computation, two C++ differences matter when converting between them:
> 1. **Variable scope:** In `for (int i = 0; i < n; ++i)`, `i` is scoped only to the `for` statement; in the `while` translation, `i` remains in scope after the loop finishes (which is required if you inspect final `i`, as on Slide 5).
> 2. **Behavior of `continue`:** Inside `for`, `continue` jumps to the update expression (`++i`) before re-checking `i < n`; inside `while`, `continue` jumps directly to the condition check, skipping any update at the bottom of the body (see Slide 19).

### 1.3 Counting conventions and off-by-one errors

(S8–S9)

Two standard counting conventions both run the loop body $n$ times when $n \ge 0$, but they generate different index values (S8):

```cpp
for (int i=0; i<n; ++i) { /* 0..n-1 */ }
for (int i=1; i<=n; ++i) { /* 1..n */ }
```

- For $0 \le i < n$, the visited indices are $0, 1, \dots, n - 1$ (S8).
- For $1 \le i \le n$, the visited indices are $1, 2, \dots, n$ (S8).

In **Off-by-one Bug Court** (S9), the requirement is to print integers $1$ through $n$, inclusive, yet the code uses a strict `<` boundary:

```cpp
for (int i = 1; i < n; ++i)
  std::cout << i << " ";
```

> [!example]- Supplementary — tracing Slide 8 ($n = 0, 1, 4$) and fixing Slide 9
> - **Slide 8 trace:**
>   - **$n = 0$:** `0 < 0` is `false` ($0$ runs); `1 <= 0` is `false` ($0$ runs). Both handle the empty range cleanly.
>   - **$n = 1$:** `0 <= i < 1` visits `{0}` ($1$ run); `1 <= i <= 1` visits `{1}` ($1$ run).
>   - **$n = 4$:** `0 <= i < 4` visits `{0, 1, 2, 3}` ($4$ runs); `1 <= i <= 4` visits `{1, 2, 3, 4}` ($4$ runs).
> - **Slide 9 bug:** The *smallest* positive input that exposes the bug is **$n = 1$** — the requirement expects `1`, but `1 < 1` is immediately `false` and nothing is printed (for every $n \ge 1$, the value `n` itself is omitted). Replacing `i < n` with `i <= n` aligns the upper bound with the inclusive specification.

## 2. Accumulation, Sentinel Input, and Nested Loops

### 2.1 Accumulation and Lab 1 (sum and average)

(S10–S12)

An **accumulation** loop follows three rules (S10):

1. Initialize the accumulator to the **identity value** (`0` for addition, `1` for multiplication) (S10).
2. Add each iteration's contribution to the accumulator (S10).
3. State an invariant describing what has already been processed (S10).

```cpp
long long sum = 0;
for (int i = 1; i <= n; ++i)
  sum += i;
```

**Lab 1: sum and average** asks you to read $n$ followed by $n$ integer values as a stream (without storing them in an array) (S11):

- **Core:** Count and sum the $n$ values, then print the average when $n > 0$ (S11).
- **Explore:** Handle potential sum overflow and streaming input failure (S11).

Required test cases (S12):

- $n = 0$: no average, print a clear message (avoids division by zero) (S12).
- $n = 1$: average equals the single value (S12).
- Mixed positive and negative values (S12).
- Missing a value: input error detected cleanly (S12).

> [!example]- Supplementary — tracing Slide 10 ($n = 4$) and a streaming C++ solution for Lab 1
> **Slide 10 trace ($n = 4$):** Before checking `i <= 4` for a given `i`, `sum` equals $1 + \dots + (i - 1)$:
> - Start (`i = 1`): `sum = 0` (empty sum).
> - After `i = 1`: `sum = 1`, `i` becomes `2`.
> - After `i = 2`: `sum = 3`, `i` becomes `3`.
> - After `i = 3`: `sum = 6`, `i` becomes `4`.
> - After `i = 4`: `sum = 10`, `i` becomes `5` (`5 <= 4` is `false`, exit with `sum = 10`).
>
> **Lab 1 considerations:**
> - Use `long long sum = 0;` so summing many large `int` values does not overflow.
> - Use `static_cast<double>(sum) / n` so integer division does not truncate the average (e.g., `10 / 4` would yield `2` instead of `2.5`).
> - Check `if (!(std::cin >> n) || n < 0)` for invalid header count, and `if (!(std::cin >> x))` inside the loop to catch missing values early. (See Section 6 for the verified C++ function.)

### 2.2 Sentinel-controlled input and short-circuiting

(S13–S14)

A **sentinel** is a special input value that tells the program to stop reading; it is **not** part of the data, and **input failure** (such as EOF or a non-numeric token) is a separate stopping reason (S13):

```cpp
int x{};
while (std::cin >> x && x != -1) {
  // process x
}
```

Why is combining extraction and comparison with `&&` safe? Because C++ uses **short-circuit evaluation** inside the loop condition (S14):

```cpp
while ((std::cin >> x) && x != -1) {
  ++count;
}
```

- The left side `(std::cin >> x)` runs first and returns the stream, which converts to `false` if extraction fails (S14).
- Only when extraction succeeds does the right side `x != -1` execute, preventing the loop from inspecting a stale or default-initialized `x` after input failure (S14).

> [!note] Supplementary — what if `-1` is a valid data value?
> Slide 13 asks: *What if `-1` is a valid data value?* An in-band sentinel only works if that value can never appear in valid data. If `-1` is legitimate data (for example, temperatures or elevation changes), you have three alternatives:
> 1. **Read until EOF / input failure** (`while (std::cin >> x)`), letting the user or file end mark termination.
> 2. **Prefix with a count $n$** (as in Lab 1 on Slide 11).
> 3. **Use an out-of-band sentinel** (for example, reading tokens as `std::string` and stopping on `"DONE"` before parsing numbers).

### 2.3 Nested and triangular loops

(S15–S16)

In **nested loops**, the entire inner loop finishes once for every iteration of the outer loop, so total work equals the **sum of inner-loop lengths** (S15). When both loops run $n$ times, work grows on the order of $n^2$ (S15):

```cpp
for (int i=0; i<n; ++i)
  for (int j=0; j<n; ++j)
    ++count;
```

For $n = 3$, this rectangular nested loop performs $3 \times 3 = 9$ increments (S15).

In a **triangular loop**, the inner bound depends on the outer index `i` (S16):

```cpp
for (int i=1; i<=n; ++i)
  for (int j=1; j<=i; ++j)
    ++count;
```

The total iterations equal $1 + 2 + \dots + n = \frac{n(n+1)}{2}$ (S16). For $n = 4$, tracing each outer row gives $1 + 2 + 3 + 4 = 10$ increments, matching $\frac{4 \cdot 5}{2} = 10$ (S16).

## 3. Termination Arguments and Loop Invariants

### 3.1 Variants and why loops terminate (or fail to)

(S17–S19)

To prove that a loop finishes, define a **loop variant**: a nonnegative integer quantity that **strictly decreases** on every iteration (S17).

- For `i` increasing by $1$ from $0$ to $n$, the variant $n - i$ starts nonnegative (when $n \ge 0$) and decreases by $1$ per iteration until reaching $0$ (S17).
- Crucially, **the update must occur on every continuing path** (S17).

Slide 18 shows a classic termination failure caused by **unsigned underflow (wrap-around)** (S18):

```cpp
for (unsigned i=3; i>=0; --i)
  std::cout << i << " ";
```

Because `i` has type `unsigned`, subtracting `1` from `0u` wraps around to `UINT_MAX` instead of becoming negative, and `i >= 0` is always `true` for every `unsigned` value (S18).

> [!example]- Supplementary — tracing and repairing Slide 18 without changing `unsigned`
> - **First five outputs (on 32-bit `unsigned`):** `3 2 1 0 4294967295`.
> - **Which termination assumption fails?** Both *nonnegativity with downward progress* and the *exit condition* fail: at `i = 0`, `--i` increases `i` modulo $2^{32}$ to $2^{32} - 1$ instead of decreasing it toward a failing bound, and `i >= 0` can never evaluate to `false`.
> - **Repairs keeping `unsigned`:**
>   1. Post-decrement in the condition (prints `3 2 1 0`):
>      ```cpp
>      for (unsigned i = 4; i-- > 0; )
>        std::cout << i << " ";
>      ```
>   2. Loop `i` from `3` down to `1` and print `i - 1` (or handle `0` after the loop):
>      ```cpp
>      for (unsigned i = 3; i > 0; --i)
>        std::cout << (i - 1) << " ";
>      ```
>   3. Explicit `if (i == 0) break;` after printing `i`.

Slide 19 illustrates two further reasons termination can fail or become unclear (S19):

```cpp
int i=0;
while (i<n) {
  if (skip(i)) continue;
  ++i;
}
```

- Input-dependent loops require an explicit progress argument (S19).
- An **early `continue`** in a `while` loop jumps straight back to the condition check, **skipping `++i`** (S19). For any $n > 0$ where `skip(0)` returns `true` (or `skip(k)` returns `true` for some $0 \le k < n$), the loop repeats forever with `i` stuck at `k` because the variant $n - i$ stops decreasing.
- (Note also that some system loops intentionally wait for external events rather than terminating immediately (S19).)

### 3.2 Loop invariants: three-part proofs and the sum invariant

(S20–S21)

A **loop invariant** is an assertion ("an honest statement") that holds **before every condition check** (S20). Proving correctness via an invariant requires three steps (S20):

1. **Initialization:** The invariant holds before the first condition check (S20).
2. **Maintenance:** If the invariant holds before an iteration and the loop condition is `true`, executing the body + update preserves the invariant before the next check (S20).
3. **Termination:** When the loop exits, combining the invariant with the negated loop condition (`!(cond)`) yields the desired postcondition (S20).

**Sum invariant example (S21):**

```cpp
long long sum=0;
for (int i=1; i<=n; ++i)
  sum += i;
```

- **Invariant** (before checking `i <= n`): $\text{sum} = 1 + 2 + \dots + (i - 1)$ (S21).
- **Initialization:** Initially $i = 1$ and $\text{sum} = 0$, which equals the empty sum $1 + \dots + 0 = 0$ (S21).
- **Maintenance:** Assuming $\text{sum} = 1 + \dots + (i - 1)$, adding $i$ yields $\text{sum}' = 1 + \dots + i$, and incrementing $i$ to $i' = i + 1$ restores $\text{sum}' = 1 + \dots + (i' - 1)$ (S21).
- **Termination (for $n \ge 0$):** Since $i$ starts at $1 \le n + 1$ and increases by $1$ each step, the loop exits with $i = n + 1$ (satisfying `!(i <= n)`). Substituting $i = n + 1$ into the invariant gives $\text{sum} = 1 + 2 + \dots + n$ (S21).

### 3.3 Binary exponentiation and strengthening an invariant

(S22–S25)

Slides 22–23 compute $3^{13}$ by repeatedly halving the exponent (binary exponentiation) (S22–S23):

```cpp
long long r=1, x=3; unsigned e=13;
while (e) {
  if (e%2) r*=x;
  e/=2;
  if (e) x*=x;
}
std::cout << r;
```

Why does this work? At every loop head, the invariant is (S23):

$$
r \times x^e = 3^{13}
$$

- **Initialization:** $r = 1$, $x = 3$, $e = 13 \implies 1 \times 3^{13} = 3^{13}$.
- **Maintenance:**
  - If $e = 2k$ (even): $r$ stays unchanged and $x^{2k} = (x^2)^k$, so setting $e \leftarrow k$ and $x \leftarrow x^2$ preserves $r \times x^e$ (S23).
  - If $e = 2k + 1$ (odd): $r \times x^{2k+1} = (r \cdot x) \times (x^2)^k$, so moving one factor $x$ into $r$ (`r *= x`), halving $e$ to $k$, and squaring $x$ (when $k > 0$) preserves $r \times x^e$ (S23).
- **Termination:** Because `e` is `unsigned` and strictly positive whenever the body runs, integer division `e /= 2` strictly decreases `e` toward $0$ (S23).
- **Conclusion:** At exit, $e = 0$, so the invariant becomes $r \times x^0 = r = 3^{13}$ (S23). For any nonzero base when $e = 0$ initially, the loop runs $0$ times and returns $r = 1$, matching $x^0 = 1$ (S23).

> [!example]- Supplementary — state trace of Slide 22 ($3^{13}$ in 6 multiplications)
> | Step | `e` (before) | `e % 2` | `r` after `if (e%2)` | `e` after `/=2` | `x` after `if (e) x*=x` | Multiplications in step | Check $r \cdot x^e$ at next head |
> | --- | --- | --- | --- | --- | --- | --- | --- |
> | Init | `13` | — | `1` | — | `3` | — | $1 \cdot 3^{13} = 1594323$ |
> | 1 | `13` | `1` | `3` (`1*3`) | `6` | `9` (`3*3`) | $2$ | $3 \cdot 9^6 = 1594323$ |
> | 2 | `6` | `0` | `3` | `3` | `81` (`9*9`) | $1$ | $3 \cdot 81^3 = 1594323$ |
> | 3 | `3` | `1` | `243` (`3*81`) | `1` | `6561` (`81*81`) | $2$ | $243 \cdot 6561^1 = 1594323$ |
> | 4 | `1` | `1` | `1594323` (`243*6561`) | `0` | `6561` (skipped) | $1$ | $1594323 \cdot 6561^0 = 1594323$ |
>
> Total multiplications: $2 + 1 + 2 + 1 = \mathbf{6}$ (vs. $13$ or $12$ naive multiplications). Notice how `if (e) x *= x;` saves an unnecessary squaring (and potential overflow) on the last iteration when `e` hits `0`.

**Invariant vs. desired answer (S24):** The final goal describes only the exit state, whereas an invariant describes every intermediate state and must be **strong enough** to imply the goal once the exit condition holds (S24). Comparing `"sum is correct"` against `"sum is the sum of 1..i-1"` shows why: `"sum is correct"` does not relate `sum` to `i`, so you cannot prove it holds from one iteration to the next.

**Checkpoint (S25):** In the loop below, what does `count` mean at the top of the loop (before `i <= n` is checked)?

```cpp
int count=0;
for (int i=1; i<=n; ++i) {
  if (i%2==0) ++count;
}
```

At the loop head, `count` does **not** include the current `i` yet — it equals the number of even integers already checked in $\{1, 2, \dots, i - 1\}$, namely $\lfloor (i - 1)/2 \rfloor$ (S25).

## 4. Digit Analysis, Overflow, Control Flow, and Work Cost

### 4.1 Lab 2: digit analyzer and the digit loop invariant

(S26–S27)

**Lab 2: digit analyzer** takes a nonnegative integer $n$ and computes its digit count and digit sum (S26):

```cpp
int digits=0, sum=0;
do {
  sum += n%10;
  ++digits;
  n/=10;
} while (n!=0);
```

- Using `do...while` handles the special case **$n = 0$**, which has **$1$ digit** (`digits = 1`, `sum = 0`), whereas a `while (n != 0)` loop would skip the body and wrongly report `0` digits (S26).
- Slide 26 asks you to test $n = 0, 7, 1200$, and a large value (S26).

To prove correctness, Slide 27 defines the **digit loop invariant** in terms of the original input, a `processed` prefix/value removed so far, a decimal `place` factor, and `remaining` (the current `n`) (S27):

$$
\text{original} = \text{processed} + \text{place} \times \text{remaining}
$$

Each iteration peels off the last decimal digit of `remaining` (`remaining % 10`) and adds it to `sum` (S27).

> [!example]- Supplementary — formulating `processed` and `place` with powers of 10 (S26–S27)
> Let $n_0$ be the original nonnegative integer, and track the power of ten $\text{place} = 10^{\text{digits}}$ and $\text{processed} = \sum_{k=0}^{\text{digits}-1} d_k \cdot 10^k$ (where $d_k$ is the $k$-th extracted digit from right to left).
> - **Before iteration 1** (or right after initialization): $\text{digits} = 0$, $\text{place} = 1$, $\text{processed} = 0$, $\text{remaining} = n_0$, so $0 + 1 \cdot n_0 = n_0$.
> - **One step:** Let $d = \text{remaining} \bmod 10$ and $\text{remaining}' = \lfloor \text{remaining} / 10 \rfloor$, so $\text{remaining} = 10 \cdot \text{remaining}' + d$. Setting $\text{processed}' = \text{processed} + d \cdot \text{place}$ and $\text{place}' = 10 \cdot \text{place}$ yields:
>   $$
>   \text{processed}' + \text{place}' \cdot \text{remaining}' = \text{processed} + d \cdot \text{place} + 10 \cdot \text{place} \cdot \text{remaining}' = \text{processed} + \text{place} \cdot \text{remaining} = n_0
>   $$
> - **Exit (`remaining == 0`):** $n_0 = \text{processed}$, and `sum` equals the sum of all digits of $n_0$.
> - **Test results** (verified in Section 6; use `unsigned long long` for large inputs beyond 32-bit `int`):
>   - $n = 0 \implies \text{digits} = 1,\ \text{sum} = 0$
>   - $n = 7 \implies \text{digits} = 1,\ \text{sum} = 7$
>   - $n = 1200 \implies \text{digits} = 4,\ \text{sum} = 3$
>   - $n = 9876543210 \implies \text{digits} = 10,\ \text{sum} = 45$

### 4.2 Integer overflow, skip/exit control flow, and streaming maximum

(S28–S30)

**Integer overflow within a loop (S28):** Even if every individual input fits in `int`, an accumulated sum or product can overflow (S28). A loop's correctness proof relies on arithmetic staying defined (no signed overflow), so you must either **check a bound** before updating or **use a sufficiently wide type** (such as `long long`) for the stated domain (S28). For example, summing two valid 32-bit `int` values `2000000000` and `2000000000` produces $4{,}000{,}000{,}000 > \text{INT\_MAX} = 2{,}147{,}483{,}647$, overflowing `int sum`.

**Skipping and exiting (`continue` and `break`) (S29):**

```cpp
for (int i=1; i<=n; ++i) {
  if (i%2!=0) continue;
  std::cout << i << " ";
}
```

- `continue` skips the rest of the current iteration and jumps to the next iteration — in a `for` loop, `++i` still runs before the next condition test, so for $n = 6$ this prints `2 4 6 ` (S29).
- `break` exits the loop immediately (S29).
- Both alter proof obligations: `continue` introduces an extra path that must preserve the invariant and advance the variant, while `break` creates an extra exit condition that must combine with the invariant to imply the goal (S29).

**Maximum without arrays (S30):** When processing a stream of $n$ values ($n > 0$) without storing them in an array (S30):

- Initialize `best` from the **first** item (not `0` or an arbitrary guess, which fails if all inputs are negative) (S30).
- **Invariant:** Before reading item $i$ ($2 \le i \le n + 1$), `best` equals the maximum among the $i - 1$ items already read (S30).

> [!example]- Supplementary — pseudocode and proof for Slide 30 ($n = 1$ and arbitrary $n > 0$)
> ```text
> if n <= 0: report empty stream and stop
> read x
> best <- x
> for i from 2 to n:
>     read x
>     if x > best:
>         best <- x
> ```
> - **For $n = 1$:** After reading the first item, `best` equals item 1. The loop `2..1` runs $0$ times (`2 > 1`), so `best` is immediately the maximum of the $1$-element stream.
> - **For arbitrary $n \ge 1$:** Initialization establishes `best = max(a_1)` before `i = 2`. If `best = max(a_1, ..., a_{i-1})` before reading `a_i`, updating `best <- max(best, a_i)` gives `max(a_1, ..., a_i)` for `i + 1`. On exit (`i = n + 1`), `best = max(a_1, ..., a_n)`.

### 4.3 Cost of repeated work and the `i <= n` boundary

(S31–S32)

Two loops that both compute the right answer can have drastically different run times (S31). Before benchmarking, **count iterations**: asymptotic notation describes how work **grows** with $n$, not a fixed hardware speed (S31). Slide 31 includes a comparison plot (*Iteration Growth Comparison (Linear vs. Quadratic)*) contrasting $n$ iterations against $n^2$ iterations up to $n = 1{,}000$: at $n = 1{,}000$, linear work takes **$1{,}000$ iterations**, whereas quadratic work takes **$1{,}000{,}000$ ($10^6$) iterations** — a thousand-fold difference (S31).

**A subtle boundary: `i <= n` (S32):**

```cpp
for (int i=1; i<=n; ++i) { /* ... */ }
```

Although $1 \le i \le n$ is mathematically natural, in finite 32-bit `int` arithmetic if `n == INT_MAX` ($2{,}147{,}483{,}647$), the iteration `i == n` succeeds, and then `++i` attempts to increment `i` past `INT_MAX` — causing **signed integer overflow** (S32). Because signed overflow is undefined behavior in C++, the loop can fail to terminate (for instance, if a compiler optimizes assuming `i` never overflows, or if two's-complement wrap produces `INT_MIN <= INT_MAX`, which stays `true`) (S32). Remedies: state a practical input bound ($n < \text{INT\_MAX}$), use a wider index type (`long long i`), or write a safer loop form such as `for (int i = 1; ; ++i) { /* ... */ if (i == n) break; }` (S32).

## 5. Deeper Puzzles, Primality, Closed Forms, and Synthesis

### 5.1 Shrinking loop bounds and Euclid's algorithm

(S33–S35)

**Progress under mutation (S33–S34):** What happens when the loop body modifies the loop's own upper bound?

```cpp
int n=5;
for (int i=0; i<n; ++i) {
  --n;
}
```

Here `i` increases by $1$ and `n` decreases by $1$ on each iteration, so the variant $n - i$ drops by **$2$** after every iteration (S34). The common rule of thumb *"runs $n$ times"* is invalid because `n` is changing (S34). Tracing with a state table shows exactly **$3$ iterations** (S33–S34):

| Iteration | `i` before | `n` before | `i < n` | Variant `n - i` | `n` after `--n` | `i` after `++i` |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `0` | `5` | `true` | `5` | `4` | `1` |
| 2 | `1` | `4` | `true` | `3` | `3` | `2` |
| 3 | `2` | `3` | `true` | `1` | `2` | `3` |
| Exit | `3` | `2` | `false` | `-1` | `-` | `-` |

In general, for initial $n \ge 0$, the loop executes $\lceil n / 2 \rceil$ times ($\lceil 5 / 2 \rceil = 3$).

**Euclid's algorithm: progress without a fixed loop count (S35):**

```cpp
unsigned a=144, b=89;
while (b!=0) {
  unsigned r=a%b;
  a=b; b=r;
}
std::cout << a;
```

- **Invariant:** The pair `(a, b)` changes every step, yet its set of common divisors — and thus $\gcd(a, b)$ — stays unchanged because $\gcd(a, b) = \gcd(b, a \bmod b)$ (S35).
- **Variant:** `b` is a nonnegative integer, and by definition of remainder $0 \le a \bmod b < b$, so `b` strictly decreases on every iteration until reaching $0$ (S35).
- **Trace on $(144, 89)$:** The remainders are $55, 34, 21, 13, 8, 5, 3, 2, 1, 0$, ending with `a = 1` (S35).
- **Why Fibonacci inputs?** Consecutive Fibonacci numbers $(F_{k+1}, F_k) = (144, 89)$ are the **worst-case inputs** for Euclid's algorithm among numbers of that size: every step has quotient $1$ ($144 = 1 \cdot 89 + 55$, $89 = 1 \cdot 55 + 34$, etc.), so `b` shrinks as slowly as possible ($10$ divisions here).

### 5.2 Pair review and prime testing up to $\sqrt{n}$

(S36–S38)

**Pair review (S36):** To audit a loop and its invariant, test $n = 0$, $n = 1$, and a boundary value with a concrete state trace — do not merely label a bug "off by one" (S36).

**Mini challenge: prime test (S37–S38):** For $n \ge 2$, test candidate divisors $d$ in the range $2 \le d \le n / d$ (S37):

```cpp
for (int d=2; d<=n/d; ++d) {
  if (n%d==0) { /* composite */ }
}
```

- **Why `d <= n / d` instead of `d * d <= n`?** For large `int` values near `INT_MAX`, `d * d` can overflow signed `int` (for example, $d = 46341 \implies d^2 = 2{,}147{,}488{,}281 > \text{INT\_MAX}$), triggering undefined behavior, whereas integer division `n / d` never overflows for positive `d` and `n` (S37).
- **Proof sketch (S38):** Suppose $n$ is composite, so $n = a \times b$ with integers $a, b \ge 2$. If both $a > \sqrt{n}$ and $b > \sqrt{n}$, then $a \times b > \sqrt{n} \cdot \sqrt{n} = n$, a contradiction (S38). Therefore at least one factor satisfies $2 \le d \le \lfloor \sqrt{n} \rfloor$, which is equivalent over positive integers to $d \le \lfloor n / d \rfloor$ (S38).

Checking the examples from Slide 38 (S38):

- $n = 2$: loop checks `2 <= 2/2` (`2 <= 1`), `false` $\implies 0$ iterations, prime.
- $n = 4$: `d = 2 <= 4/2`, `4 % 2 == 0` $\implies$ composite on first check.
- $n = 9$: `d = 2` (`9 % 2 != 0`), `d = 3 <= 9/3`, `9 % 3 == 0` $\implies$ composite.
- $n = 25$: checks `d = 2, 3, 4` (no), then `d = 5 <= 25/5`, `25 % 5 == 0` $\implies$ composite.

### 5.3 Exit ticket, closed-form formulas, and Topic 3 synthesis

(S39–S43)

Slide 39 poses a four-item **exit ticket** (S39):

1. State an invariant for a sum loop.
2. Give a termination argument for a counting loop.
3. Explain the $n = 0$ digit case.
4. Find one failure caused by a changing bound.

*(Concise answers appear in the Summary and Review questions below.)*

**When a formula beats a loop (S40):** The sum $1 + \dots + n$ has a closed form that reduces $O(n)$ iterations to $O(1)$ arithmetic (S40):

```cpp
long long sum = 1LL * n * (n + 1) / 2;
```

Even without a loop, intermediate overflow remains a hazard (S40): if `n == INT_MAX`, the subexpression `(n + 1)` is evaluated as `int` *before* multiplying by `1LL * n`, overflowing signed `int`! Writing `1LL * n * (1LL * n + 1) / 2` (or casting `n` to `long long` first, provided $n \le 3 \times 10^9$ so $n(n+1)$ fits in 64-bit `long long`) avoids the `int` overflow in `(n + 1)`.

**Prime loop: termination and coverage (S41):**

```cpp
for (int d=2; d<=n/d; ++d) {
  if (n%d==0) return false;
}
return true;
```

Because `d` increases by $1$ after every non-dividing test and `d <= n / d` covers all integers from $2$ through $\lfloor \sqrt{n} \rfloor$, the loop terminates once `d` exceeds $\lfloor \sqrt{n} \rfloor$ (if no divisor was found) (S41). However, **$n = 1$ (and any $n < 2$) requires a separate base case** (`if (n < 2) return false;`): for $n = 1$, `2 <= 1/2` is immediately `false`, so the loop executes $0$ times and the function would wrongly return `true` (S41).

**Topic 3 synthesis challenge (S42):** A student claims the following loop works for *all* nonnegative `int n` (S42):

```cpp
int s=0;
for (int i=1; i<=n; ++i) s+=i;
```

- **Traces:** $n = 0 \implies s = 0$ ($0$ iterations); $n = 1 \implies s = 1$ ($1$ iteration); $n = 4 \implies s = 10$ ($4$ iterations) (S42).
- **Invariant & variant:** Before `i <= n`, $s = 1 + \dots + (i - 1)$; variant $n + 1 - i \ge 0$ decreases by $1$ per step (S42).
- **What cannot be guaranteed for all nonnegative `int n`:** Two distinct failures occur for large `int n`:
  1. `s` has type `int`, so for $n \ge 65{,}536$, the true sum $65{,}536 \cdot 65{,}537 / 2 = 2{,}147{,}516{,}416 > \text{INT\_MAX} = 2{,}147{,}483{,}647$ overflows signed `int` (whereas for $n = 65{,}535$, $s = 2{,}147{,}450{,}880$ still fits).
  2. When $n = \text{INT\_MAX}$, `++i` after iteration `i == n` overflows signed `int`, breaking termination (S32, S42).

**Preparation for Topic 4 (S43):** Next up are **arrays and indexed data**, connecting loop iteration order to memory layout, out-of-bounds indexing hazards, and performance (S43).

## 6. Supplementary — Verification in C++ and Python

### 6.1 Verified C++17 implementations

The C++17 program below combines clean implementations for Lab 1 (streaming sum/average with error and overflow protection), the repaired `unsigned` countdown (S18), binary exponentiation with multiplication counting (S22), Lab 2 (digit analyzer, S26), Euclid's GCD (S35), and primality testing (S41). Compiled and tested with `g++ -std=c++17 -Wall -Wextra`.

```cpp
#include <iostream>
#include <limits>
#include <sstream>

long long harmonic_count(int n) {
    long long count = 0;
    for (int i = 1; i <= n; ++i)
        for (int j = 1; j <= n / i; ++j)
            ++count;
    return count;
}

void lab1_sum_avg(std::istream& in, std::ostream& out) {
    int n{};
    if (!(in >> n) || n < 0) {
        out << "Invalid count\n";
        return;
    }
    if (n == 0) {
        out << "Count: 0, no average (empty input)\n";
        return;
    }
    long long sum = 0;
    int count = 0;
    for (int i = 0; i < n; ++i) {
        int x{};
        if (!(in >> x)) {
            out << "Input error after " << count << " value(s)\n";
            return;
        }
        sum += x;
        ++count;
    }
    double avg = static_cast<double>(sum) / count;
    out << "Count: " << count << ", Sum: " << sum << ", Avg: " << avg << "\n";
}

bool is_prime(int n) {
    if (n < 2) return false;
    for (int d = 2; d <= n / d; ++d) {
        if (n % d == 0) return false;
    }
    return true;
}

int main() {
    std::cout << "harmonic(8)=" << harmonic_count(8) << "\n";

    for (const char* tc : {"0", "1 42", "4 -5 10 -3 8", "3 10 20"}) {
        std::istringstream iss(tc);
        lab1_sum_avg(iss, std::cout);
    }

    std::cout << "countdown:";
    for (unsigned i = 4; i-- > 0; ) std::cout << " " << i;
    std::cout << "\n";

    long long r = 1, x = 3;
    unsigned e = 13;
    int muls = 0;
    while (e) {
        if (e % 2) { r *= x; ++muls; }
        e /= 2;
        if (e) { x *= x; ++muls; }
    }
    std::cout << "3^13 = " << r << " (multiplications: " << muls << ")\n";

    for (unsigned long long val : {0ULL, 7ULL, 1200ULL, 9876543210ULL}) {
        unsigned long long t = val, dsum = 0;
        int digits = 0;
        do {
            dsum += t % 10;
            ++digits;
            t /= 10;
        } while (t != 0);
        std::cout << "n=" << val << " -> digits=" << digits << ", sum=" << dsum << "\n";
    }

    unsigned a = 144, b = 89;
    std::cout << "Euclid(144, 89):";
    while (b != 0) {
        unsigned rem = a % b;
        std::cout << " r=" << rem;
        a = b;
        b = rem;
    }
    std::cout << " -> gcd=" << a << "\n";

    std::cout << "is_prime(1)=" << is_prime(1)
              << ", is_prime(2147483647)=" << is_prime(std::numeric_limits<int>::max()) << "\n";
    return 0;
}
```

Output:

```text
harmonic(8)=20
Count: 0, no average (empty input)
Count: 1, Sum: 42, Avg: 42
Count: 4, Sum: 10, Avg: 2.5
Input error after 2 value(s)
countdown: 3 2 1 0
3^13 = 1594323 (multiplications: 6)
n=0 -> digits=1, sum=0
n=7 -> digits=1, sum=7
n=1200 -> digits=4, sum=3
n=9876543210 -> digits=10, sum=45
Euclid(144, 89): r=55 r=34 r=21 r=13 r=8 r=5 r=3 r=2 r=1 r=0 -> gcd=1
is_prime(1)=0, is_prime(2147483647)=1
```

### 6.2 Runnable Python verification of harmonic bounds and loop invariants

The stdlib-only script below verifies Slide 3's harmonic loop iteration counts and bounds ($n H_n - n < T(n) \le n H_n$), and checks the loop invariants and variants at every loop head for Slides 21, 22–23, 26–27, 33–34, 35, and 37–41.

```python
import math

def harmonic_loop_count(n: int) -> int:
    count = 0
    for i in range(1, n + 1):
        for j in range(1, (n // i) + 1):
            count += 1
    return count

# 1. Verify Slide 3 harmonic counts and sandwich bounds: n*H_n - n < T(n) <= n*H_n
print("harmonic(8):", harmonic_loop_count(8))
for n in (1, 4, 8, 16, 100):
    cnt = harmonic_loop_count(n)
    h_n = sum(1.0 / i for i in range(1, n + 1))
    assert cnt == sum(n // i for i in range(1, n + 1))
    assert n * h_n - n - 1e-9 < cnt <= n * h_n + 1e-9
print("harmonic bounds ok for n in (1,4,8,16,100)")

# 2. Verify Slide 21 sum invariant and variant
def verify_sum_loop(n: int) -> int:
    total = 0
    i = 1
    prev_variant = None
    while True:
        assert total == (i - 1) * i // 2
        variant = max(0, n + 1 - i)
        if prev_variant is not None:
            assert variant < prev_variant
        prev_variant = variant
        if not (i <= n):
            break
        total += i
        i += 1
    assert total == n * (n + 1) // 2
    return total

print("sum(0), sum(1), sum(4):", verify_sum_loop(0), verify_sum_loop(1), verify_sum_loop(4))

# 3. Verify Slides 22-23 binary exponentiation invariant: r * x^e == base^exp
def verify_bin_exp(base: int, exp: int):
    r, x, e = 1, base, exp
    muls = 0
    target = base ** exp
    while True:
        assert r * (x ** e) == target
        if e == 0:
            break
        old_e = e
        if e % 2 == 1:
            r *= x
            muls += 1
        e //= 2
        assert e < old_e
        if e > 0:
            x *= x
            muls += 1
    assert r == target
    return r, muls

print("3^13, muls:", verify_bin_exp(3, 13))

# 4. Verify Slides 26-27 digit loop invariant: original == processed + place * remaining
def verify_digits(original: int):
    remaining = original
    digits = 0
    digit_sum = 0
    processed = 0
    place = 1
    while True:
        d = remaining % 10
        digit_sum += d
        processed += d * place
        place *= 10
        digits += 1
        remaining //= 10
        assert original == processed + place * remaining
        if remaining == 0:
            break
    assert processed == original
    return digits, digit_sum

print("digits(0), digits(1200):", verify_digits(0), verify_digits(1200))

# 5. Verify Slides 33-34 shrinking-bound loop: variant n - i drops by 2
n, i, iters = 5, 0, 0
while i < n:
    before = n - i
    n -= 1
    i += 1
    iters += 1
    assert (n - i) == before - 2
print("shrinking-bound iters:", iters)

# 6. Verify Slide 35 Euclid's GCD invariant and Slide 41 prime test
a, b = 144, 89
rems = []
while b != 0:
    assert math.gcd(a, b) == 1
    r = a % b
    rems.append(r)
    assert 0 <= r < b
    a, b = b, r
print("euclid(144,89) gcd, steps:", a, len(rems))

def is_prime_py(n: int) -> bool:
    if n < 2:
        return False
    d = 2
    while d <= n // d:
        if n % d == 0:
            return False
        d += 1
    return True

print("primes check:", [is_prime_py(v) for v in (1, 2, 4, 9, 25, 97)])
# harmonic(8): 20
# harmonic bounds ok for n in (1,4,8,16,100)
# sum(0), sum(1), sum(4): 0 1 10
# 3^13, muls: (1594323, 6)
# digits(0), digits(1200): (1, 0) (4, 3)
# shrinking-bound iters: 3
# euclid(144,89) gcd, steps: 1 10
# primes check: [False, True, False, False, False, True]
```

## Common misconceptions and important distinctions

- **Invariant vs. final goal (S24).** The postcondition describes only the exit state; a loop invariant describes every loop head and must be strong enough that, combined with `!(condition)`, it implies the final goal.
- **Invariant vs. variant (S17, S20).** An **invariant** is a logical predicate that stays *true* on every iteration (establishing partial correctness); a **variant** is a nonnegative integer quantity that *strictly decreases* on every iteration (establishing termination).
- **`unsigned` countdowns and `i >= 0` (S18).** Subtracting `1` from `0u` wraps around to `UINT_MAX`; `i >= 0` is always `true` for unsigned types, creating an infinite loop.
- **`continue` in `for` vs. `while` (S19, S29).** In `for (init; cond; step)`, `continue` still executes `step` before re-testing `cond`; in `while`, `continue` skips everything below it in the body — including any update step — which can stall the variant.
- **`i <= n` at `INT_MAX` and `d * d <= n` (S32, S37).** Finite integer arithmetic breaks mathematically sound inequalities when variables overflow: `++i` past `INT_MAX` and `d * d` near `INT_MAX` both cause signed integer overflow (undefined behavior in C++). Prefer `d <= n / d` for primes and keep `i` strictly within safe bounds.
- **Changing bounds invalidate fixed-count assumptions (S33–S34).** A `for (int i = 0; i < n; ++i)` loop does *not* run `n` times if the body mutates `i` or `n`; measure progress with a variant such as `n - i`.
- **Special cases `n = 0` (digits) and `n = 1` (primes) (S26, S41).** `0` has $1$ decimal digit (handled naturally by `do...while`), whereas `1` is *not* prime (must be rejected before the `d = 2..sqrt(n)` loop).

## Summary

- Trace `for` and `while` loops with a state table separating the condition check, body output, and update, including the final failing condition check (S5–S7).
- Align loop boundaries (`0 <= i < n` vs. `1 <= i <= n`) with inclusive/exclusive specifications to avoid off-by-one bugs, and check boundary cases $n = 0$ and $n = 1$ (S8–S9, S36).
- In sentinel input loops like `while ((std::cin >> x) && x != -1)`, short-circuit `&&` prevents reading a stale `x` when stream extraction fails (S13–S14).
- Prove correctness via a three-part invariant (initialization, maintenance, termination) and prove termination with a strictly decreasing nonnegative variant (S17, S20–S23).
- Classic algorithms: binary exponentiation maintains $r \cdot x^e = a^b$ in $O(\log e)$ multiplications (S22–S23); the digit loop maintains $\text{original} = \text{processed} + \text{place} \cdot \text{remaining}$ (S26–S27); Euclid's algorithm preserves $\gcd(a, b)$ while `b` decreases (S35); primality testing checks $2 \le d \le n / d$ safely (S37–S38, S41).
- Count iterations before optimizing: linear ($\Theta(n)$), harmonic ($\Theta(n \log n)$), triangular/nested ($\Theta(n^2)$), and $O(1)$ closed forms differ dramatically in scale, while finite integer bounds still constrain both loops and formulas (S3, S15–S16, S31–S32, S40, S42).

## Review questions

1. In `for (int i = 1; i < n; ++i) std::cout << i << " ";`, what is the smallest positive value of `n` that exposes the bug against the specification "print 1 through $n$ inclusive"?
2. Why does `while ((std::cin >> x) && x != -1)` safely avoid using an uninitialized or stale `x` if the user enters non-numeric input or EOF?
3. Why does `for (unsigned i = 3; i >= 0; --i)` fail to terminate, and which assumption of a termination proof is violated?
4. State the three proof obligations for a loop invariant, and demonstrate them for `long long sum = 0; for (int i = 1; i <= n; ++i) sum += i;` ($n \ge 0$).
5. For `r = 1, x = 3, e = 13` in binary exponentiation, what is the loop invariant, how many multiplications occur, and why is `if (e) x *= x;` guarded by `if (e)`?
6. In Lab 2 (digit analyzer), why is `do...while (n != 0)` preferred over `while (n != 0)`, and how are `processed` and `place` related to `remaining`?
7. How many iterations does `int n = 5; for (int i = 0; i < n; ++i) { --n; }` run, and why?
8. Why is `d <= n / d` safer than `d * d <= n` in a primality test for large `int n`, and why must `n = 1` be handled separately?
9. Why does `long long sum = 1LL * n * (n + 1) / 2;` still risk overflow when `n == INT_MAX`?
10. What is the order of growth of `for (int i=1; i<=n; ++i) for (int j=1; j<=n/i; ++j) ++count;`, and what is the exact value of `count` for $n = 8$?

> [!question]- Short answers
> 1. **$n = 1$**: the requirement expects `1`, but `1 < 1` is immediately `false` so nothing is printed.
> 2. Because `&&` short-circuits: `std::cin >> x` is evaluated first, and if extraction fails it evaluates to `false`, so `x != -1` is never evaluated.
> 3. `i >= 0` is always `true` for an `unsigned` variable, and when `i == 0`, `--i` wraps modulo $2^{32}$ up to `UINT_MAX` instead of decreasing below `0`. Thus the variant fails to strictly decrease toward a failing exit bound.
> 4. *Initialization:* at `i = 1`, `sum = 0` equals the empty sum $1 + \dots + 0$. *Maintenance:* adding `i` updates $1 + \dots + (i - 1)$ to $1 + \dots + i$, matching `i + 1`. *Termination:* for $n \ge 0$, exit occurs at `i = n + 1`, so `sum` $= 1 + \dots + n$.
> 5. Invariant: $r \cdot x^e = 3^{13}$. Exactly **$6$ multiplications** occur (`e = 13, 6, 3, 1`). Guarding `x *= x` with `if (e)` skips an unneeded squaring when `e` reaches `0` (also avoiding unnecessary `x` overflow).
> 6. `do...while` runs the body once for $n = 0$, reporting $1$ digit with sum $0$ instead of $0$ digits. Throughout the loop, $\text{original} = \text{processed} + \text{place} \times \text{remaining}$ where $\text{place} = 10^{\text{digits}}$.
> 7. **$3$ iterations**: `(i, n)` goes `(0, 5) -> (1, 4) -> (2, 3) -> (3, 2)`. The variant $n - i$ starts at $5$ and decreases by $2$ per iteration (`5 -> 3 -> 1 -> -1`).
> 8. `d * d` overflows signed `int` once $d \ge 46{,}341$ (for large `n` near `INT_MAX`), whereas `n / d` stays within `int`. For `n = 1`, `2 <= 1 / 2` is `false` so the loop runs $0$ times and would falsely return `true` without `if (n < 2) return false;`.
> 9. Because `(n + 1)` has type `int`, so `INT_MAX + 1` overflows signed `int` *before* multiplying by `1LL * n`. Writing `1LL * n * (1LL * n + 1) / 2` fixes that subexpression.
> 10. It grows as **$\Theta(n \log n)$** (harmonic work $\sum_{i=1}^n \lfloor n/i \rfloor \approx n H_n$); for $n = 8$, the inner lengths are $8, 4, 2, 2, 1, 1, 1, 1$, totaling **$20$**.

## References

- Lecture slides: `CS160_Topic3_Updated.pdf` (*C++ / Topic 3 — Repeated computation*, slides 1–43, private course material, not published).
- CS160 syllabus: `APCS_CS160_Course syllabus_2025.pdf`, §5 Teaching plan (private).
- Stephen Prata, *C++ Primer Plus*, SAMS — Chapter 5, "Loops and Relational Expressions" (reading alignment noted in syllabus §7).
- Walter Savitch, *Absolute C++*, 6th ed., Addison Wesley — Chapter 2, "Flow of Control" (loops, `break`, `continue`, and loop design; observation from syllabus §7 textbook list).

Previous: [[Courses/CS160/Topic-2-Decisions-and-Boolean-Logic|Topic 2]] · Course: [[Courses/CS160/index|CS160]]
