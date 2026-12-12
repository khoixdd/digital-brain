---
title: Lecture 3.2 — Repetition and Loops (while, do...while, for)
note_id: programming-and-algorithms-repetition-and-loops
lang: en
type: article
order: 32
sources:
  - "Programming: weekly slides 3b (local source) (slides 1–17)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Stephen Prata, C++ Primer Plus, Chapter 5 (Loops and Relational Expressions); Walter Savitch, Absolute C++, 6th ed., Chapter 2 (Flow of Control)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - programming-and-algorithms
  - loops
  - control-flow
  - cpp
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> - **Source.** The lecture slides `Programming: weekly slides 3b (local source)`. **(S12)** means "slide 12".
> - **Lecture vs. extra help.** Normal text explains what the slides say. Boxes titled **Supplementary** are extra help that is not on the slides. **Exam focus** lists what is most likely to be asked on a paper exam.
> - **Every program here was compiled and run** with `g++ -std=c++17`; the output shown is the real output.
> - **Status.** Not yet checked line by line against the slides by the site owner.

## Why this lecture matters

Real programs repeat work: let the user re-enter wrong input, add up N numbers, check every possible divisor (S3). Writing the same statement N times is impossible when N is only known at run time. **Loops** repeat a block of code while a condition holds. C++ has three of them, and each can do the same job; the difference is in how you think about the problem (S4).

The lecture in four parts:

1. the `while` loop (S5–S9) and exercises (S10);
2. the `do … while` loop (S11–S13);
3. the `for` loop (S14–S15);
4. exercises with loops (S16–S17).

**Before you start:** [[Library/programming-and-algorithms/conditional-statements|Lecture 3.1]] (conditions and `if`).

## 1. The `while` loop

### 1.1 Syntax and meaning

```cpp
while (logical expression)
     single statement;

while (logical expression) {
     multiple statements;
}
```

(S5) Meaning: **while** the expression is true, run the body; once it is false, skip the body and continue after the loop (S6).

```mermaid
flowchart LR
  C{"logical expression"} -- true --> B["body"]
  B --> C
  C -- false --> N["after the loop"]
```

The order is the key point, and the slide insists on it: **the condition is checked first, before the body runs** (S6). After the body runs, the condition is **tested again** (S7). So if the condition is false at the start, the body runs **zero times**.

### 1.2 An example and a trace

Input n and print the numbers 0 to n (S8):

```cpp
int n;
cin >> n;
int i=0;
while (i<=n) {
   cout << i << endl;
   ++i;
}
```

> [!example] Supplementary — Trace with n = 2
> | Check `i <= n` | Printed | `i` after `++i` |
> | --- | --- | --- |
> | 0 <= 2 true | 0 | 1 |
> | 1 <= 2 true | 1 | 2 |
> | 2 <= 2 true | 2 | 3 |
> | 3 <= 2 **false** → stop | | |
>
> The body ran **3 times** (for 0, 1, 2), and the condition was checked **4 times**. With n = −1, the first check is false and nothing is printed.

### 1.3 The three parts of every loop

To work correctly, a loop needs (S9):

1. **initialize** the loop control variable **before** the loop (`int i=0;`);
2. **test** it in the condition (`i<=n`);
3. **update** it inside the body (`++i;`) so the condition eventually becomes false.

If the update is missing, the loop runs "forever": an **infinite loop** (S9).

> [!warning] Supplementary — Two classic infinite loops
> ```text
> int i = 0;
> while (i <= n)          // forgot ++i: i stays 0 forever
>     cout << i << endl;
>
> while (i <= n);         // the ; is an empty body: the loop does nothing, forever
> {
>     cout << i << endl;
>     ++i;
> }
> ```

### 1.4 Exercises (S10)

a. Input a positive integer N; print the **sum of all odd numbers** from 0 to N.
b. Let the user enter integers one by one **until 0** (0 is not counted); print the **smallest and the biggest**.
c. Input a positive integer; print its **digits reversed**. Example: 75286 → 68257.

