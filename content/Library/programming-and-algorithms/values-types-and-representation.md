---
title: Topic 1 — Values, Types, Input, and Representation
note_id: programming-and-algorithms-values-types-and-representation
lang: en
type: article
order: 101
sources:
  - "Programming: topic 1, updated (local source) (slides 1–44)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Stephen Prata, C++ Primer Plus, Chapters 2–3; Walter Savitch, Absolute C++, 6th ed., Chapters 1–2
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - programming-and-algorithms
  - cpp
  - types
  - representation
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> - **Source.** The topic slides `Programming: topic 1, updated (local source)`. **(S12)** means "slide 12".
> - **Lecture vs. extra help.** Normal text explains what the slides say. Boxes titled **Supplementary** are extra help that is not on the slides (answers to the in-class questions, traces, programs). Boxes titled **Going further** are optional.
> - **Every program here was compiled and run** with `g++ -std=c++20` (the standard used on slide 8); the output shown is the real output.
> - **Status.** Not yet checked line by line against the slides by the site owner.

## Why this topic matters

The weekly lectures ([[Library/programming-and-algorithms/cpp-overview-and-basics|Lecture 1.3]]) taught you how to write a small C++ program. This topic asks a harder question: **when can you trust the answer it prints?** A computer does not do mathematics; it does arithmetic on values of fixed size. Sometimes that matches the math exactly, sometimes it is a little off, and sometimes the language promises nothing at all. Knowing which case you are in is what separates a program that works from one that only seems to.

The slides open with a puzzle (S3): with `double x = 9'007'199'254'740'992.0;` (that is $2^{53}$), is `x + 1.0 == x`? In mathematics, never. In C++, **yes**. By the end of this note you will know why.

Each part of the topic has two depths (S1, S5): **Core**, making the program correct for ordinary cases, and **Explore**, probing boundaries, portability and misuse. The learning targets (S2): write a complete program with input and output; choose a suitable type and explain its range; tell a mathematical answer apart from C++ behaviour; design input cases that expose a faulty assumption.

The topic follows the agenda (S4):

1. the program model and basic types (S6–S11);
2. input, arithmetic and the first lab (S12–S16);
3. conversions and representations (S17–S31);
4. debugging and a safe calculator (S32–S39);
5. review and exit ticket (S40–S44).

**Before you start:** [[Library/programming-and-algorithms/cpp-overview-and-basics|Lecture 1.3]] (variables, types, `cin`, `cout`, operators).

## 1. The program model and basic types

### 1.1 A program runs statements in order

What does this print? (S6)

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

> [!question]- Check yourself (in-class prediction, S6)
> It prints `7`, then `9`. `x` starts at 7 and is printed. Then `x = x + 2` reads the current value (7), adds 2 and stores 9 back into `x`, which is printed next.

The shape of a C++ program (S7):

- `main` is the **entry point**: running the program means running `main`;
- **statements** do their work **in sequence**, top to bottom;
- a **declaration** introduces a named object, such as `int x`;
- the **compiler** finds some errors **before** the program runs.

```cpp
#include <iostream>
int main() {
  std::cout << "Hello, FIT!\n";
  return 0;
}
```

### 1.2 Compile, run, observe

The compiler turns source code into an **executable** (S8). The slide's command:

```bash
g++ -std=c++20 -Wall -Wextra -pedantic main.cpp -o main
./main
```

Read it as `g++ [flags] [input files] -o [output executable]` (S8). The flags choose the C++20 standard (`-std=c++20`) and ask for extra warnings (`-Wall -Wextra -pedantic`).

**A successful compile does not mean the program is correct** (S8). Errors come in three kinds:

- **syntax errors**: the code breaks the grammar of C++, so it does not compile;
- **logic errors**: it compiles and runs, but computes the wrong thing;
- **undefined behaviour**: the program does something for which C++ promises **no particular result**.

> [!question]- Check yourself (in-class, S8)
> Classify: a misspelled name, a wrong formula, an access outside an array.
>
> **Answer.** Misspelled name: syntax (compile) error, the compiler does not know the name. Wrong formula: logic error, it runs but gives wrong answers. Out-of-range access: undefined behaviour, it might crash, print garbage, or seem to work.

### 1.3 Values and types

A **type** decides which operations are allowed on a value and how the value is stored (S9):

```cpp
int count = 3;        // whole numbers
double ratio = 1.5;   // approximates real numbers
bool ready = true;    // true or false
char grade = 'A';     // one character code
```

