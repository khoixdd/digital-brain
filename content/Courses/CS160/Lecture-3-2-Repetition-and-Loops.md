---
title: "Lecture 3.2 — Repetition and Loops (while, do...while, for)"
note_id: cs160-lecture-3-2
lang: en
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "3.2"
order: 32
sources:
  - "CS160_Week3b.pdf (slides 1–17)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Stephen Prata, C++ Primer Plus, Chapter 5 (Loops and Relational Expressions); Walter Savitch, Absolute C++, 6th ed., Chapter 2 (Flow of Control)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs160, loops, control-flow, cpp, lecture]
publish: true
---

> [!info] How to read this note
> **Source.** Lecture slides `CS160_Week3b.pdf` (*Week 3b: Repetition*, 10/2025, slides 1–17). A reference such as **(S12)** points to slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture content with slide references. Blocks titled **Supplementary** (and Section 5) add explanations, worked solutions, edge-case notes and runnable code that are not on the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Prerequisite.** [[Courses/CS160/Lecture-3-1-Conditional-Statements|Lecture 3.1]]: relational and logical expressions, operator precedence, and `if` statements.

## Overview

In the CS160 syllabus teaching plan (§5), Topic 3 covers *Selective execution (operator precedence, if) and repetition (while, do…while, for)*. Matching `CS160_Week3b.pdf` to the repetition half of Topic 3 is inferred from the deck title (*Week 3b: Repetition*) (S1). Whereas [[Courses/CS160/Lecture-3-1-Conditional-Statements|Lecture 3.1]] used logical expressions to decide **whether** a block runs once, this lecture uses logical expressions to decide **how many times** a block repeats:

- motivation for repetition in real-world programs and the three loop constructs (`while`, `do...while`, `for`) (S2–S4);
- pre-test repetition with `while`, loop-control discipline, infinite loops, and numeric/sentinel exercises (S5–S10);
- post-test repetition with `do...while` and input confirmation (S11–S13);
- counter-style repetition with `for`, its flowchart and equivalence to `while`, and algorithmic loop exercises (primes, Fibonacci, longest monotone run) (S14–S17).

**Learning objectives.** After this lecture you should be able to:

- explain why loops are needed for input validation and processing $N$ or sentinel-terminated inputs;
- trace and write `while`, `do...while`, and `for` loops using their exact syntax and execution order;
- avoid infinite loops by properly initializing and updating loop-control variables;
- choose between a pre-test loop (`while`, `for`) and a post-test loop (`do...while`);
- solve multi-step programming problems involving sentinel loops, digit manipulation, primality testing, Fibonacci sequences, and contiguous monotone runs.

## 1. Why repetition matters and types of loops

(S1–S4)

Real-world programs rarely execute each statement only once (S3). Slide 3 gives two motivating scenarios:

1. **Re-prompting after invalid input:** after a user enters data, if they make a mistake, the program lets them input the data again.
2. **Processing a sequence of $N$ items:** reading $N$ integers and summing them up.

Both tasks require **loops** (S3).

C++ provides three ways to repeat a set of statements using loops (S4):

- `while` loop
- `do...while` loop (written `do while loop` on S4)
- `for` loop

As slide 4 emphasizes, **each of these three constructs can perform the same operations** — choosing among them is a matter of how you think about the problem and structure the loop logic (S4).

> [!note] Supplementary — pre-test vs. post-test mental model
> Although any of `while`, `do...while`, and `for` can express the same computation, each communicates a different intent:
> - **`while`**: repeat *zero or more* times as long as a condition holds (ideal for sentinel-terminated input or unknown iteration counts).
> - **`do...while`**: repeat *one or more* times, checking at the end whether another iteration is needed (ideal when an action must happen at least once, such as prompting and reading user input before validating it).
> - **`for`**: group initialization, continuation condition, and update step in one header (ideal for counting loops over a known range).

## 2. The `while` loop

### 2.1 Syntax, execution order, and loop control

(S5–S9)

The `while` loop has two syntactic forms depending on whether its body has one statement or multiple statements (S5, S7):

```cpp
// Single-statement body
while (logical expression)
    single statement;

// Compound-statement body
while (logical expression) {
    multiple statements;
}
```