> [!example]- Supplementary — Solutions (try first!)
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     // a. sum of the odd numbers from 0 to N
>     int N;
>     cin >> N;
>     int sum = 0;
>     int i = 1;
>     while (i <= N) {
>         sum += i;
>         i += 2;                 // 1, 3, 5, ...
>     }
>     cout << "Sum of odd numbers: " << sum << endl;
>
>     // b. smallest and biggest of numbers entered until 0
>     int x;
>     cin >> x;
>     if (x == 0) {
>         cout << "No numbers entered" << endl;
>     } else {
>         int smallest = x, biggest = x;     // the first number is both, so far
>         cin >> x;
>         while (x != 0) {
>             if (x < smallest) smallest = x;
>             if (x > biggest) biggest = x;
>             cin >> x;
>         }
>         cout << "Smallest: " << smallest << ", biggest: " << biggest << endl;
>     }
>
>     // c. reverse the digits
>     int number;
>     cin >> number;
>     int reversed = 0;
>     while (number > 0) {
>         int lastDigit = number % 10;       // 75286 % 10 = 6
>         reversed = reversed * 10 + lastDigit;
>         number = number / 10;              // 75286 / 10 = 7528
>     }
>     cout << "Reversed: " << reversed << endl;
>     return 0;
> }
> ```
>
> Run with input `10`, then `5 -3 8 12 0`, then `75286`:
>
> ```text
> Sum of odd numbers: 25
> Smallest: -3, biggest: 12
> Reversed: 68257
> ```
>
> **Trace of (c)** for 75286:
>
> | `number` | `lastDigit` | `reversed` |
> | --- | --- | --- |
> | 75286 | 6 | 6 |
> | 7528 | 8 | 68 |
> | 752 | 2 | 682 |
> | 75 | 5 | 6825 |
> | 7 | 7 | 68257 |
> | 0 → stop | | |
>
> Two points worth knowing for an exam: in (b), start `smallest` and `biggest` at the **first number**, not at 0 (with inputs 4 1 8 3, starting at 0 would wrongly give smallest 0); in (c), reversing 1200 gives **21**, because an `int` cannot keep leading zeros.

## 2. The `do … while` loop

### 2.1 Syntax: the body comes first

```cpp
do
   single statement;
while (logical expression); //notice ;

do {
   multiple statements;
} while (logical expression);
```

(S11) Two things to notice (S11–S12):

- the **semicolon after `while (…)`** is required here (unlike a `while` loop, where it would be a bug);
- the body **always runs at least once**, even if the condition is false the first time, because the condition is checked **after** the body.

```mermaid
flowchart LR
  B["body"] --> C{"logical expression"}
  C -- true --> B
  C -- false --> N["after the loop"]
```

### 2.2 When to use it

The typical use is input that must be asked at least once and repeated until confirmed (S13). The slide's example, with straight quotes and a declared `data`:

```cpp
#include <iostream>
using namespace std;

int main() {
    int data;
    char response;
    do {
        cout << "Please enter a number: ";
        cin >> data;
        cout << "We received: " << data
             << "\nIs this correct? (y/n) ";
        cin >> response;
    } while ('y' != response && 'Y' != response);
    cout << "\nUsing " << data << endl;
    return 0;
}
```

With input `5 n 7 y`, the body runs twice:

```text
Please enter a number: We received: 5
Is this correct? (y/n) Please enter a number: We received: 7
Is this correct? (y/n) 
Using 7
```

The condition reads: "repeat while the answer is **not** `y` **and not** `Y`". **Don't use `do … while` unless you are sure the body should run at least once** (S13).

> [!question]- Check yourself
> How many times does each body run?
> ```cpp
> int k = 10;
> while (k < 5) k++;        // (1)
> int m = 10;
> do m++; while (m < 5);    // (2)
> ```
>
> **Answer.** (1) zero times: `10 < 5` is false at the first check. (2) once: the body runs, `m` becomes 11, then `11 < 5` is false.

## 3. The `for` loop

### 3.1 Syntax

```text
for ([<init>]; [<logical expression>]; [<loop step>])
    <statement>;
```

(S14) The order of execution: **init** once; then **check** the condition; if true, run the **statement**, then the **loop step**, and check again. Any of the three parts may be omitted (S14); `for (;;)` with no condition loops forever.

### 3.2 `for` is a compact `while`

```cpp
for (int i=0; i < 10; ++i)
    j += i;