Note the words: `int` holds **integral** values exactly; `double` only **approximates** real values (S9). Section 3 shows why that matters.

### 1.4 Initialization and assignment

- **Initialization** gives an object its **first** value: `int score = 10;`
- **Assignment** changes the value of an object that **already exists**: `score = score + 5;`
- **Read a value only after it has been initialized** (S10).

```cpp
int score = 10;
score = score + 5;
int missing;       // do not read missing
```

> [!question]- Check yourself (in-class, S10)
> **Core:** what is `score` at the end? **Explore:** why is reading `missing` invalid?
>
> **Answer.** `score` is 15. `missing` was never given a value; reading it is undefined behaviour. It does not "contain 0": it contains whatever was left in that memory, and the compiler may even assume you never read it.

### 1.5 Choosing a type is a design decision

- A **count** should use an integer type (S11).
- A **measured quantity**, such as a length or a temperature, may need a floating-point type (S11).
- **Money** is often stored in **minor units**, whole cents, to avoid binary rounding surprises (S11).

```cpp
int cents = 199;
double price = 1.99;
```

> [!question]- Check yourself (in-class, S11)
> Which representation would you choose for an **exact** sum of 100 prices?
>
> **Answer.** Integer cents. Adding 100 `int` values of cents is exact (as long as the total fits). Adding 100 `double` prices accumulates tiny rounding errors, because 1.99 cannot be stored exactly in binary (Section 3.5).

## 2. Input, arithmetic and the first lab

### 2.1 Input can fail

Extraction `>>` reads formatted input into a variable; insertion `<<` prints a value. If input **fails** (for example, the user types letters when a number is expected), every later assumption is in doubt (S12). So test whether the read succeeded:

```cpp
int age{};
if (std::cin >> age) {
  std::cout << "Age: " << age << "\n";
}
```

`int age{};` initializes `age` to 0. `std::cin >> age` is itself a condition: it is true if a number was read.

> [!example] Supplementary — Try integer input, then letters (in-class, S12)
> ```cpp
> #include <iostream>
>
> int main() {
>     int age{};
>     if (std::cin >> age) {
>         std::cout << "Age: " << age << "\n";
>     } else {
>         std::cout << "That was not a whole number.\n";
>     }
>     return 0;
> }
> ```
>
> With input `19`, then with input `abc`:
>
> ```text
> Age: 19
> That was not a whole number.
> ```
>
> On failure `cin` stops reading and stays in a "failed" state; any further `>>` also fails until the error is cleared. (`if` and `else` are covered properly in Lecture 3.1.)

### 2.2 Lab 1: a unit converter

The task (S13): read a distance in **metres**; print it in **kilometres** and **centimetres**. Core: calculate with `double` and label the units. Explore: decide how to handle invalid input. Example: 2.5 m is 0.0025 km or 250 cm. Then review with test cases (S14): try 0, a fractional value and a large value; check that labels and conversions agree; and ask **what the program assumes about negative input**.

> [!example]- Supplementary — One solution, with the review cases (try first!)
> ```cpp
> #include <iostream>
>
> int main() {
>     double metres{};
>     std::cout << "Distance in metres: ";
>     if (!(std::cin >> metres)) {                 // input failure path
>         std::cout << "Error: please enter a number.\n";
>         return 1;
>     }
>     if (metres < 0) {                            // our stated assumption
>         std::cout << "Error: a distance cannot be negative.\n";
>         return 1;
>     }
>     double km = metres / 1000.0;
>     double cm = metres * 100.0;
>     std::cout << metres << " m is " << km << " km or " << cm << " cm\n";
>     return 0;
> }
> ```
>
> Runs with inputs `2.5`, `0`, `1234567.8`, `-3` and `abc`:
>
> ```text
> Distance in metres: 2.5 m is 0.0025 km or 250 cm
> Distance in metres: 0 m is 0 km or 0 cm
> Distance in metres: 1.23457e+06 m is 1234.57 km or 1.23457e+08 cm
> Distance in metres: Error: a distance cannot be negative.
> Distance in metres: Error: please enter a number.
> ```
>
> The **large value** shows something the ordinary case hides: `cout` switches to scientific notation (`1.23457e+06` means 1.23457 × 10⁶) and shows only 6 significant digits. Lecture 2.1 explains how to control this. We **decided** that negative distances are invalid; the slide's point is that you must make such a decision explicit.

### 2.3 Integer division

With **integer operands**, `/` **discards the fractional part**. Converting (casting) an operand to `double` **before** dividing changes the computation. `%`, the remainder, applies to integers (S15).