More compactly, `while (logical expression) <body>;` where `<body>` is either a single statement ending in `;` or a compound block `{ ... }` (S7).

```mermaid
flowchart TD
    entry(["Enter while"]) --> cond{"Logical Expr"}
    cond -- "true" --> body["statements"]
    body --> cond
    cond -- "false" --> exitNode(["Exit while"])
```

*Flowchart of the `while` loop (S5).*

Key execution rules (S6–S7):

- While the logical expression evaluates to `true`, the body of the `while` loop is executed (S6–S7).
- **The expression is checked first, before the `while` body is executed** — slide 6 stresses: *"THIS ORDER IS IMPORTANT TO REMEMBER!"* (S6).
- Once the condition becomes `false`, the body is bypassed (S6).
- After the body finishes executing, control returns to test the condition again (S7).

**Example — print integers from `0` to `n` (S8):**

```cpp
int n;
cin >> n;
int i = 0;
while (i <= n) {
    cout << i << endl;
    ++i;
}
```

To use a `while` loop safely, two rules must be observed (S9):

1. **Initialize** the loop control variable before entering the `while` loop (e.g., `int i = 0;` before `while (i <= n)`).
2. **Update** that variable inside the loop body (e.g., `++i;`) so the condition can transition from `true` to `false` at the intended time.

If the update step is missing (or never drives the condition to `false`), the loop executes `"forever"` — this is an **infinite loop** (S9).

> [!note] Supplementary — trace of Slide 8 and accidental infinite loops
> - **When `n = 3`:** `i` starts at `0`; `0 <= 3` is `true` (prints `0`, `i` becomes `1`), ..., `3 <= 3` is `true` (prints `3`, `i` becomes `4`), `4 <= 3` is `false` (loop exits). Total iterations: $4$.
> - **When `n = -1`:** `i = 0`, `0 <= -1` is immediately `false`, so the body executes $0$ times.
> - **Common semicolon trap:** writing `while (i <= n);` places an empty null statement `;` as the loop body. Because `++i;` is no longer inside the loop, `i` stays `0`, creating an infinite loop whenever `0 <= n`.

### 2.2 Exercises on `while` loops

Slide 10 asks you to implement C++ programs for three problems (S10):

- **a.** Input a positive integer $N$, print out the **sum** of all the odd numbers from $0$ to $N$.
- **b.** Allow users to input integer numbers, one by one, until he/she inputs `0` to finish (`0` is not counted). Print out the **smallest** and the **biggest** number from those inputted ones.
- **c.** Input a positive integer number, print out the **reversed-digit number** of the original one. Example: input `75286` produces output `68257`.

> [!example]- Supplementary — worked C++ solutions for Slide 10 (a, b, c)
> All three solutions below were compiled and tested with `g++ -std=c++17 -Wall -Wextra`.
>
> **Exercise 10a — Sum of odd numbers from $0$ to $N$:**
> Start `i` at `1` and step by `2` while `i <= n`. Notice that if $k = \lfloor (N + 1) / 2 \rfloor$ is the count of odd integers in $[0, N]$, their sum equals $k^2$ (for $N = 10$, $1 + 3 + 5 + 7 + 9 = 25 = 5^2$).
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     int n;
>     cin >> n;
>     long long sum = 0;
>     int i = 1;
>     while (i <= n) {
>         sum += i;
>         i += 2;
>     }
>     cout << sum << '\n';
>     return 0;
> }
> ```
>
> **Exercise 10b — Smallest and biggest in a `0`-terminated sequence:**
> Do **not** initialize `smallest = 0` or `biggest = 0`! If all entered numbers are negative (e.g., `-5 -2 -9 0`), initializing `biggest` to `0` would falsely report `0` as the biggest. Instead, read the first value before the loop to initialize both `smallest` and `biggest`, and handle the empty case where the very first input is `0`.
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     int x;
>     cin >> x;
>     if (x == 0) {
>         cout << "No numbers entered.\n";
>         return 0;
>     }
>     int smallest = x;
>     int biggest = x;
>     while (cin >> x && x != 0) {
>         if (x < smallest) smallest = x;
>         if (x > biggest) biggest = x;
>     }
>     cout << "Smallest: " << smallest << ", Biggest: " << biggest << '\n';
>     return 0;
> }
> ```
>
> **Exercise 10c — Reversed-digit number:**
> Repeatedly extract the last digit with `n % 10`, append it to `reversed` via `reversed = reversed * 10 + n % 10`, and drop the last digit with `n /= 10`. Tracing `75286`: `0 -> 6 -> 68 -> 682 -> 6825 -> 68257`. Note that for inputs with trailing zeros (e.g., `1200`), integer reversal drops leading zeros of the reversed value and prints `21`. Using `long long` helps avoid 32-bit `int` overflow on large 10-digit inputs.
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     long long n;
>     cin >> n;
>     long long reversed = 0;
>     while (n > 0) {
>         reversed = reversed * 10 + n % 10;
>         n /= 10;
>     }
>     cout << reversed << '\n';
>     return 0;
> }
> ```

## 3. The `do...while` loop

### 3.1 Syntax and post-test execution

(S11–S12)

The `do...while` loop syntax (S11–S12):

```cpp
// Single-statement body
do
    single statement;