```

is the same as (S15):

```cpp
int i = 0;
while (i < 10) {
    j += i;
    ++i;
}
```

Use `for` when you **count** (you know how many times), `while` when you repeat **until something happens**, and `do … while` when the body must run **at least once**.

> [!question]- Check yourself
> How many times does `for (int i = 1; i <= 10; i += 3)` run, and with which values of `i`?
>
> **Answer.** 4 times: i = 1, 4, 7, 10. Then i becomes 13 and `13 <= 10` is false.

## 4. Exercises with loops (S16–S17)

a. Given a positive integer N, check whether it is a **prime** number.
b. Given N, print the **first N Fibonacci numbers**: 0 1 1 2 3 5 8 13 …, where $f_0 = 0$, $f_1 = 1$ and $f_n = f_{n-1} + f_{n-2}$ for $n > 1$.
c. Given a positive integer N, print the **prime closest to N**.
d. Let the user enter integers until 0 (not counted); print the **length of the longest non-decreasing or non-increasing run** of consecutive numbers. Example: in `15 37 46 46 46 25 14 8 -16 -16 32 98 84 11 0`, the runs are `15 37 46 46 46` (non-decreasing, 5), `46 46 46 25 14 8 -16 -16` (non-increasing, 8), `-16 -16 32 98` (4) and `98 84 11` (3); the answer is **8** (S17).

> [!example]- Supplementary — Solutions to (a) and (b) (try first!)
> **Prime.** N is prime if N ≥ 2 and no number d from 2 up to √N divides it. (If N = a × b, one of a, b is at most √N, so checking up to √N is enough; `d * d <= N` avoids computing a square root.)
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     // a. is N prime?
>     int N;
>     cin >> N;
>     bool prime = (N >= 2);
>     for (int d = 2; d * d <= N; d++)
>         if (N % d == 0) prime = false;
>     cout << N << (prime ? " is prime" : " is not prime") << endl;
>
>     // b. the first N Fibonacci numbers
>     int count;
>     cin >> count;
>     long long f0 = 0, f1 = 1;
>     for (int k = 0; k < count; k++) {
>         cout << f0 << ' ';
>         long long next = f0 + f1;
>         f0 = f1;
>         f1 = next;
>     }
>     cout << endl;
>     return 0;
> }
> ```
>
> Run with input `97 10`:
>
> ```text
> 97 is prime
> 0 1 1 2 3 5 8 13 21 34 
> ```
>
> Also checked: 1 is not prime (the `N >= 2` start handles it), 91 = 7 × 13 is not prime.

> [!example]- Supplementary — Solution to (c) (try first!)
> Look at N, then N − 1 and N + 1, then N − 2 and N + 2, … and stop at the first prime. On a tie, this version prefers the smaller prime.
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     int N;
>     cin >> N;
>     // look at N, N-1, N+1, N-2, N+2, ... and stop at the first prime
>     for (int dist = 0; ; dist++) {
>         bool found = false;
>         int candidates[2] = {N - dist, N + dist};
>         for (int c : candidates) {
>             bool prime = (c >= 2);
>             for (int d = 2; d * d <= c; d++)
>                 if (c % d == 0) prime = false;
>             if (prime) {
>                 cout << "Closest prime: " << c << endl;
>                 found = true;
>                 break;                       // prefer the smaller one on a tie
>             }
>         }
>         if (found) break;
>     }
>     return 0;
> }
> ```
>
> Results: 1 → 2, 10 → 11, 14 → 13, 24 → 23, 25 → 23 (24 and 26 are not prime; at distance 2, 23 is). (The two-element array is from Lecture 5; `break` leaves the innermost loop.)

> [!example]- Supplementary — Solution to (d) (try first!)
> Keep the length of the non-decreasing run and of the non-increasing run that **end at the previous number**. Each new number either extends a run (+1) or restarts it at 1. Equal numbers extend both.
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     int prev, x;
>     cin >> prev;
>     if (prev == 0) { cout << 0 << endl; return 0; }
>     int up = 1, down = 1, best = 1;   // lengths of the runs ending at prev
>     cin >> x;
>     while (x != 0) {
>         if (x >= prev) up = up + 1;   else up = 1;     // non-decreasing run
>         if (x <= prev) down = down + 1; else down = 1; // non-increasing run
>         if (up > best) best = up;
>         if (down > best) best = down;
>         prev = x;
>         cin >> x;
>     }
>     cout << "Longest run: " << best << endl;
>     return 0;
> }
> ```
>
> With the slide's input:
>
> ```text
> Longest run: 8
> ```

## Exam focus

