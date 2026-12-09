---
title: "Topic 1 — Values, Types, Input, and Representation"
note_id: cs160-topic-1
lang: en
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "T1"
order: 101
sources:
  - "CS160_Topic1_Updated.pdf (slides 1–44)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Stephen Prata, C++ Primer Plus, Chapters 2–3; Walter Savitch, Absolute C++, 6th ed., Chapters 1–2"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs160, cpp, types, representation, lecture]
publish: true
---

> [!info] How to read this note
> **Source.** Lecture slides `CS160_Topic1_Updated.pdf` (*Topic 1 · Values, types, input, and representation*). A reference such as **(S12)** points to slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture content with slide references. Blocks titled **Supplementary** add explanations, worked solutions, and runnable code that are not on the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.

## Overview

This topic corresponds to **Topic 1** (*Introduction to Computer Science: problem solving, algorithms, and programming with C++*) in the course syllabus (§5, inferred from the deck title) and belongs to the updated modern C++ slide series **(S1)**. Moving directly into how small C++ programs behave and fail, it pairs a **Core** track (*write and trace a small program*) with an **Explore** track (*reason about guarantees and failure*) **(S1, S5)**.

The lecture is structured around five agenda themes **(S4)**:

1. **Program model and basic types** — structure of `main`, compilation, initialization vs. assignment, and choosing types as a design decision.
2. **Input, arithmetic, and first lab** — formatted stream I/O, stream failure, a metre unit converter (Lab 1), integer division, and operator order.
3. **Conversions and representations** — narrowing, `<limits>`, undefined signed overflow vs. modulo-$2^N$ unsigned wraparound, mixed signed/unsigned traps, overflow preconditions, binary/bitwise operations, floating-point precision, and UTF-8 bytes.
4. **Debugging and safe calculator** — `const` and brace initialization, classifying bugs, boundary testing, a safe calculator (Lab 2), UBSan diagnostics, and guarded-sum proofs.
5. **Review and exit ticket** — exit-ticket questions, conversion and specification puzzles, a synthesis challenge, and preparation for Topic 2.

**Learning objectives.** After this lecture you should be able to **(S2)**:

- write a complete C++ program with formatted input and output;
- choose a suitable C++ type and explain its representation range;
- distinguish a mathematical answer from C++ machine behavior (truncation, overflow, wraparound, mixed-sign conversion, and floating-point rounding);
- design boundary and invalid-input test cases that expose faulty assumptions.

## 1. Opening Provocation, Workflow, and Program Model

### 1.1 Learning targets, the $2^{53}$ provocation, and the two-depth workflow

After stating the four learning targets **(S2)**, the lecture opens with a prediction puzzle that foreshadows machine representation limits **(S3)**:

- **Provocation: a counter that stops at $2^{53}$ (S3).** Mathematical integers never lose the next integer. Students are asked to predict two comparisons using `double` and consider what this implies for a large identifier:

```cpp
double x=9'007'199'254'740'992.0;
std::cout << std::boolalpha
          << (x+1.0==x) << " "
          << (x+2.0==x);
```

- **Two depths, one task (S5).** Every exercise has two expectations: **Core** focuses on making a program correct for stated ordinary cases, while **Explore** probes boundaries, portability, and misuse. All students are expected to identify at least one test case that changed their mind **(S5)**.

> [!note] Supplementary — spoiler for the $2^{53}$ provocation
> Running the snippet on slide 3 prints `true false`: `x` equals $2^{53}$, where consecutive IEEE 754 `double` values are spaced $2.0$ apart. Adding `1.0` lands halfway between $2^{53}$ and $2^{53} + 2$ and rounds back to `x`, whereas `x + 2.0` advances to the next representable `double`. Section 4.3 explains the mechanism in detail alongside slides 26–27.

### 1.2 A first trace, program shape, and compilation

Before introducing formal terminology, the slides ask students to trace a sequential program line by line **(S6)**:

```cpp
#include <iostream>
int main() {
  int x = 7;
  std::cout << x << "\n";
  x = x + 2;
  std::cout << x << "\n";
  return 0;
}
```

Four structural rules govern this program **(S7)**:

- `main` is the **entry point** where execution begins.
- **Statements** perform work in sequence.
- A **declaration** introduces a named object (such as `int x = 7;`).
- A **compiler** diagnoses some errors before execution.

A minimal C++ greeting program **(S7)**:

```cpp
#include <iostream>
int main() {
  std::cout << "Hello, FIT!\n";
  return 0;
}
```

**Compile, run, observe (S8).** Source code becomes an executable through compilation, yet **a successful compile does not imply correct behavior**. Errors fall into three broad kinds: **syntax** errors, **logic** errors, or **undefined behavior**. The slide specifies the compilation pattern `g++ [flags] [input_files] -o [output_executable]` and recommends compiling with C++20 and strict warnings **(S8)**:

```bash
g++ -std=c++20 -Wall -Wextra -pedantic main.cpp -o main
./main
```