while (logical expression); // notice ;

// Compound-statement body
do {
    multiple statements;
} while (logical expression);
```

```mermaid
flowchart TD
    entry(["Enter do...while"]) --> body["Statement"]
    body --> cond{"Logical expr"}
    cond -- "true" --> body
    cond -- "false" --> exitNode(["Exit do...while"])
```

*Flowchart of the `do...while` loop (S11).*

Important details to notice (S11–S12):

- **The trailing semicolon:** `while (logical expression);` **must** end with a semicolon `;` (S11).
- The body can be one statement or a compound statement in `{}` (S12), with each statement inside the body separated by a semicolon (S12).
- **Post-test behavior:** the body is **always executed at least once** before the logical expression is checked — even if the logical expression is already `false` the first time (S11–S12).

### 3.2 Input confirmation example

(S13)

Slide 13 demonstrates `do...while` for prompting a user, echoing what was read, and repeating until the user confirms with `'y'` or `'Y'` (S13):

```cpp
char response;
do {
    cout << "Please enter ... ";
    cin >> data;
    cout << "We received: " << data
         << "\nIs this correct? (y/n)";
    cin >> response;
} while ('y' != response && 'Y' != response);
```

Slide 13 ends with an explicit rule of thumb: **do not use a `do...while` loop unless you are sure that the body of the loop should be executed at least once!** (S13).

> [!note] Supplementary — completing the Slide 13 snippet and Yoda conditions
> - To compile the Slide 13 snippet in C++, declare `data` before the loop (for example `int data = 0;` or `string data;`) and use standard straight ASCII quotes `"` and `'` rather than typographic quotes.
> - Notice `'y' != response` puts the literal on the left. In C++, if a programmer accidentally types `=` instead of `==` (or forgets `!`), `'y' = response` fails to compile immediately instead of silently assigning to `response`.
> - Notice why `&&` (not `||`) is required in `'y' != response && 'Y' != response`: by De Morgan's law, $\neg(\text{response} = \text{'y'} \lor \text{response} = \text{'Y'})$ is $(\text{response} \ne \text{'y'}) \land (\text{response} \ne \text{'Y'})$. Using `||` here would be true for *every* character, creating an infinite loop!

## 4. The `for` loop

### 4.1 Syntax, flowchart, and equivalence to `while`

(S14–S15)

The `for` loop syntax (S14):

```cpp
for ([<init>]; [<Logical expression>]; [<loop steps>])
    <statement>;
```

As noted on slide 14, any of `<init>`, `<Logical expression>`, or `<loop steps>` may be omitted (while keeping the two semicolons `;`) (S14).

```mermaid
flowchart TD
    entry(["Enter for"]) --> init["Init"]
    init --> cond{"Logical expr"}
    cond -- "true" --> body["Statement"]
    body --> step["Loop step"]
    step --> cond
    cond -- "false" --> exitNode(["Exit for"])
```

*Flowchart of the `for` loop (S14).*

Slide 15 shows the direct correspondence between a `for` loop and a `while` loop (S15):