> [!tip] What a paper exam is likely to ask
> - **Trace a loop by hand**: write a table with one row per check of the condition (variables, condition, output). Count both how many times the **body** runs and how many times the **condition** is checked.
> - **`while` vs `do … while`**: `while` checks first (0 or more runs); `do … while` checks after (**at least one** run) and needs `;` after `while (…)`.
> - **Convert** a `for` loop into a `while` loop and back (S15): init before, condition in the `while`, step at the end of the body.
> - **Infinite loops**: missing update, an update in the wrong direction, a `;` right after `while (…)`.
> - **Off-by-one**: `i < n` runs n times from 0; `i <= n` runs n + 1 times.
> - **Classic digit loops**: `% 10` takes the last digit, `/ 10` removes it (reverse a number, sum of digits, count digits).
> - **Initializing min/max** with the first value, not 0.

## Common misconceptions and important distinctions

- **"The `while` body runs at least once."** No: that is `do … while` (S6, S11).
- **A `;` after `while (…)`** is an empty body in a `while` loop, but is **required** after a `do … while` (S11).
- **Forgetting to update the control variable** gives an infinite loop (S9).
- **`for` is not more powerful than `while`**: all three loops can do the same work (S4, S15).
- **Numbers do not keep leading zeros**: reversing 1200 gives 21.

## Summary

| Idea | Code | Slides |
| --- | --- | --- |
| Why loops | repeat input, sum N numbers | S3 |
| `while` | `while (cond) { body }`: check first, 0+ runs | S5–S7 |
| Loop control | initialize, test, update; otherwise infinite loop | S9 |
| `do … while` | `do { body } while (cond);`: body first, 1+ runs | S11–S13 |
| `for` | `for (init; cond; step) body` | S14 |
| `for` = `while` | init before, step at the end of the body | S15 |
| Exercises | odd sum, min/max, reverse digits, prime, Fibonacci, closest prime, longest run | S10, S16–S17 |

## Key terms

| Term | Meaning in plain words |
| --- | --- |
| **loop** | a statement that repeats a block of code |
| **iteration** | one run of the loop body |
| **loop control variable** | the variable whose value decides when the loop stops |
| **infinite loop** | a loop whose condition never becomes false |
| **pre-test loop** | checks the condition before the body (`while`, `for`) |
| **post-test loop** | checks the condition after the body (`do … while`) |
| **off-by-one error** | a loop that runs one time too many or too few |
| **sentinel value** | a special input that means "stop", like 0 in exercise (b) |

## Review questions

1. In a `while` loop, what happens first: the body or the condition check? What follows from that?
2. Name the three things a loop control variable needs.
3. Trace the slide 8 example for n = 3. How many lines are printed?
4. What is the difference between `while` and `do … while`? Where is the `;` required?
5. Rewrite `for (int i = 0; i < 10; ++i) j += i;` as a `while` loop.
6. Trace the digit-reversal loop for 305. What is printed?
7. Why should the smallest/biggest values start at the first number entered?
8. Why is it enough to test divisors up to √N when checking for a prime?

> [!question]- Short answers
> 1. The condition check, so the body may run zero times (S6).
> 2. Initialization before the loop, a test in the condition, an update in the body (S9).
> 3. It prints 0, 1, 2, 3: four lines (S8).
> 4. `while` checks first and may run zero times; `do … while` runs the body first, at least once, and needs `;` after `while (…)` (S11–S12).
> 5. `int i = 0; while (i < 10) { j += i; ++i; }` (S15).
> 6. 305 → 5, 0 → 50, 3 → 503: it prints 503.
> 7. Starting at 0 gives a wrong answer when all numbers are positive (smallest) or all negative (biggest).
> 8. If N = a × b with both factors greater than √N, then a × b > N; so a composite N always has a factor at most √N.

## References

- Lecture slides: `Programming: weekly slides 3b (local source)` (*Week 3b: Repetition*, slides 1–17), Programming & Algorithmic Thinking Introduction to Computer Science (course material, not published).
- Programming & Algorithmic Thinking syllabus: `Programming & Algorithmic Thinking syllabus (local source)`, §5 teaching plan.
- Stephen Prata, *C++ Primer Plus*, chapter 5.
- Walter Savitch, *Absolute C++*, 6th ed., chapter 2.

Previous: [[Library/programming-and-algorithms/decisions-and-boolean-logic|Topic 2]] · Next: [[Library/programming-and-algorithms/repeated-computation-and-invariants|Topic 3]] · Course: [[Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