> [!example] Supplementary — tracing S6 and classifying S8 faults
> - **Trace of S6:** `int x = 7;` creates `x` with initial value `7`; the first `std::cout` prints `7`; `x = x + 2;` reads `7`, computes `9`, and stores `9` back into `x`; the second `std::cout` prints `9`; `return 0;` signals normal termination.
> - **Classifying the S8 faults:** a *misspelled name* (e.g., `std::cuot`) is a **compile/syntax error** caught before execution; a *wrong formula* (e.g., forgetting parentheses in an average) compiles cleanly and produces a **logic error** (wrong answer); an *out-of-range access* (e.g., reading past an array's bounds) compiles cleanly and causes **undefined behavior**.

### 1.3 Values, types, initialization, and assignment

A **type** determines both the **permitted operations** and the **representation constraints** of an object **(S9)**:

- `int` is for integral values;
- `double` approximates real values;
- `bool` has `true`/`false`;
- `char` holds a character code unit.

```cpp
int count = 3;
double ratio = 1.5;
bool ready = true;
char grade = 'A';
```

**Initialization vs. assignment (S10):**

- **Initialization** gives an object its **first value** when it is created (`int score = 10;`).
- **Assignment** changes the value of an **existing object** (`score = score + 5;`).
- **Rule:** read a value **only after** it has been initialized. Declaring `int missing;` without an initializer leaves an indeterminate value in automatic storage, so reading `missing` is invalid **(S10)**.

> [!note] Supplementary — why reading `missing` is invalid
> In C++, reading an uninitialized local `int` variable (`int missing; std::cout << missing;`) triggers **undefined behavior** (unless it is merely copied as raw bytes in restricted contexts, which does not apply to printing or arithmetic). The compiler is not required to zero-initialize local variables; always initialize objects when declaring them, e.g., `int missing{};`.

### 1.4 Choosing a type is a design decision

Selecting a type should reflect the problem domain rather than convenience **(S11)**:

- A **count** should express an integer domain.
- A **measured quantity** (such as length or mass) may need a floating-point type (`double`).
- **Money in minor units** (e.g., integer cents instead of decimal dollars in `double`) often avoids binary rounding surprises **(S11)**:

```cpp
int cents = 199;
double price = 1.99;
```

> [!note] Supplementary — exact sum of 100 prices (S11 in-class question)
> To compute an **exact** sum of 100 prices such as `$1.99`, choose **integer minor units** (`int cents = 199;` or `long long` for large totals). In IEEE 754 binary `double`, `1.99` cannot be represented exactly, so summing `1.99` one hundred times can accumulate small binary rounding errors, whereas `100 * 199 = 19900` cents is exact.

## 2. Input, Arithmetic, and Lab 1

### 2.1 Input, output, and stream failure

In C++ stream I/O **(S12)**:

- **Extraction (`>>`)** reads formatted input into a variable.
- **Insertion (`<<`)** prints a value.
- **Input failure leaves later assumptions in doubt:** if extraction fails (for instance, the user types letters when an `int` is expected), subsequent code must not assume the variable received valid new input **(S12)**:

```cpp
int age{};
if (std::cin >> age) {
  std::cout << "Age: " << age << "\n";
}
```

> [!note] Supplementary — what happens when `std::cin >> age` fails
> When a user types `"abc"` for `int age{};`, `std::cin` sets its `failbit`, leaves the non-numeric characters unread in the input buffer, and stores `0` into `age` (since C++11, failed arithmetic extraction zero-initializes the target). Testing `if (std::cin >> age)` evaluates `std::cin` in a boolean context (`true` only when the stream is not in a fail/bad state), preventing the program from acting on invalid input.

### 2.2 Lab 1: unit converter and review cases

**Lab 1 specification (S13):**

- **Input:** a distance in metres (`double metres{};`).
- **Output:** equivalent distances in kilometres and centimetres (example: `2.5 m is 0.0025 km or 250 cm`).
- **Core:** calculate with `double` and label units clearly.
- **Explore:** decide how to handle invalid input.

```cpp
#include <iostream>
int main() {
  double metres{};
  // read, calculate, display
}
```

**Review cases for Lab 1 (S14):**

- Test `0`, a fractional value (e.g., `2.5`), and a large value.
- Check that unit labels and conversion factors agree (`metres / 1000.0` for km, `metres * 100.0` for cm).
- Examine what assumption the program makes about **negative input** (for a physical distance, negative values should usually be rejected unless signed displacement is intended) **(S14)**.

> [!example] Supplementary — Lab 1 solution with validation
> ```cpp
> #include <iostream>
>
> int main() {
>     double metres{};
>     if (!(std::cin >> metres)) {
>         std::cerr << "Error: invalid numeric input.\n";
>         return 1;
>     }
>     if (metres < 0.0) {
>         std::cerr << "Error: distance cannot be negative.\n";
>         return 1;
>     }
>     double kilometres = metres / 1000.0;
>     double centimetres = metres * 100.0;
>     std::cout << metres << " m is " << kilometres
>               << " km or " << centimetres << " cm\n";
>     return 0;
> }
> ```
> Planned test cases before running: `0` $\to$ `0 m is 0 km or 0 cm`; `2.5` $\to$ `2.5 m is 0.0025 km or 250 cm`; `-3` $\to$ error message and exit code `1`.

### 2.3 Integer division and order of arithmetic

**Integer division (S15):**

- With integer operands, `/` performs **integer division** and discards the fractional part (truncates toward zero).
- Casting an operand to `double` **before** division changes the computation to floating-point division.
- The **remainder operator (`%`)** applies to integer operands **(S15)**:

```cpp
int a = 7, b = 2;
std::cout << a / b << "\n";
std::cout << static_cast<double>(a) / b << "\n";
std::cout << a % b << "\n";
```

**Order of arithmetic (S16):**

- **Parentheses** make intent explicit.
- Multiplication (`*`), division (`/`), and remainder (`%`) have higher precedence than addition/subtraction and **associate left to right**.
- **Intermediate results have types and ranges of their own:** the type of the destination variable on the left-hand side of `=` does not alter how subexpressions on the right-hand side are computed **(S16)**:

```cpp
int x = 4, y = 7, n = 2;
double a = x + y / n;
double b = (x + y) / n;
double c = static_cast<double>(x + y) / n;
```

> [!example] Supplementary — verified outputs for S15 and S16
> - **S15 outputs:** `a / b` prints `3` (`int / int`); `static_cast<double>(a) / b` promotes `b` to `double` and prints `3.5`; `a % b` prints `1` (since $7 = 3 \times 2 + 1$).
> - **S16 outputs:**
>   - `a`: `y / n` is `7 / 2 = 3` (`int`), then `4 + 3 = 7` (`int`), converted to `double` $\to$ `7`.
>   - `b`: `(x + y)` is `11` (`int`), then `11 / 2 = 5` (`int`), converted to `double` $\to$ `5`.
>   - `c`: `static_cast<double>(11) / 2` promotes `2` to `2.0` and divides in `double` $\to$ `5.5`.

## 3. Conversions, Integer Limits, and Overflow

### 3.1 Narrowing conversions and truncation

Converting a floating-point value to `int` **truncates toward zero** when the truncated value is representable in `int` **(S17)**:

- **Narrowing conversions** (such as `double` to `int`) may silently change a value under `=` initialization or `static_cast`, or be **rejected as a compiler diagnostic** when using **brace initialization `{}`**.
- Mixed signed and unsigned arithmetic also requires care **(S17)**:

```cpp
double x = 3.9;
int a = static_cast<int>(x);
// int b{3.9}; // narrowing diagnostic
```

> [!note] Supplementary — why brace initialization helps
> In `int a = static_cast<int>(3.9);`, `a` becomes `3` (the `.9` is discarded, not rounded to `4`; similarly, `static_cast<int>(-3.9)` is `-3`). Writing `int b{3.9};` causes a compile-time narrowing error under standard C++ rules because `3.9` cannot be represented exactly in `int`.

### 3.2 Finite bit width and `<limits>`

An `int` has a **finite limit** because storage uses a finite number of bits, and the **exact width of `int` is implementation dependent** (for example, 16-bit vs. 32-bit platforms) **(S18)**. Always use `<limits>` rather than hardcoding magic bounds **(S18)**:

```cpp
#include <limits>
std::cout << std::numeric_limits<int>::max();
```

> [!note] Supplementary — typical 32-bit `int` limits
> On typical 64-bit desktop/server platforms (LP64 on Linux/macOS, LLP64 on Windows), `int` is 32 bits wide: `std::numeric_limits<int>::min()` is `-2147483648` ($-2^{31}$) and `std::numeric_limits<int>::max()` is `2147483647` ($2^{31} - 1$). Because C++ only guarantees `int` is at least 16 bits, portable code queries `std::numeric_limits<int>` instead of assuming 32 bits.

### 3.3 Signed overflow is undefined

When the mathematical result of a signed integer operation exceeds the representable range `[min(), max()]`, **signed overflow occurs** **(S19)**:

- **C++ does not promise two's-complement wraparound for signed overflow** — signed integer overflow is **undefined behavior (UB)**.
- Observing a particular wrapped number on one machine is **no evidence of a language guarantee**; an optimizing compiler is permitted to assume signed overflow never happens and optimize branches accordingly **(S19)**:

```cpp
int x = std::numeric_limits<int>::max();
// Avoid evaluating x + 1 as a demonstration of output.
```

> [!note] Supplementary — why a compiler may rely on `x + 1` not overflowing
> Responding to the S19 in-class prompt: a compiler **cannot** treat `x + 1` as a portable wraparound; instead, because signed overflow is UB, an optimizer may assume `x + 1 > x` is always `true` for any valid signed `int x` and eliminate overflow checks written *after* the addition (like `if (x + 1 < x)`). This is why overflow checks must always happen **before** computing `x + 1`.

### 3.4 Unsigned arithmetic wraps

By contrast, **unsigned integer arithmetic is defined modulo $2^N$** for an $N$-bit unsigned type **(S20)**:

- Subtracting `1u` from `unsigned int x = 0;` produces $2^N - 1$ (e.g., `4294967295` for 32-bit `unsigned int`).
- However, **this wraparound guarantee does not make `unsigned` a good default choice for ordinary counts**, because subtraction past zero silently wraps to a huge value and mixed signed/unsigned comparisons cause bugs **(S20)**:

```cpp
unsigned int x = 0;
std::cout << x - 1u << "\n";
```

> [!note] Supplementary — how an unsigned countdown loop goes wrong (S20 in-class)
> A classic bug is `for (unsigned int i = n; i >= 0; --i) { ... }`. Because an `unsigned int` is **always** $\ge 0$, when `i` reaches `0` and `--i` executes, `i` wraps modulo $2^N$ to $2^N - 1$ (`4294967295`), making `i >= 0` true forever and causing an infinite loop.

### 3.5 Mixed signed and unsigned: a decision trap

Mathematically, $-1 < 1$ is true. Yet comparing a signed `int` with an `unsigned` integer can produce the opposite answer in C++ **(S21)**:

```cpp
int debt=-1; unsigned limit=1u;
std::cout << std::boolalpha
       << (debt<limit) << " "
       << std::cmp_less(debt,limit);
```

- When comparing `int` and `unsigned` with `<`, C++'s **usual arithmetic conversions** convert the signed operand `debt` to the common type **`unsigned int`**. Thus `-1` becomes $2^{32} - 1 = 4{,}294{,}967{,}295$ (on 32-bit `unsigned`), so `debt < limit` evaluates to **`false`**, and `-Wsign-compare` warns about this mismatch **(S21)**.
- In **C++20**, `std::cmp_less(debt, limit)` (in `<utility>`) compares the true mathematical values of integers of different signedness and evaluates to **`true`** **(S21)**.

### 3.6 A safe addition precondition for one sign and both signs

To prevent signed overflow, **check preconditions before computing `x + y`** **(S22–S23)**:

1. **Nonnegative operands only (S22):** for `x >= 0` and `y >= 0`, `x + y` fits in `int` if and only if $x \le \text{max} - y$:

```cpp
if (x >= 0 && y >= 0 &&
    x <= std::numeric_limits<int>::max() - y) {
  int sum = x + y;
}
```

2. **Both signs (S23):** for arbitrary `int` values `x` and `y` (writing `MAX` for `std::numeric_limits<int>::max()` and `MIN` for `std::numeric_limits<int>::min()`):

```cpp
if (y>0 && x>MAX-y) return false;
if (y<0 && x<MIN-y) return false;
return true; // x+y now fits
```

> [!note] Supplementary — why `MAX - y` and `MIN - y` themselves never overflow (S23 in-class)
> - When $y > 0$, we have $1 \le y \le \text{MAX}$, so $0 \le \text{MAX} - y \le \text{MAX} - 1$. Both endpoints lie inside $[\text{MIN}, \text{MAX}]$, so `MAX - y` is always well-defined.
> - When $y < 0$, we have $\text{MIN} \le y \le -1$, so $\text{MIN} + 1 \le \text{MIN} - y \le 0$ (even at the extreme $y = \text{MIN}$, $\text{MIN} - \text{MIN} = 0$). Again, the mathematical result lies inside $[\text{MIN}, \text{MAX}]$, so `MIN - y` never overflows. Notice why we write `MIN - y` rather than `MIN + (-y)`: on two's-complement systems, `-MIN` itself overflows, whereas `MIN - y` is completely safe!
> - When $y = 0$, neither `if` triggers, and $x + 0 = x$ always fits.

## 4. Binary, Bitwise, Floating-Point, and Text Representation

### 4.1 Binary representation

In base-2 (**binary**) positional notation, **place values double from right to left** ($1, 2, 4, 8, 16, \dots$) **(S24)**:

- $13 = 8 + 4 + 1$, so $13 = 1101_2$.
- **$N$ bits encode $2^N$ distinct patterns** **(S24)**.

> [!note] Supplementary — S24 in-class exercises
> - **Converting $19$ to binary:** $19 = 16 + 2 + 1 = 1\cdot 2^4 + 0\cdot 2^3 + 0\cdot 2^2 + 1\cdot 2^1 + 1\cdot 2^0 = 10011_2$.
> - **Why range depends on signedness:** $N$ bits always give $2^N$ distinct bit patterns. If interpreted as **unsigned**, all $2^N$ patterns represent nonnegative integers $[0, 2^N - 1]$. If interpreted as **signed** (e.g., two's complement), roughly half of the $2^N$ patterns must be allocated to negative values, shifting the range to $[-2^{N-1}, 2^{N-1} - 1]$.

### 4.2 Bits and bitwise operations

Bitwise operators act directly on the bit patterns of integer objects **(S25)**:

- `&` (**bitwise AND**) tests common `1` bits (a bit in the result is `1` iff both operands have `1` at that position).
- `|` (**bitwise OR**) combines `1` bits (a bit in the result is `1` if either operand has `1`).
- `<<` (**left shift**) shifts a bit pattern left subject to type-specific rules.
- **Recommendation:** use **unsigned types** for simple bit-mask demonstrations (avoiding signed shift/sign-bit pitfalls) **(S25)**:

```cpp
unsigned a = 0b1010u, b = 0b1100u;
std::cout << (a & b) << " " << (a | b);
```

> [!example] Supplementary — decimal output of S25
> - `a` $= 1010_2 = 10$, `b` $= 1100_2 = 12$.
> - `a & b` $= 1000_2 = 8$.
> - `a | b` $= 1110_2 = 14$.
> - Output: `8 14`.

### 4.3 Floating-point is approximate (and the $2^{53}$ provocation explained)

Floating-point numbers do **not** represent all real numbers or even all short decimal fractions **(S26)**:

- Many decimal fractions (such as `0.1`, `0.2`, `0.3`) have **no finite binary expansion** (just as $1/3 = 0.333\dots$ repeats in base 10, $1/10 = 0.0001100110011\dots_2$ repeats in base 2).
- A `double` stores a **nearby representable binary floating-point value**.
- Small rounding errors can **accumulate** across operations or **cancel** digits **(S26)**:

```cpp
double x = 0.1 + 0.2;
std::cout << std::boolalpha << (x == 0.3);
```

This prints **`false`**: to 17 significant digits, `0.1 + 0.2` evaluates to `0.30000000000000004`, whereas the nearest `double` to `0.3` is `0.29999999999999999` **(S26)**.

> [!note] Supplementary — connecting back to Slide 3 ($2^{53}$)
> An IEEE 754 `double` uses 64 bits: 1 sign bit, 11 exponent bits, and **53 bits of significand precision** (52 stored fraction bits plus 1 implicit leading `1` bit for normal numbers).
> - Every integer in $[0, 2^{53}]$ is **exactly** representable in `double`.
> - On $[2^{53}, 2^{54})$, the exponent fixes the least significant bit's place value to $2^{53 - 52} = 2.0$. Thus consecutive representable `double` values are $2^{53}, 2^{53} + 2, 2^{53} + 4, \dots$.
> - In Slide 3, `x = 9'007'199'254'740'992.0` is $2^{53}$. Computing `x + 1.0` lands exactly halfway between $2^{53}$ and $2^{53} + 2$; IEEE 754 round-to-nearest-even chooses the value whose lowest significand bit is `0`, which is $2^{53} = x$. Hence `x + 1.0 == x` is `true`, and `x += 1.0` stalls forever! By contrast, `x + 2.0` is exact, so `x + 2.0 == x` is `false`. For large identifiers (like 64-bit IDs), storing them in `double` silently merges distinct IDs above $2^{53}$!

### 4.4 Magnitude-dependent spacing, non-associativity, and tolerances

**Precision depends on magnitude (S27):**

- `std::numeric_limits<double>::epsilon()` describes the spacing immediately above `1.0` ($2^{-52} \approx 2.2204460492503131 \times 10^{-16}$).
- At much larger magnitudes, adjacent `double` values are much farther apart **(S27)**:

```cpp
double a=std::nextafter(1.0,2.0)-1.0;
double b=std::nextafter(1e16,2e16)-1e16;
std::cout << std::setprecision(17) << a << " " << b;
```

- At `1.0`, `a` is `2.2204460492503131e-16`. At $10^{16}$ (which lies in $[2^{53}, 2^{54})$), `b` is **`2`**! Because spacing grows proportionally with magnitude, **one fixed absolute tolerance is inadequate** across different scales **(S27)**.

**Can algebra reorder a floating sum? (S28):**

Over real numbers, $(10^{16} + (-10^{16})) + 1 = 10^{16} + ((-10^{16}) + 1) = 1$. In `double`, floating-point addition is **not associative** **(S28)**:

```cpp
double big=1e16;
double a=(big+(-big))+1.0;
double b=big+((-big)+1.0);
std::cout << a << " " << b;
```

- For `a`, `big + (-big)` cancels cleanly to `0.0`, and `0.0 + 1.0` gives **`1`**.
- For `b`, the inner subexpression `(-big) + 1.0` is the **first intermediate value that loses information**: because spacing near $10^{16}$ is $2.0$, adding `1.0` to `-1e16` rounds back to `-1e16`. Then `big + (-big)` evaluates to **`0`**! The program prints `1 0` **(S28)**.

**Precision and scale (S29):**

- A rough error tolerance can suit measured physical quantities, but **absolute tolerance alone fails at widely different scales**, and **exact decimal financial rules need a suitable representation** (such as integer minor units or decimal arithmetic) **(S29)**.
- A combined absolute + relative comparison helper **(S29)**:

```cpp
bool close(double a, double b, double absTol, double relTol) {
  return std::abs(a-b) <= std::max(absTol,
     relTol*std::max(std::abs(a),std::abs(b)));
}
```

> [!note] Supplementary — what `close()` does for `NaN` and infinity (S29 Explore)
> Testing `close(a, b, 1e-9, 1e-9)` in C++ reveals subtle IEEE 754 traps:
> - **If either operand is `NaN`:** `a - b` is `NaN` and any `<=` comparison with `NaN` returns **`false`** (so `close(NaN, NaN, ...)` is `false`).
> - **If both are `+inf`:** `(+inf) - (+inf)` is **`NaN`**, so `close(+inf, +inf, ...)` unexpectedly returns **`false`**!
> - **If `a = +inf` and `b = -inf` (or `b = 1.0`):** `std::abs(a - b)` is `+inf` and `relTol * std::max(std::abs(a), std::abs(b))` is also `+inf` (assuming `relTol > 0`), so `+inf <= +inf` evaluates to **`true`**!
> A robust floating-point comparison should handle `std::isnan`, `std::isinf` (`a == b` for matching infinities, `false` otherwise) **before** subtracting.

### 4.5 Characters and text bytes

A `char` stores **one code unit (byte)**, not necessarily one human-perceived visible character **(S30)**:

- **UTF-8** uses **multiple bytes** for many Vietnamese characters (and non-ASCII Unicode characters).
- **Do not assume `string.length()` (or `.size()`) counts visible characters** **(S30)**:

```cpp
std::string s = "á";
std::cout << s.size();
```

In UTF-8 encoding, `"á"` (U+00E1) takes **2 bytes** (`0xC3 0xA1`), so `s.size()` prints `2` (and precomposed Vietnamese characters with multiple diacritics like `"ệ"` take **3 bytes**) **(S30)**.

## 5. Declarations, Debugging, Testing, and Safe Calculator

### 5.1 The meaning of a declaration

Clear declarations document invariants directly in code **(S31)**:

- `const` communicates a value that **cannot be reassigned** after initialization.
- Meaningful **names and units** make assumptions visible.
- **Brace initialization `{}`** helps catch narrowing conversions at compile time **(S31)**:

```cpp
const double taxRate{0.08};
int students{35};
// int bad{3.5};
```

### 5.2 Bug Court and boundary-based test design

**Bug Court: four kinds of trouble (S32):**

1. **Compile error:** the program violates language syntax or type rules and cannot be translated.
2. **Wrong answer:** the program compiles and runs, but violates the requirement.
3. **Undefined behavior:** the language gives no promised outcome.
4. **Input failure:** input data did not satisfy parsing assumptions.

```cpp
int n{}; std::cin >> n;
int avg = 7 / 2;
// int uninit; std::cout << uninit;
```

> [!example] Supplementary — classifying the Slide 32 cases
> - `int n{}; std::cin >> n;` (without checking `if (std::cin >> n)`): if the user enters `"hello"`, this is **input failure**; `n` remains `0` and the program silently proceeds on bad data.
> - `int avg = 7 / 2;`: compiles and runs cleanly, storing `3` instead of `3.5` — if a fractional average was required, this is a **wrong answer** (logic bug).
> - `int uninit; std::cout << uninit;`: **undefined behavior** (reading an uninitialized local object).
> - Attempting `int bad{3.5};` from Slide 31 is a **compile error**.

**Test design starts at boundaries (S33):**

- Test **ordinary values**, **zero**, and **endpoints** (such as `max()` and `min()`).
- Use a **negative value** when the input domain permits it (or to test rejection when the domain forbids negatives).
- Use a value **just beyond a policy limit** (e.g., `max` vs. `max + 1` in mathematical input) **(S33)**.

### 5.3 Lab 2: safe calculator contract, starter code, and peer review

**Lab 2 contract (S34):**

- Read two **nonnegative `int`** values and an operator `+`, `-`, `*`, or `/` (written `+`, `−`, `×`, or `÷` on the slide).
- **Core:** handle an **invalid operator** and **division by zero**.
- **Explore:** prevent overflow **before** `+` and `*`.
- Output either a result or a clear error; specify integer division explicitly **(S34)**.

**Lab 2 starter code (S35)** builds one valid parsing path before adding error branches:

```cpp
#include <iostream>
#include <limits>
int main() {
  int a{}, b{}; char op{};
  if (!(std::cin >> a >> op >> b)) return 1;
  // validate domain and operation
}
```

**Peer review checklist (S36):**

- Check **input failure** and **zero divisor** handling.
- Explain explicitly whether `7 ÷ 2` prints `3` (integer division) or `3.5`.
- Find **one input that breaks an unchecked solution** (for example, `2000000000 + 2000000000` or `-5 + 3` when nonnegative inputs are required) **(S36)**.

> [!note] Supplementary — justifying the Lab 2 overflow guards (S35 Explore)
> For nonnegative integers $a \ge 0$ and $b \ge 0$ with upper limit $M = \text{std::numeric\_limits<int>::max()}$:
> - **Addition ($a + b$):** overflow occurs iff $a > M - b$. Since $b \ge 0$, $0 \le M - b \le M$, so checking `a > M - b` never overflows.
> - **Multiplication ($a \times b$):** if $b = 0$, the product is $0$ (always fits; we must NOT divide by $b = 0$). If $b > 0$, $a \times b \le M \iff a \le \lfloor M / b \rfloor$, so overflow occurs iff `b != 0 && a > M / b`.
> - **Subtraction ($a - b$):** for $a, b \in [0, M]$, $a - b \in [-M, M]$; on two's-complement systems where $\text{MIN} = -M - 1$, $a - b$ always fits in `int` without overflow!
> - **Division ($a / b$):** for $a, b \ge 0$, the only error case is `b == 0` (since $\text{MIN} / (-1)$ cannot happen when $a, b \ge 0$).
> A complete, verified C++17/C++20 implementation is given in Section 7.

### 5.4 Sanitizers as evidence

Tools can catch bugs at runtime, though they do not replace proofs and tests **(S37)**:

- **UndefinedBehaviorSanitizer (UBSan)** may expose undefined behavior (such as signed overflow) at runtime.
- **A clean run does not prove all inputs are safe** — dynamic checks only observe the execution paths actually exercised by test inputs.
- **Combine diagnostics with reasoning and tests** **(S37)**:

```bash
g++ -std=c++20 -Wall -Wextra -Wconversion \
  -fsanitize=undefined -fno-sanitize-recover=all \
  main.cpp -o main
```

### 5.5 Algebra vs. machine arithmetic and the guarded sum proof

**Advanced puzzle: algebra and machine arithmetic (S38):**

Over mathematical integers, $(a + b) - b = a$ is an identity. In C++, evaluating `a + b` can trigger **undefined behavior** if `a + b` overflows, even if subtracting `b` afterward would bring the mathematical value back into range **(S38)**:

```cpp
int a = /* near INT_MAX */;
int b = 2;
// Can we evaluate (a + b) - b?
```

Therefore, an algebraic transformation or expression rewrite is **only valid under stated preconditions** **(S38)**. Specifically, to evaluate `(a + b) - b` safely in `int`, `a + b` itself must fit in `[INT_MIN, INT_MAX]` (for `b = 2 > 0`, we need `a <= INT_MAX - 2`; in general, `b > 0 && a <= INT_MAX - b`, or `b < 0 && a >= INT_MIN - b`, or `b == 0`) **(S38)**.

**A short proof for the guarded sum (S39):**

- **Precondition:** $0 \le x$, $0 \le y$, and $x \le \max - y$.
- Adding $y$ to both sides of $x \le \max - y$ gives $x + y \le \max$; since $x \ge 0$ and $y \ge 0$, we also have $x + y \ge 0$.
- Therefore, $0 \le x + y \le \max$, so **the result is representable as `int`** **(S39)**.

## 6. Review, Puzzles, and Synthesis

### 6.1 Exit ticket and conversion puzzle

**Exit ticket questions (S40):**

1. Why can `int a = 7 / 2;` surprise a beginner?
2. Why should signed overflow never be used as a wrap trick?
3. Give one test for an overflow guard.
4. Name one assumption your calculator states.

> [!question]- Supplementary — short answers to the Exit ticket (S40)
> 1. Both `7` and `2` are `int`, so `7 / 2` performs integer division and yields `3`, discarding `.5` rather than computing `3.5`.
> 2. Signed overflow is undefined behavior in C++; compilers do not guarantee two's-complement wraparound and may optimize code assuming signed overflow never occurs.
> 3. Testing `a = std::numeric_limits<int>::max()`, `op = '+'`, `b = 1` (one step past `max`, expecting an overflow error rather than UB) alongside `a = std::numeric_limits<int>::max()`, `op = '+'`, `b = 0` (exact boundary, expecting `max`).
> 4. For example: inputs must be nonnegative integers (`a >= 0 && b >= 0`), `/` performs integer division, and `b == 0` is rejected.

**Conversion puzzle: which type computes first? (S41):**

The destination variable's type (`double`) does **not** change prior integer arithmetic; cast an operand **before** the operation when fractional precision matters **(S41)**:

```cpp
int a=1, b=2;
double x=(a+b)/2;
double y=(static_cast<double>(a)+b)/2;
```

- For `x`: `a + b` is `int` (`3`), `3 / 2` is `int` (`1`), and only then is `1` converted to `double` $\to$ `x` is **`1.0`** (`1`).
- For `y`: `static_cast<double>(a)` is `double` (`1.0`), `1.0 + b` promotes `b` to `double` (`3.0`), and `3.0 / 2` promotes `2` to `double` $\to$ `y` is **`1.5`** **(S41)**.

### 6.2 Specification review and Topic 1 synthesis challenge

**A miniature specification review (S42):**

```cpp
double fahrenheit = celsius * 9.0 / 5.0 + 32.0;
```

Before accepting this implementation of a temperature converter, the specification must clarify **(S42)**:

- Does "temperature" permit values below zero (and is there a physical lower bound such as absolute zero, $-273.15\,^\circ\text{C}$)?
- How many decimal places are required in the printed output?
- What should malformed input produce?

**Topic 1 synthesis challenge (S43):**

Given a small arithmetic program, identify its exact assumptions, trace ordinary values, fix input handling, and derive preconditions that rule out overflow and precision loss **(S43)**:

```cpp
int n{}; std::cin >> n;
int result = n * 100 / 3;
std::cout << result;
```

> [!example] Supplementary — analysis of the Slide 43 synthesis challenge
> 1. **Missing input check:** if `std::cin >> n` fails, `n` stays `0` and the program silently prints `0`. Guard with `if (!(std::cin >> n)) return 1;`.
> 2. **Intermediate overflow:** even if the final mathematical result $100n / 3$ fits in `int`, `n * 100` is evaluated **first** (left-to-right associativity of `*` and `/`) and overflows signed `int` whenever $|n|$ is too large. On 32-bit `int` ($\text{MIN} = -2^{31}$, $\text{MAX} = 2^{31}-1$), `n * 100` fits iff $\lceil \text{MIN}/100 \rceil \le n \le \lfloor \text{MAX}/100 \rfloor$, i.e., $-21{,}474{,}836 \le n \le 21{,}474{,}836$.
> 3. **Truncating integer division:** for ordinary `n = 1`, `1 * 100 / 3 = 33` (not `33.333...`).
> - **Valid input example:** `n = 3` $\to$ `result = 100` (fits well within bounds and divides evenly).
> - **Invalid / failing input examples:** `"abc"` (input failure) or `n = 30'000'000` (triggers signed overflow on `n * 100` even though $30{,}000{,}000 \times 100 / 3 = 1{,}000{,}000{,}000 < \text{INT\_MAX}$!).

### 6.3 Preparation for Topic 2

To prepare for Topic 2 **(S44)**:

- Review comparison and Boolean operators.
- Bring one ambiguous policy sentence that a program might need to implement.
- **Next:** decisions, decision tables, and tests **(S44)**.

## 7. Supplementary — C++ Safe Calculator & Python Verification

> [!note] Supplementary — verified Lab 2 safe calculator in C++
> The following self-contained C++17/C++20 implementation covers the Lab 2 contract (Slides 34–35) with explicit guards for negative inputs, invalid operators, division by zero, and `+`/`*` overflow. Compiled and verified with `g++ -std=c++17 -Wall -Wextra -Wconversion -pedantic -fsanitize=undefined -fno-sanitize-recover=all` and `-std=c++20` with zero warnings and zero runtime errors.

```cpp
#include <iostream>
#include <limits>
#include <string>

bool safe_add_nonneg(int a, int b, int& out) {
    if (a < 0 || b < 0) return false;
    if (a > std::numeric_limits<int>::max() - b) return false;
    out = a + b;
    return true;
}

bool safe_mul_nonneg(int a, int b, int& out) {
    if (a < 0 || b < 0) return false;
    if (b != 0 && a > std::numeric_limits<int>::max() / b) return false;
    out = a * b;
    return true;
}

std::string eval_calc(int a, char op, int b) {
    if (a < 0 || b < 0) return "error: negative operand";
    int res = 0;
    if (op == '+') {
        if (!safe_add_nonneg(a, b, res)) return "error: addition overflow";
        return std::to_string(res);
    }
    if (op == '-') {
        res = a - b; // fits in int for all nonnegative 32-bit a, b
        return std::to_string(res);
    }
    if (op == '*') {
        if (!safe_mul_nonneg(a, b, res)) return "error: multiplication overflow";
        return std::to_string(res);
    }
    if (op == '/') {
        if (b == 0) return "error: division by zero";
        return std::to_string(a / b); // integer quotient
    }
    return "error: invalid operator";
}

int main() {
    const int MAX = std::numeric_limits<int>::max();
    std::cout << "7 / 2 = " << eval_calc(7, '/', 2) << "\n";
    std::cout << "7 / 0 = " << eval_calc(7, '/', 0) << "\n";
    std::cout << "MAX + 1 = " << eval_calc(MAX, '+', 1) << "\n";
    std::cout << "MAX * 2 = " << eval_calc(MAX, '*', 2) << "\n";
    std::cout << "MAX * 0 = " << eval_calc(MAX, '*', 0) << "\n";
    std::cout << "0 - MAX = " << eval_calc(0, '-', MAX) << "\n";
    std::cout << "3 ^ 2 = " << eval_calc(3, '^', 2) << "\n";
    return 0;
}
```

> [!note] Supplementary — Python verification of representation limits and guards
> This standard-library-only Python script verifies the $2^{53}$ `double` precision loss (S3), spacing via `math.ulp` (S27), non-associativity (S28), 32-bit `unsigned` wraparound and mixed-sign conversion (S20–S21), safe signed addition edge cases (S23), the `n * 100 / 3` intermediate overflow bound (S43), binary/bitwise values (S24–S25), and UTF-8 byte length (S30).

```python
import math

# 1. Slide 3 & 26-28: IEEE 754 double precision, spacing, and non-associativity
x = float(2 ** 53)
print(f"2^53={int(x)} x+1==x:{x + 1.0 == x} x+2==x:{x + 2.0 == x}")
print(f"ulp(1.0)={math.ulp(1.0)} ulp(1e16)={math.ulp(1e16)}")
print(f"0.1+0.2==0.3:{0.1 + 0.2 == 0.3}")

big = 1e16
print(f"reassoc: {(big + (-big)) + 1.0} vs {big + ((-big) + 1.0)}")

# 2. Slides 18-23 & 43: 32-bit int/unsigned ranges, wraparound, and safe preconditions
INT32_MIN = -(2 ** 31)
INT32_MAX = 2 ** 31 - 1
MOD32 = 2 ** 32


def can_add_int32(a, b):
    if b > 0 and a > INT32_MAX - b:
        return False
    if b < 0 and a < INT32_MIN - b:
        return False
    return True


# Verify MAX - y and MIN - y stay inside [INT32_MIN, INT32_MAX] (S23)
assert INT32_MIN <= INT32_MAX - 1 <= INT32_MAX
assert INT32_MIN <= INT32_MAX - INT32_MAX <= INT32_MAX
assert INT32_MIN <= INT32_MIN - (-1) <= INT32_MAX
assert INT32_MIN <= INT32_MIN - INT32_MIN <= INT32_MAX

print(f"u32(0-1)={(0 - 1) % MOD32} mixed(-1<1u)={((-1) % MOD32) < 1}")
cases = [
    (INT32_MAX, 0), (INT32_MAX, 1),
    (INT32_MIN, 0), (INT32_MIN, -1),
    (0, INT32_MIN), (-1, INT32_MIN),
]
print("can_add:", [can_add_int32(a, b) for a, b in cases])

# Slide 43: safe n range for (n * 100) before dividing by 3
safe_lo = -((-INT32_MIN) // 100)
safe_hi = INT32_MAX // 100
print(f"n*100 safe range: [{safe_lo:_}, {safe_hi:_}]")

# 3. Slides 24-25 & 30: binary, bitwise, and UTF-8 bytes
print(f"bin(13)={bin(13)} bin(19)={bin(19)} and={0b1010 & 0b1100} or={0b1010 | 0b1100}")
print(f"utf8('á') bytes={len('á'.encode('utf-8'))} codepoints={len('á')}")
# 2^53=9007199254740992 x+1==x:True x+2==x:False
# ulp(1.0)=2.220446049250313e-16 ulp(1e16)=2.0
# 0.1+0.2==0.3:False
# reassoc: 1.0 vs 0.0
# u32(0-1)=4294967295 mixed(-1<1u)=False
# can_add: [True, False, True, False, True, False]
# n*100 safe range: [-21_474_836, 21_474_836]
# bin(13)=0b1101 bin(19)=0b10011 and=8 or=14
# utf8('á') bytes=2 codepoints=1
```

## Common misconceptions and important distinctions

- **Compiling cleanly $\ne$ correct program.** A syntax-clean file can still have logic errors (wrong formula or truncated division) or undefined behavior (uninitialized read, signed overflow, out-of-bounds access) **(S8, S32)**.
- **Initialization $\ne$ assignment.** Initialization creates an object with its first value; assignment overwrites an existing object. Never read an uninitialized local object **(S10)**.
- **Destination type does not change prior arithmetic.** In `double x = (a + b) / 2;` with `int a, b`, division happens in `int` first and truncates before converting to `double` **(S16, S41)**.
- **Signed overflow $\ne$ unsigned wraparound.** Unsigned arithmetic wraps modulo $2^N$; signed overflow is **undefined behavior**, even if a compiler happens to wrap on one run **(S19–S20)**.
- **Checking overflow *after* computing `x + y` is broken.** Preconditions (`x <= MAX - y`) must run *before* `x + y` is evaluated **(S22–S23, S38)**.
- **`unsigned` is not a safer default for counts.** Subtraction past `0` wraps to $2^N - 1$, and mixed signed/unsigned comparisons like `-1 < 1u` silently convert `-1` to a huge unsigned value unless `std::cmp_less` (C++20) is used **(S20–S21)**.
- **`double` spacing is not constant.** `epsilon()` only measures spacing at `1.0`; at $2^{53}$ and $10^{16}$, adjacent `double`s are `2.0` apart, breaking `+ 1.0`, breaking associativity, and invalidating fixed absolute tolerances **(S3, S27–S29)**.
- **`std::string::size()` counts bytes (code units), not visible characters.** Multi-byte UTF-8 characters like `"á"` occupy 2 (or more) bytes **(S30)**.
- **A clean sanitizer run is not a proof.** UBSan only catches undefined behavior on executed paths **(S37)**.

## Summary

- A C++ program enters at `main`, executes statements sequentially, and relies on types to define allowed operations and finite representations **(S7, S9, S18)**.
- Always initialize variables, validate stream extraction (`if (std::cin >> x)`), and choose representations to fit the domain (e.g., integer minor units for exact currency sums) **(S10–S12, S29)**.
- Integer `/` truncates toward zero; cast an operand to `double` *before* dividing if fractional results are needed **(S15–S16, S41)**.
- Guard signed arithmetic *before* evaluating potentially overflowing operations (`y > 0 && x > MAX - y`, `y < 0 && x < MIN - y`), and use C++20 `std::cmp_less` when comparing across signedness **(S21–S23, S39)**.
- IEEE 754 `double` is approximate, magnitude-dependent in spacing, and non-associative; combine absolute and relative tolerances (with care for `NaN` and infinity) when comparing measured quantities **(S3, S26–S29)**.
- Combine compiler warnings (`-Wall -Wextra -Wconversion`), UBSan, boundary tests, and explicit preconditions when building reliable programs **(S8, S33–S39)**.

## Review questions

1. Why does `double x = 9'007'199'254'740'992.0; (x + 1.0 == x)` evaluate to `true` while `(x + 2.0 == x)` evaluates to `false`?
2. What is the difference between initialization and assignment, and why is reading `int missing;` invalid?
3. Why does `double a = 4 + 7 / 2;` evaluate to `7` instead of `5.5`, and how should you fix it?
4. How does C++ handle signed integer overflow compared to unsigned integer wraparound?
5. Why does `int debt = -1; unsigned limit = 1u; debt < limit` evaluate to `false`, and how does C++20 `std::cmp_less` behave?
6. In the both-signs addition guard (`if (y > 0 && x > MAX - y)` / `if (y < 0 && x < MIN - y)`), why do `MAX - y` and `MIN - y` never overflow?
7. In `double big = 1e16; double b = big + ((-big) + 1.0);`, which subexpression loses information first and what is `b`?
8. Why does `std::string("á").size()` return `2` instead of `1`?
9. Why is `int result = n * 100 / 3;` unsafe for `n = 30'000'000` on 32-bit `int` even though the mathematical answer is $10^9 < \text{INT\_MAX}$?

> [!question]- Short answers
> 1. `9'007'199'254'740'992.0` is $2^{53}$, where `double` spacing (ULP) is `2.0`. `x + 1.0` rounds back to `x` under round-to-nearest-even, while `x + 2.0` is exactly representable.
> 2. Initialization gives a newly created object its first value; assignment modifies an existing object. Reading uninitialized local `int missing;` is undefined behavior.
> 3. `7 / 2` executes in `int` first (`3`), then `4 + 3 = 7`, which converts to `7.0`. Cast an operand before dividing, e.g., `static_cast<double>(4 + 7) / 2` $\to$ `5.5`.
> 4. Unsigned arithmetic is defined modulo $2^N$ (wraps). Signed overflow is undefined behavior — no wraparound is guaranteed.
> 5. Usual arithmetic conversions convert `debt` (`-1`) to `unsigned` ($2^{32} - 1$ on 32-bit platforms), which is greater than `1u`, giving `false`. `std::cmp_less(-1, 1u)` compares mathematical values and returns `true`.
> 6. When $y > 0$, $0 \le \text{MAX} - y \le \text{MAX} - 1$; when $y < 0$, $\text{MIN} + 1 \le \text{MIN} - y \le 0$ (even for $y = \text{MIN}$, $\text{MIN} - \text{MIN} = 0$). Both results stay inside $[\text{MIN}, \text{MAX}]$.
> 7. `(-big) + 1.0` loses `1.0` first because the spacing at $10^{16}$ is `2.0`, so `(-big) + 1.0` rounds back to `-1e16`, and `big + (-big)` yields `0`.
> 8. `std::string::size()` returns the number of `char` code units (bytes), and `"á"` in UTF-8 requires 2 bytes.
> 9. Multiplication and division associate left to right, so `n * 100` is evaluated first and equals $3 \times 10^9 > \text{INT\_MAX}$ (`2'147'483'647`), causing signed overflow (undefined behavior) before `/ 3` runs.

## References

- Lecture slides: `CS160_Topic1_Updated.pdf` (slides 1–44), CS160 Introduction to Computer Science (private course material, not published).
- Course syllabus: `APCS_CS160_Course syllabus_2025.pdf`, §5 Teaching plan (Topic 1 mapping inferred from deck title; private).
- Stephen Prata, *C++ Primer Plus*, 6th ed., SAMS — Chapters 2–3 (C++ program structure, fundamental integer and floating-point types, constants, type conversions).
- Walter Savitch, *Absolute C++*, 6th ed., Addison Wesley — Chapters 1–2 (C++ basics, variables, expressions, console I/O).

Course: [[Courses/CS160/index|CS160]]