```cpp
// Using a for loop
for (int i = 0; i < 10; ++i)
    j += i;

// Equivalent while-loop structure
int i = 0;
while (i < 10) {
    j += i;
    ++i;
}
```

In both versions (assuming `j` was initialized to `0`), `i` takes values `0, 1, ..., 9`, accumulating $j = 0 + 1 + \dots + 9 = 45$ (S15).

> [!note] Supplementary — subtle C++ differences between `for` and `while`
> Even though Slide 15's two snippets compute the same sum, two C++ details differ:
> 1. **Variable scope:** in `for (int i = 0; i < 10; ++i)`, `i` is scoped to the `for` loop and cannot be accessed after the loop ends. In the `while` rewrite, `int i = 0;` is declared in the enclosing block and remains in scope after the loop.
> 2. **Omitted header parts:** omitting `<Logical expression>` (e.g., `for (;;)`) creates an unconditional loop equivalent to `while (true)`, because an empty condition is treated as `true`.
> 3. **Interaction with `continue`:** in a `for` loop, executing `continue` still runs `<loop steps>` (`++i`) before re-testing `<Logical expression>`. In a `while` loop, jumping over `++i` with `continue` causes an infinite loop (demonstrated in Section 5).

### 4.2 Exercises on `for` and combined loops

Slides 16 and 17 present four exercises (S16–S17):

- **a.** Given a positive integer number $N$, check if it is a **prime number** or not (S16).
- **b.** Given an $N$, print out the first $N$ **Fibonacci numbers** (S16). Example series: `0 1 1 2 3 5 8 13...`, defined by:

$$
f_0 = 0, \quad f_1 = 1, \quad f_n = f_{n-1} + f_{n-2} \quad (n > 1)
$$

- **c.** Given a positive integer number $N$, print out the **closest prime number** to $N$ (S16).
- **d.** Allow users to input integer numbers, one by one, until he/she inputs `0` to finish (`0` is not counted). Print out the length of the **longest non-decreasing or non-increasing series of continuous numbers** (S17).

Slide 17 illustrates **d** with the input `15 37 46 46 46 25 14 8 -16 -16 32 98 84 11 0` and highlights the four maximal monotone contiguous segments (S17):

1. `15 37 46 46 46` — non-decreasing, length **5**
2. `46 46 46 25 14 8 -16 -16` — non-increasing, length **8**
3. `-16 -16 32 98` — non-decreasing, length **4**
4. `98 84 11` — non-increasing, length **3**

Notice from the slide's highlighted breakdown that **adjacent equal values (`46 46 46` and `-16 -16`) and turning points (`98`) can belong to both adjacent runs**, making the longest length **8** (S17).