```cpp
int a = 7, b = 2;
std::cout << a / b << "\n";
std::cout << static_cast<double>(a) / b << "\n";
std::cout << a % b << "\n";
```

> [!question]- Check yourself (in-class, S15)
> **Answer.** `3`, `3.5`, `1`. `7 / 2` is integer division: 3, remainder dropped. `static_cast<double>(a)` turns 7 into 7.0, so the division is done with real numbers: 3.5. `7 % 2` is the remainder: 1.

### 2.4 Order of arithmetic

Parentheses make your intent explicit. `*` and `/` group **left to right**. And every **intermediate result has its own type** (S16):

```cpp
int x = 4, y = 7, n = 2;
double a = x + y / n;
double b = (x + y) / n;
double c = static_cast<double>(x + y) / n;
```

> [!question]- Check yourself (in-class, S16)
> **Answer.** `a = 7`, `b = 5`, `c = 5.5`.
> - `a`: `y / n` is `7 / 2` = 3 (integer division, done first), then `4 + 3` = 7.
> - `b`: `(4 + 7) / 2` = `11 / 2` = 5, still integer division. Storing it in a `double` does not bring the .5 back.
> - `c`: `11` is converted to 11.0 first, so 11.0 / 2 = 5.5.

## 3. Conversions and representations

### 3.1 Conversions can lose information

- Converting a `double` to an `int` **truncates toward zero**: 3.9 becomes 3, and −3.9 becomes −3 (S17).
- A **narrowing** conversion, from a type to a "smaller" one, may change the value. Brace initialization `{}` **rejects** narrowing at compile time (S17).
- Mixing **signed** and **unsigned** arithmetic needs care (S17; see 3.3).

```cpp
double x = 3.9;
int a = static_cast<int>(x);   // a is 3
// int b{3.9};                  // narrowing: the compiler reports an error
```

### 3.2 Why an `int` has a limit

An `int` is stored in a **finite number of bits**, so it has a largest and smallest value (S18). The exact width is **implementation-dependent** (it depends on the compiler and machine), so check it with `<limits>` (S18):

```cpp
#include <limits>
std::cout << std::numeric_limits<int>::max();
```

On a typical computer (32-bit `int`) this prints `2147483647`, and the minimum is `-2147483648`. You cannot assume the same everywhere (S18).

### 3.3 Overflow: signed is undefined, unsigned wraps

**Signed overflow is undefined behaviour** (S19). If the mathematical result does not fit in an `int`, C++ promises **nothing**: not wrapping around, not an error, nothing. Even if you see a number printed, it is **no evidence of a guarantee** (S19). So never compute `INT_MAX + 1` "to see what happens".

**Unsigned arithmetic wraps around** (S20): it is defined modulo $2^N$, where N is the number of bits. So `0u - 1u` is the largest unsigned value:

```cpp
unsigned int x = 0;
std::cout << x - 1u << "\n";   // prints 4294967295 with a 32-bit unsigned int
```

This guarantee does **not** make `unsigned` a good default for counts (S20).

> [!question]- Check yourself (in-class, S20)
> How could a countdown loop on `unsigned` go wrong?
>
> **Answer.** `for (unsigned i = n; i >= 0; i--)` never stops: an unsigned `i` is **always** ≥ 0, and after 0 it wraps to 4294967295. (Loops come in Lecture 3.2.)

**Mixed signed and unsigned comparisons** are a trap (S21). Mathematically −1 < 1. But:

```cpp
int debt=-1; unsigned limit=1u;
std::cout << std::boolalpha
       << (debt<limit) << " "
       << std::cmp_less(debt,limit);
```

prints `false true`. In `debt < limit`, C++ converts `debt` to the **common type**, `unsigned int`, and −1 becomes 4294967295, which is not less than 1. The compiler warns about this with `-Wsign-compare`. C++20's `std::cmp_less` (from `<utility>`) compares the **mathematical** values safely (S21).

### 3.4 Guarding an addition before it happens

Since overflow cannot be detected **after** it happens, check **before** (S22). For **nonnegative** integers, `x + y` fits exactly when `x ≤ max − y`:

```cpp
if (x >= 0 && y >= 0 &&
    x <= std::numeric_limits<int>::max() - y) {
  int sum = x + y;
}
```

**Why it works (S39).** If 0 ≤ x, 0 ≤ y and x ≤ max − y, then x + y ≤ max, and x + y ≥ 0. So the result is representable as an `int`. And `max − y` itself cannot overflow, because y ≥ 0.

**Explore: both signs** (S23). For any pair of `int` values, never compute `x + y` before the check:

```cpp
if (y>0 && x>MAX-y) return false;   // too big
if (y<0 && x<MIN-y) return false;   // too small
return true; // x+y now fits
```

> [!question]- Check yourself (in-class, S23)
> Why do `MAX − y` and `MIN − y` themselves fit?
>
> **Answer.** `MAX − y` is computed only when y > 0, so it is between MAX − MAX = 0 and MAX − 1. `MIN − y` is computed only when y < 0, so subtracting a negative number moves **up** from MIN, staying between MIN + 1 (when y = −1) and MIN − MIN = 0 (when y = MIN).

### 3.5 Binary, bits and bitwise operators

In binary, **place values double from right to left**: 1, 2, 4, 8, 16, … So 13 = 8 + 4 + 1 = `1101₂` (S24). With **N bits** there are $2^N$ different patterns (S24).

> [!question]- Check yourself (in-class, S24)
> **Core:** convert 19 to binary. **Explore:** why does the range depend on signedness?
>
> **Answer.** 19 = 16 + 2 + 1 = `10011₂`. With 32 bits there are $2^{32}$ patterns either way: `unsigned` uses all of them for 0 … 4 294 967 295, while a signed `int` gives half of them to negative numbers, so its range is −2 147 483 648 … 2 147 483 647.

**Bitwise operators** work bit by bit (S25): `&` keeps the 1-bits that both have in common; `|` combines all 1-bits; `<<` shifts a pattern left (with type-specific rules). Use `unsigned` for simple bit-mask demonstrations.

```cpp
unsigned a = 0b1010u, b = 0b1100u;
std::cout << (a & b) << " " << (a | b);
```

> [!question]- Check yourself (in-class, S25)
> **Answer.** `8 14`. `1010 & 1100 = 1000` = 8; `1010 | 1100 = 1110` = 14. (`0b` means "the following digits are binary".)

### 3.6 Floating-point numbers are approximate

Many decimal fractions, such as 0.1, have **no finite binary expansion**, just as 1/3 has no finite decimal expansion. A `double` stores a **nearby representable value**, and small rounding errors can add up or cancel out (S26):

```cpp
double x = 0.1 + 0.2;
std::cout << std::boolalpha << (x == 0.3);   // prints false
```

> [!question]- Check yourself (in-class, S26)
> Should exact equality be expected?
>
> **Answer.** No. `0.1 + 0.2` is stored as `0.30000000000000004`, which is not the same `double` as `0.3`. Compare floating-point values with a tolerance instead (3.8).

### 3.7 Precision depends on magnitude (Explore)

`double` values are **not evenly spaced**. Near 1.0 the gap between neighbouring doubles is tiny; for large numbers it is much bigger (S27). `std::numeric_limits<double>::epsilon()` is the gap just above 1.0.

```cpp
double a=std::nextafter(1.0,2.0)-1.0;
double b=std::nextafter(1e16,2e16)-1e16;
std::cout << std::setprecision(17) << a << " " << b;
```

prints `2.2204460492503131e-16 2`: the gap is about $2.2 \times 10^{-16}$ near 1, but **2** near $10^{16}$. (`std::nextafter(a, b)` gives the next representable double after `a` in the direction of `b`.)

**This answers the opening puzzle** (S3). A `double` keeps 53 significant bits, so above $2^{53}$ = 9 007 199 254 740 992 the gap between neighbours is 2. `x + 1.0` falls exactly halfway between `x` and `x + 2`, and is rounded back to `x`: so `x + 1.0 == x` is `true`. `x + 2.0` is representable, so `x + 2.0 == x` is `false`. The program prints `true false`. For a large **identifier** stored in a `double`, this means two different IDs could become the same number.

**Algebra does not always hold** (S28). Over real numbers, both of these equal 1:

```cpp
double big=1e16;
double a=(big+(-big))+1.0;
double b=big+((-big)+1.0);
std::cout << a << " " << b;
```

But the program prints `1 0`. In `a`, `big + (-big)` is exactly 0, then 0 + 1 = 1. In `b`, `(-big) + 1.0` must be rounded to a double near $-10^{16}$, where the gap is 2, so it rounds back to `-big`: the 1 is **lost in the first intermediate value**, and the sum becomes 0.

### 3.8 Comparing with a tolerance (Explore)