> [!example]- Supplementary — worked C++ solutions for Slides 16–17 (a, b, c, d)
> All four solutions below were compiled and tested with `g++ -std=c++17 -Wall -Wextra`.
>
> **Exercise 16a — Primality test:**
> Remember that $1$ is **not** prime and $2$ **is** prime. Testing divisors `d` up to `d * d <= n` (using `long long` so `d * d` does not overflow 32-bit `int` near $46341^2$) takes $O(\sqrt{N})$ time.
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     long long n;
>     cin >> n;
>     bool isPrime = (n >= 2);
>     for (long long d = 2; d * d <= n; ++d) {
>         if (n % d == 0) {
>             isPrime = false;
>             break;
>         }
>     }
>     cout << (isPrime ? "Prime" : "Not prime") << '\n';
>     return 0;
> }
> ```
>
> **Exercise 16b — First $N$ Fibonacci numbers:**
> Maintain the current term `a` ($f_i$) and next term `b` ($f_{i+1}$). On each of the $N$ iterations, print `a`, compute `next = a + b`, and shift `(a, b) <- (b, next)`. This handles $N = 0$, $N = 1$ (`0`), and $N = 2$ (`0 1`) cleanly without special-case indexing.
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     int n;
>     cin >> n;
>     long long a = 0, b = 1;
>     for (int i = 0; i < n; ++i) {
>         if (i > 0) cout << ' ';
>         cout << a;
>         long long next = a + b;
>         a = b;
>         b = next;
>     }
>     cout << '\n';
>     return 0;
> }
> ```
>
> **Exercise 16c — Closest prime to $N$:**
> If $N \le 2$, the closest prime is `2`. Otherwise, search outward by distance `d = 0, 1, 2, ...`, testing `n - d` (if `>= 2`) and `n + d` using nested `for` loops. Note on ties (e.g., $N = 4$ is distance $1$ from both `3` and `5`): checking `n - d` first returns the smaller prime (`3`).
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     long long n;
>     cin >> n;
>     if (n <= 2) {
>         cout << 2 << '\n';
>         return 0;
>     }
>     for (long long d = 0; ; ++d) {
>         if (n - d >= 2) {
>             long long cand = n - d;
>             bool ok = true;
>             for (long long k = 2; k * k <= cand; ++k) {
>                 if (cand % k == 0) {
>                     ok = false;
>                     break;
>                 }
>             }
>             if (ok) {
>                 cout << cand << '\n';
>                 break;
>             }
>         }
>         if (d > 0) {
>             long long cand = n + d;
>             bool ok = true;
>             for (long long k = 2; k * k <= cand; ++k) {
>                 if (cand % k == 0) {
>                     ok = false;
>                     break;
>                 }
>             }
>             if (ok) {
>                 cout << cand << '\n';
>                 break;
>             }
>         }
>     }
>     return 0;
> }
> ```
>
> **Exercise 17d — Longest non-decreasing or non-increasing run:**
> Track two running lengths ending at the current element `curr`: `nonDec` (extends when `curr >= prev`, otherwise resets to `1`) and `nonInc` (extends when `curr <= prev`, otherwise resets to `1`). Because equal elements satisfy *both* `>=` and `<=`, a plateau like `46 46 46` grows `nonInc` from `1` to `3` while also extending `nonDec` to `5`, so when `25` arrives, `nonInc` immediately becomes `4` (`46 46 46 25`) — matching Slide 17's colored runs without storing the sequence in an array.
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     int prev;
>     if (!(cin >> prev) || prev == 0) {
>         cout << 0 << '\n';
>         return 0;
>     }
>     int nonDec = 1, nonInc = 1, best = 1;
>     int curr;
>     while (cin >> curr && curr != 0) {
>         if (curr >= prev) ++nonDec;
>         else nonDec = 1;
>
>         if (curr <= prev) ++nonInc;
>         else nonInc = 1;
>
>         if (nonDec > best) best = nonDec;
>         if (nonInc > best) best = nonInc;
>         prev = curr;
>     }
>     cout << best << '\n';
>     return 0;
> }
> ```
>
> On Slide 17's sample input `15 37 46 46 46 25 14 8 -16 -16 32 98 84 11 0`, this program outputs `8`.

## 5. Supplementary — `break`, `continue`, and Python execution traces

Two loop-jump statements frequently used alongside `while`, `do...while`, and `for` in C++ (not shown on the slides, covered in Savitch Ch. 2 and Prata Ch. 5) are `break` and `continue`:

- **`break`**: immediately exits the **innermost** enclosing loop (or `switch`), skipping any remaining statements in the current iteration and without re-testing the loop condition.
- **`continue`**: skips the rest of the current iteration and jumps to the next iteration:
  - in `while` and `do...while`, control jumps directly to evaluating the loop condition;
  - in `for`, control jumps to `<loop steps>` **first**, and then evaluates `<Logical expression>`.

```cpp
// Verified with g++ -std=c++17: prints 1 3 5 7
int i = 0;
while (i < 10) {
    ++i;                  // must happen BEFORE continue to avoid an infinite loop
    if (i % 2 == 0) continue;
    if (i > 7) break;
    cout << i << " ";
}
```

The Python script below uses only the standard library to trace the lecture's `while` example (S8), a `do...while`-equivalent pattern (`while True:` with a bottom exit test, since Python has no native `do...while`) (S11–S13), `for` summation (S15), `break`/`continue` behavior, and the Slide 17d longest monotone run (S17).

```python
def trace_while(n):
    out = []
    i = 0
    while i <= n:
        out.append(i)
        i += 1
    return out


def trace_do_while_equiv(responses):
    # Python has no do...while; simulate with while True + bottom exit check
    it = iter(responses)
    attempts = []
    while True:
        resp = next(it)
        attempts.append(resp)
        if not (resp != "y" and resp != "Y"):
            break
    return attempts


def trace_do_while_false_first():
    # Even when initial condition (x < 5) is false, body executes once
    x = 10
    runs = 0
    while True:
        runs += 1
        if not (x < 5):
            break
    return runs


def trace_for_sum(limit):
    # Equivalent to: for (int i = 0; i < limit; ++i) j += i;
    j = 0
    for i in range(limit):
        j += i
    return j


def trace_break_continue_for():
    kept = []
    for i in range(1, 10):
        if i % 2 == 0:
            continue  # for-loop step still advances i
        if i > 7:
            break
        kept.append(i)
    return kept


def trace_break_continue_while():
    kept = []
    i = 0
    while i < 10:
        i += 1  # update before continue to avoid an infinite loop
        if i % 2 == 0:
            continue
        if i > 7:
            break
        kept.append(i)
    return kept


def longest_monotone_run(seq):
    values = []
    for x in seq:
        if x == 0:
            break
        values.append(x)
    if not values:
        return 0
    non_dec = non_inc = best = 1
    for idx in range(1, len(values)):
        prev, curr = values[idx - 1], values[idx]
        non_dec = non_dec + 1 if curr >= prev else 1
        non_inc = non_inc + 1 if curr <= prev else 1
        best = max(best, non_dec, non_inc)
    return best


print("while(n=3):", trace_while(3))
print("while(n=-1):", trace_while(-1))
print("do-while false-first runs:", trace_do_while_false_first())
print("do-while confirmation:", trace_do_while_equiv(["n", "x", "Y"]))
print("for sum 0..9:", trace_for_sum(10))
print("for break/continue:", trace_break_continue_for())
print("while break/continue:", trace_break_continue_while())
sample = [15, 37, 46, 46, 46, 25, 14, 8, -16, -16, 32, 98, 84, 11, 0]
print("slide 17d longest run:", longest_monotone_run(sample))
# while(n=3): [0, 1, 2, 3]
# while(n=-1): []
# do-while false-first runs: 1
# do-while confirmation: ['n', 'x', 'Y']
# for sum 0..9: 45
# for break/continue: [1, 3, 5, 7]
# while break/continue: [1, 3, 5, 7]
# slide 17d longest run: 8
```

## Common misconceptions and important distinctions

- **Pre-test vs. post-test execution.** `while` and `for` test their condition *before* entering the body (so they can run $0$ times); `do...while` executes its body *at least once* before testing the condition (S6, S11–S12).
- **Missing semicolon on `do...while` vs. stray semicolon on `while`/`for`.** `do { ... } while (cond);` *requires* a trailing semicolon (S11). Conversely, placing a stray `;` right after `while (cond);` or `for (...);` makes the loop body an empty statement, often causing an infinite loop or a body that runs only once after the loop.
- **Forgetting to initialize or update the control variable.** Omitting initialization leaves an indeterminate value (undefined behavior in C++ for local variables); omitting the update causes an infinite loop (S9).
- **Using `||` instead of `&&` in negative exit conditions.** In `while ('y' != response && 'Y' != response)` (S13), writing `||` is always `true` because no single `char` can equal both `'y'` and `'Y'` simultaneously.
- **Sentinel values and `min`/`max` initialization.** Initializing `smallest = 0` or `biggest = 0` fails when all inputs before the sentinel `0` are negative (or all positive). Always seed `smallest` and `biggest` from the first non-sentinel input.
- **Equal elements in monotone runs (S17d).** Non-decreasing (`>=`) and non-increasing (`<=`) both accept equal neighbors (`46 46 46`), so a flat plateau can finish one run and simultaneously start the opposite-direction run.

## Summary