A rough **tolerance** suits measured quantities, but an **absolute** tolerance alone fails when values have very different scales; exact decimal money rules need a suitable representation instead (S29). The slide's helper combines an absolute and a relative tolerance:

```cpp
bool close(double a, double b, double absTol, double relTol) {
  return std::abs(a-b) <= std::max(absTol,
     relTol*std::max(std::abs(a),std::abs(b)));
}
```

> [!example]- Supplementary — Testing `close`, including NaN and infinity (in-class, S29)
> ```cpp
> #include <algorithm>
> #include <cmath>
> #include <iostream>
> #include <limits>
>
> bool close(double a, double b, double absTol, double relTol) {
>     return std::abs(a - b) <= std::max(absTol,
>         relTol * std::max(std::abs(a), std::abs(b)));
> }
>
> int main() {
>     double inf = std::numeric_limits<double>::infinity();
>     double nan = std::numeric_limits<double>::quiet_NaN();
>     std::cout << std::boolalpha;
>     std::cout << close(0.1 + 0.2, 0.3, 1e-9, 1e-9) << "\n";     // tiny rounding error
>     std::cout << close(1e16, 1e16 + 2, 1e-9, 1e-9) << "\n";     // large values, relative check
>     std::cout << close(1e16, 1e16 + 2, 1e-9, 0.0) << "\n";      // absolute check alone fails
>     std::cout << close(nan, nan, 1e-9, 1e-9) << "\n";           // NaN is never close
>     std::cout << close(inf, inf, 1e-9, 1e-9) << "\n";           // inf - inf is NaN
>     return 0;
> }
> ```
>
> Output:
>
> ```text
> true
> true
> false
> false
> false
> ```
>
> **NaN** ("not a number", e.g. the result of 0.0 / 0.0) is not equal to anything, even itself, so every comparison with it is false. For two infinities, `inf - inf` is NaN, so `close(inf, inf)` is false: check for these special values separately if your program can produce them.

### 3.9 Characters and text bytes

A `char` stores **one code unit**, which is not necessarily one visible character (S30). In **UTF-8**, the usual text encoding, many Vietnamese letters take **several bytes**. So do not assume `string.length()` counts the characters a person sees (S30):

```cpp
std::string s = "á";
std::cout << s.size();   // prints 2: "á" is two bytes in UTF-8
```

### 3.10 Declarations that explain themselves

- `const` says a value **cannot be reassigned**.
- Good **names and units** make assumptions visible.
- **Braces** help catch narrowing (S31).

```cpp
const double taxRate{0.08};
int students{35};
// int bad{3.5};   // rejected: narrowing
```

> [!question]- Check yourself (in-class, S31)
> Rename the variables of `double z = x * y;` (a price before tax times a tax rate) to reveal intent.
>
> **One answer.** `double taxAmount = priceBeforeTax * taxRate;`

## 4. Debugging and a safe calculator

### 4.1 Bug Court: four kinds of trouble

| Kind | Meaning |
| --- | --- |
| **compile error** | the program cannot be translated |
| **wrong answer** | it runs but violates the requirement |
| **undefined behaviour** | the language promises no particular outcome |
| **input failure** | the data did not satisfy the parsing assumptions |

(S32)

```cpp
int n{}; std::cin >> n;
int avg = 7 / 2;
// int uninit; std::cout << uninit;
```

> [!question]- Check yourself (in-class, S32)
> Classify each line.
>
> **Answer.** `std::cin >> n` can suffer an **input failure** if the user does not type a number. `int avg = 7 / 2;` compiles and runs, giving 3: it is a **wrong answer** only if the requirement wanted 3.5. Reading `uninit` is **undefined behaviour**.

### 4.2 Test design starts at boundaries

Test ordinary values, **zero** and **endpoints**; a **negative** value when the input domain allows it; and a value **just beyond a policy limit** (S33).

> [!question]- Check yourself (in-class, S33)
> Write five tests for a calculator before coding it.
>
> **One answer.** `7 + 5` → 12 (ordinary); `0 * 9` → 0 (zero); `7 / 2` → 3 (integer division stated explicitly); `7 / 0` → an error (division by zero); `2147483647 + 1` → an error (just beyond the limit).

### 4.3 Lab 2: a calculator with a contract

The task (S34): read two **nonnegative** `int` values and an operator `+`, `−`, `×` or `÷`. Core: handle an **invalid operator** and **division by zero**. Explore: **prevent overflow** before `+` and `×`. Output either a result or a clear error, and specify integer division explicitly.