- Loops repeat code for tasks such as input validation and processing $N$ or sentinel-terminated items; C++ offers `while`, `do...while`, and `for`, which have equal expressive power (S3–S4).
- `while (expr) <body>;` checks `expr` first; always initialize the control variable before the loop and update it inside the body to avoid infinite loops (S5–S9).
- `do <body> while (expr);` requires the trailing `;` and always executes `<body>` at least once; use it only when at-least-once execution is desired (S11–S13).
- `for ([init]; [expr]; [step]) <stmt>;` initializes once, checks `expr` before each iteration, and runs `step` after each body execution; any of the three header parts may be omitted (S14–S15).
- In-lecture exercises practice odd-number summation, sentinel min/max, digit reversal, primality testing, Fibonacci generation, closest prime, and longest monotone contiguous runs (S10, S16–S17).

## Review questions

1. What is the key difference in execution order between `while` and `do...while` when the condition is `false` on entry?
2. Which two responsibilities must the programmer satisfy to prevent a `while` loop from becoming an infinite loop?
3. Why is the trailing semicolon mandatory in `do ... while (expr);`, and what happens if you accidentally put a semicolon right after `while (expr);`?
4. In Slide 13's `while ('y' != response && 'Y' != response)`, what happens if `&&` is replaced by `||`?
5. Show how `for (int i = 0; i < 10; ++i) j += i;` translates into an equivalent `while` loop, and state one subtle difference in C++ variable scope.
6. What happens if you omit all three expressions in a `for` header (`for (;;)`)?
7. In Exercise 10b (sentinel `0` min/max), why is `int smallest = 0, biggest = 0;` buggy?
8. In Exercise 16a, why must `1` be rejected as non-prime and why is `d * d <= n` sufficient as the loop bound?
9. In Exercise 17d (`15 37 46 46 46 25 14 8 -16 -16 32 98 84 11 0`), why is the answer `8` rather than `7` or `5`?
10. How does `continue` behave differently in a `for` loop versus a `while` loop?

> [!question]- Short answers
> 1. `while` evaluates the condition first and executes the body $0$ times; `do...while` executes the body once before evaluating the condition.
> 2. Initialize the loop control variable before entering the loop, and update it inside the loop body so the condition eventually becomes `false`.
> 3. The `;` terminates the `do...while` statement syntactically. Putting `;` immediately after a standalone `while (expr);` header turns the loop body into an empty statement, usually creating an infinite loop.
> 4. The condition becomes `true` for every possible character (since `response` cannot simultaneously equal `'y'` and `'Y'`), causing an infinite loop.
> 5. Initialize `int i = 0;` before `while (i < 10)`, put `j += i;` and `++i;` inside the body. In the `for` form, `i` is scoped strictly to the loop; in the `while` form, `i` remains in scope in the enclosing block.
> 6. An omitted condition defaults to `true`, so `for (;;)` is an unconditional (infinite) loop unless exited with `break` or `return`.
> 7. If all inputs are negative (e.g., `-5 -2 -9 0`), `biggest` remains `0`, which was never entered; if all are positive, `smallest` remains `0`.
> 8. By definition, primes are integers $\ge 2$. If $N$ is composite, $N = a \cdot b$ with $2 \le a \le b$, so the smaller factor satisfies $a^2 \le N$.
> 9. Because equal values (`46 46 46` and `-16 -16`) satisfy $\le$, the non-increasing segment `46 46 46 25 14 8 -16 -16` starts at the first `46` and includes both `-16` values, giving length $8$.
> 10. In `for`, `continue` jumps to `<loop steps>` before re-testing the condition; in `while`, `continue` jumps straight to the condition test, skipping any update placed after `continue` in the body.

## References

- Lecture slides: `CS160_Week3b.pdf` (*Week 3b: Repetition*, 10/2025, slides 1–17, private course material, not published).
- CS160 syllabus: `APCS_CS160_Course syllabus_2025.pdf`, §5 Teaching plan (private).
- Stephen Prata, *C++ Primer Plus*, SAMS — Chapter 5, "Loops and Relational Expressions" (reading alignment noted in syllabus §7).
- Walter Savitch, *Absolute C++*, 6th ed., Addison Wesley — Chapter 2, "Flow of Control" (covers `while`, `do-while`, `for`, `break`, and `continue`; observation from syllabus §7 textbook list).

Previous: [[Courses/CS160/Lecture-3-1-Conditional-Statements|Lecture 3.1]] · Course: [[Courses/CS160/index|CS160]]