Starter code (S35): build one valid path first, then add error branches.

```cpp
#include <iostream>
#include <limits>
int main() {
  int a{}, b{}; char op{};
  if (!(std::cin >> a >> op >> b)) return 1;
  // validate domain and operation
}
```

Peer review (S36): check input failure and a zero divisor; say whether `7 ÷ 2` prints 3 or 3.5; find one input that breaks an unchecked solution.

> [!example]- Supplementary — One solution (try first!)
> The overflow guard for `+` is the one from 3.4. For `×` with nonnegative values, `a * b` fits when `b == 0` or `a ≤ MAX / b` (integer division).
>
> ```cpp
> #include <iostream>
> #include <limits>
>
> int main() {
>     const int MAX = std::numeric_limits<int>::max();
>     int a{}, b{};
>     char op{};
>     if (!(std::cin >> a >> op >> b)) {
>         std::cout << "Error: expected input like 7 / 2\n";
>         return 1;
>     }
>     if (a < 0 || b < 0) {
>         std::cout << "Error: both numbers must be nonnegative\n";
>         return 1;
>     }
>     if (op == '+') {
>         if (a > MAX - b) { std::cout << "Error: result too large\n"; return 1; }
>         std::cout << a + b << "\n";
>     } else if (op == '-') {
>         std::cout << a - b << "\n";              // both >= 0, so this cannot overflow
>     } else if (op == '*') {
>         if (b != 0 && a > MAX / b) { std::cout << "Error: result too large\n"; return 1; }
>         std::cout << a * b << "\n";
>     } else if (op == '/') {
>         if (b == 0) { std::cout << "Error: division by zero\n"; return 1; }
>         std::cout << a / b << " (integer division)\n";
>     } else {
>         std::cout << "Error: unknown operator " << op << "\n";
>         return 1;
>     }
>     return 0;
> }
> ```
>
> Runs with inputs `7 / 2`, `7 + 5`, `7 / 0`, `2147483647 + 1`, `50000 * 50000`, `7 % 2` and `x`:
>
> ```text
> 3 (integer division)
> 12
> Error: division by zero
> Error: result too large
> Error: result too large
> Error: unknown operator %
> Error: expected input like 7 / 2
> ```
>
> The input `50000 * 50000` (= 2.5 billion) is the kind of case that **breaks an unchecked solution**: without the guard, the multiplication overflows.

### 4.4 Sanitizers as evidence

A **sanitizer** is a compiler option that adds run-time checks. It **may** expose some undefined behaviour while the program runs, but a clean run **does not prove** that all inputs are safe; combine it with reasoning and tests (S37):

```bash
g++ -std=c++20 -Wall -Wextra -Wconversion \
  -fsanitize=undefined -fno-sanitize-recover=all \
  main.cpp -o main
```

With these flags, a signed overflow such as `INT_MAX + 1` makes the program stop with a "signed integer overflow" report instead of silently continuing (S37).

### 4.5 Algebra vs. machine arithmetic (Explore)

Over mathematical integers, $(a + b) - b = a$. In C++, if `a + b` overflows, evaluating it is already undefined (S38). A transformation is valid only under a stated **precondition**, for example: with `b = 2`, `(a + b) - b` is safe when `a ≤ INT_MAX − 2`.

## 5. Review

### 5.1 Exit ticket

The four exit questions (S40):

1. Why can `int a = 7 / 2;` surprise a beginner?
2. Why should signed overflow never be used as a "wrap-around trick"?
3. Give one test for an overflow guard.
4. Name one assumption your calculator states.

> [!question]- Check yourself
> 1. Both operands are integers, so the result is 3, not 3.5, even though the math says 3.5.
> 2. It is undefined behaviour: C++ promises no wrap-around for signed types, and the compiler may assume it never happens.
> 3. `2147483647 + 1` must be rejected; `2147483646 + 1` must print 2147483647.
> 4. For example: "both numbers are nonnegative" or "÷ means integer division".

### 5.2 Which type computes first?

The **destination type does not change the arithmetic done before it** (S41). Cast an operand **before** the operation when the fraction matters:

```cpp
int a=1, b=2;
double x=(a+b)/2;
double y=(static_cast<double>(a)+b)/2;
```

> [!question]- Check yourself (in-class, S41)
> **Answer.** `x` is 1: `a + b` is the `int` 3, and `3 / 2` is integer division, 1; only then is 1 converted to 1.0. `y` is 1.5: `a` becomes 1.0, so `1.0 + 2` is the `double` 3.0, and 3.0 / 2 = 1.5.

### 5.3 A miniature specification review

A program reads a temperature in Celsius and prints Fahrenheit (S42):

```cpp
double fahrenheit = celsius * 9.0 / 5.0 + 32.0;
```

Before coding, ask: does "temperature" allow values below zero? How many decimal places are required? What should malformed input produce? (S42)

> [!question]- Check yourself (in-class, S42)
> Write an input contract and two boundary tests.
>
> **One answer.** Contract: "the input is one real number, at least −273.15 (absolute zero); otherwise print an error." Tests: `-273.15` → `-459.67`; `-300` → error. (Also: `0` → `32`, `100` → `212`.)

### 5.4 Synthesis challenge

Identify the exact assumptions of this program (S43):

```cpp
int n{}; std::cin >> n;
int result = n * 100 / 3;
std::cout << result;
```

Core: trace ordinary values and fix input handling. Explore: derive preconditions that rule out overflow and loss.

> [!question]- Check yourself (in-class, S43)
> **Traces.** `n = 7`: 700 / 3 = 233 (the .33 is lost by integer division). `n = 30`: 3000 / 3 = 1000.
>
> **Assumptions.** (1) The input is a valid integer: check `if (std::cin >> n)`. (2) `n * 100` fits in an `int`: with a 32-bit `int`, this needs −21 474 836 ≤ n ≤ 21 474 836 (that is, `INT_MIN / 100 ≤ n ≤ INT_MAX / 100`). For `n = 21474837`, `n * 100` overflows, which is undefined behaviour. (3) Losing the fraction is acceptable; if not, compute `n * 100.0 / 3`.
>
> **A valid input:** `7`. **An invalid input:** `21474837`, or `abc`.

### 5.5 Preparing for Topic 2

Review comparison and Boolean operators, and bring one ambiguous policy sentence that a program might need to implement. Next: decisions, decision tables and tests (S44).

## Exam focus

> [!tip] What a paper exam is likely to ask
> - **Predict the output** of short programs: integer division and casts (`7 / 2`, `(x + y) / n`, `static_cast<double>`), conversions (`static_cast<int>(3.9)`) (S15–S17, S41).
> - **Signed vs unsigned overflow**: undefined vs wrap-around; `-1 < 1u` (S19–S21).
> - **Write an overflow guard** for `x + y` and explain why it works (S22–S23, S39).
> - **Binary conversion** and `&`, `|` on small values (S24–S25).
> - **Why `0.1 + 0.2 != 0.3`** and why comparisons need a tolerance (S26–S29).
> - **Classify faults**: compile error, wrong answer, undefined behaviour, input failure (S8, S32).
> - **Design boundary tests** for a small program (S14, S33).

## Common misconceptions and important distinctions

- **"It compiled, so it is correct."** Compiling only checks grammar; logic errors and undefined behaviour remain (S8).
- **"An uninitialized `int` is 0."** Reading it is undefined behaviour (S10).
- **"Storing in a `double` keeps the fraction."** `double b = (x + y) / n;` with `int` operands is already truncated before it is stored (S16, S41).
- **"Overflow wraps around."** Only for `unsigned`. For signed types it is undefined behaviour (S19–S20).
- **"−1 < 1u is true."** In C++ it is false, because −1 is converted to a huge unsigned value (S21).
- **"`0.1 + 0.2 == 0.3`."** False; use a tolerance (S26, S29).
- **"`s.size()` counts letters."** It counts bytes; "á" is 2 bytes in UTF-8 (S30).

## Summary

| Idea | Code or rule | Slides |
| --- | --- | --- |
| Program model | `main` is the entry point; statements run in order | S6–S7 |
| Three kinds of fault | syntax, logic, undefined behaviour | S8 |
| Types | `int` exact integers; `double` approximate reals; `bool`; `char` | S9 |
| Initialize before reading | `int score = 10;` | S10 |
| Choose types by meaning | counts → `int`; measurements → `double`; money → integer cents | S11 |
| Check input | `if (std::cin >> age)` | S12 |
| Integer division | `7 / 2` = 3; cast first for 3.5 | S15–S16, S41 |
| Conversions | `double` → `int` truncates; braces reject narrowing | S17, S31 |
| Limits | `std::numeric_limits<int>::max()` | S18 |
| Overflow | signed: undefined; unsigned: wraps modulo $2^N$ | S19–S20 |
| Mixed signedness | `-1 < 1u` is false; use `std::cmp_less` | S21 |
| Guard before computing | `x <= max - y` | S22–S23, S39 |
| Binary and bits | 13 = `1101₂`; `&`, `\|` | S24–S25 |
| Floating point | approximate; spacing grows with size; use a tolerance | S26–S29, S3 |
| Text | UTF-8 letters may take several bytes | S30 |
| Testing | ordinary, zero, endpoints, negative, just beyond the limit | S33 |

## Key terms

| Term | Meaning in plain words |
| --- | --- |
| **entry point** | where a program starts running: `main` |
| **undefined behaviour** | a situation where C++ promises no particular result |
| **initialization** | giving an object its first value |
| **assignment** | changing the value of an existing object |
| **integer division** | division of two integers that throws away the fraction |
| **cast** (`static_cast`) | an explicit conversion from one type to another |
| **narrowing** | a conversion to a type that cannot hold every value of the original |
| **overflow** | a result too large (or small) for its type |
| **wrap around** | going past the maximum and starting again from 0 (unsigned types) |
| **precondition** | something that must be true before an operation is safe |
| **floating-point** | the approximate representation of real numbers (`float`, `double`) |
| **tolerance** | how far apart two numbers may be and still count as equal |
| **UTF-8** | the common text encoding, using 1 to 4 bytes per character |
| **sanitizer** | a compiler option that checks for some errors while the program runs |
| **boundary test** | a test at or just beyond the edge of the allowed inputs |

## Review questions

1. What is the difference between initialization and assignment? Why must a value be initialized before it is read?
2. Why might integer cents be better than a `double` price for an exact total?
3. Give the values of `7 / 2`, `static_cast<double>(7) / 2` and `7 % 2`.
4. With `int x = 4, y = 7, n = 2;`, what are `x + y / n` and `(x + y) / n`?
5. What happens on signed overflow? On unsigned overflow?
6. Why does `(-1 < 1u)` evaluate to false?
7. Write the guard that makes `x + y` safe for nonnegative `int` values, and explain why it works.
8. Convert 19 to binary. What is `0b1010u | 0b1100u` in decimal?
9. Why is `0.1 + 0.2 == 0.3` false? Why is one fixed absolute tolerance not enough?
10. Explain why `x + 1.0 == x` is true when `x` is $2^{53}$.
11. What does `std::string("á").size()` return, and why?

> [!question]- Short answers
> 1. Initialization gives the first value; assignment changes an existing value. Reading an uninitialized value is undefined behaviour (S10).
> 2. Integer addition is exact; `double` cannot store values like 1.99 exactly, so errors accumulate (S11, S26).
> 3. 3, 3.5, 1 (S15).
> 4. 7 and 5 (S16).
> 5. Signed: undefined behaviour, no promised result. Unsigned: wraps around modulo $2^N$ (S19–S20).
> 6. −1 is converted to `unsigned`, becoming 4 294 967 295 (with 32 bits), which is not less than 1 (S21).
> 7. `if (x >= 0 && y >= 0 && x <= std::numeric_limits<int>::max() - y)`. Then x + y ≤ max and x + y ≥ 0, so the sum fits; `max - y` cannot overflow because y ≥ 0 (S22, S39).
> 8. `10011₂`; 14 (S24–S25).
> 9. 0.1 and 0.2 have no exact binary form, so the sum is 0.30000000000000004 (S26). The gap between doubles grows with their size, so a tolerance that suits values near 1 is far too small near $10^{16}$ (S27, S29).
> 10. Above $2^{53}$ neighbouring doubles are 2 apart; $2^{53} + 1$ is not representable and rounds back to $2^{53}$ (S3, S27).
> 11. 2, because `size()` counts bytes and "á" takes two bytes in UTF-8 (S30).

## References

- Topic slides: `Programming: topic 1, updated (local source)` (*Topic 1 · Values, types, input, and representation*, slides 1–44), Programming & Algorithmic Thinking Introduction to Computer Science (course material, not published).
- Programming & Algorithmic Thinking syllabus: `Programming & Algorithmic Thinking syllabus (local source)`, §5 teaching plan.
- Stephen Prata, *C++ Primer Plus*, chapters 2–3.
- Walter Savitch, *Absolute C++*, 6th ed., chapters 1–2.

Previous: [[Library/programming-and-algorithms/cpp-overview-and-basics|Lecture 1.3]] · Next: [[Library/programming-and-algorithms/io-formatting-and-text-files|Lecture 2.1]] · Course: [[Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
