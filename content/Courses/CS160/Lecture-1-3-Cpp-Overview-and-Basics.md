---
title: "Lecture 1.3 — C++ Overview, Variables, Data Types, and Basic I/O"
note_id: cs160-lecture-1-3
lang: en
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "1.3"
order: 13
sources:
  - "CS160_Week2.pdf (slides 1–24)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Stephen Prata, C++ Primer Plus, Chapters 2–3; Walter Savitch, Absolute C++, 6th ed., Chapters 1–2"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs160, cpp, basics, lecture]
publish: true
---

> [!info] How to read this note
> **Source.** Lecture slides `CS160_Week2.pdf` (*Week 2a: C++ Overview & Basic*). A reference such as **(S12)** points to slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture content with slide references. Blocks titled **Supplementary** add explanations, worked solutions, and runnable code that are not on the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Prerequisite.** [[Courses/CS160/Lecture-1-2-Programming-Concepts-and-Data-Representation|Lecture 1.2]]: problem solving, algorithms, binary representation, and integer/character data encoding in memory.

## Overview

This lecture corresponds to the programming-with-C++ part of Topic 1 in the course syllabus (§5, inferred from the deck title *Week 2a: C++ Overview & Basic*). Moving from general programming concepts and binary data representation in Lecture 1.2 into concrete C++ code, it covers three parts outlined on the agenda **(S1–S2)**:

1. **C/C++ overview** — historical lineage, program structure, statements, comments, standard libraries, and preprocessor directives.
2. **C++ basics** — variable definitions, primitive data types and their byte sizes/ranges, identifier naming rules, assignments, expressions, operators, and precedence.
3. **Input and output** — stream output with `std::cout` and stream input with `std::cin`, culminating in two applied programming exercises.

**Learning objectives.** After this lecture you should be able to:

- explain the relationship between C and C++ and describe the parts of a basic C++ program;
- distinguish statements, blocks, compound statements, preprocessor directives, and comments;
- choose appropriate C++ primitive data types (`short`, `int`, `long long`, `unsigned`, `float`, `double`, `char`, `bool`) based on memory size and value range, and write valid, meaningful variable names;
- perform basic standard input/output using `std::cin >>` and `std::cout <<`;
- construct C++ expressions using arithmetic, comparison, logical, bitwise, increment/decrement, ternary, and assignment operators according to operator precedence;
- design and trace simple sequential C++ programs for unit conversion, time intervals, and loan payments.

## 1. C and C++ overview

### 1.1 History and standardization

The slides introduce C and C++ side by side **(S3)**:

- **C (1972)** — developed by **Dennis Ritchie** and **Brian Kernighan**; designed to be simple and minimal, with fast, low-level memory access; originally used to write the **UNIX** operating system; standardized from **C89** through **C23**.
- **C++ (1983)** — created by **Bjarne Stroustrup**; adds **object-oriented programming** on top of C while remaining **mostly compatible with C**; standardized from **C++98** through **C++23**.

> [!note] Supplementary — C compatibility and modern standards
> Because C++ inherits C's syntax, primitive types, and control-flow constructs, valid C idioms (such as `/* ... */` comments and C math functions) appear throughout introductory C++ programs. However, C++ is a distinct language with stricter type checking, native `bool`, namespaces (`std::`), and stream I/O (`<iostream>`).

### 1.2 Program structure, statements, and comments

**Program structure (S4).** A typical multi-part C++ source file is organized into header inclusions, global declarations/prototypes, the `main()` function, and supporting function implementations:

| Source code | Description |
| --- | --- |
| `#include <iostream>`<br>`#include <math>` | Adding libraries to the program |
| `int inches, mm;`<br>`void calculateSum();` | Global variables<br>Function declaration/prototype |
| `int main() { ... }` | The main program |
| `void calculateSum() { ... }` | Function implementation |

> [!note] Supplementary — header name and `return 0;` in `main()`
> Slide 4 writes `#include <math>` to illustrate including a math library; in standard C++, the math header is `<cmath>` (or the C compatibility header `<math.h>`). Also, while `int main() { }` is valid in C++ because reaching the closing brace of `main` implicitly returns `0`, writing `return 0;` explicitly is common practice to signal successful termination to the operating system.

**Statements and blocks (S5).**

- A **statement** is a single command to perform a task and ends with a semi-colon `;`.
- The compiler ignores extra spaces and blank lines.
- A **block of statements** is a sequence of related statements enclosed in curly braces `{` and `}`.
- A **compound statement** contains nested statements or blocks; `main()` itself is a compound statement.

**Comments (S6).** Comments are explanations or notes placed anywhere in the program; the compiler ignores them completely:

- **C-style comment:** enclosed in `/* ... */`.
- **C++-style comment:** supports `/* ... */` as well as single-line comments starting with `//`.

```cpp
// =========================================
//   CS160 Programming Assignment #0
//   Purpose of this program is to convert
//   inches entered in by the user into
//   millimeters and display the results
// =========================================
```

### 1.3 Standard libraries and C math functions

The lecture emphasizes the **KISS principle** (*Keep It Simple and Stupid*) and reusing standard libraries via `#include <library name>` **(S7)**. Slide 7 compares classic C headers with modern C++ headers:

| C libraries | Utilities | C++ libraries |
| --- | --- | --- |
| `<stdio.h>` | Input and output streams. | `<iostream>`, `<fstream>` |
| `<math.h>` | Math computations and functions. | — |
| `<string.h>` | String manipulations. | `<string>`, `<algorithm>` |
| `<stdlib.h>` | Memory management, random numbers. | `<vector>`, `<memory>` |
| `<time.h>` | Time operations. | `<chrono>` |
| `<ctype.h>` | Character checks and conversions. | — |
| `<float.h>` | Floating-point numbers. | `<limits>` |
| `<stdbool.h>` | Boolean type. | — |

> [!note] Supplementary — C++ equivalents for blank cells in Slide 7
> Where the C++ column is left blank on Slide 7, C++ provides `<cmath>` for `<math.h>` and `<cctype>` for `<ctype.h>` (wrapping C's functions inside namespace `std`), while `bool` is a built-in keyword in C++ so no header corresponding to `<stdbool.h>` is needed.

**The math library from C language (S8).** Slide 8 lists common mathematical functions and usage examples:

| Functions | Descriptions | Examples |
| --- | --- | --- |
| `sin`, `cos`, `tan`, `atan` | Trigonometry | `float x = sin(30 * 3.14 / 180);` |
| `log`, `log10`, `exp` | Logarithm | `float y = log(exp(5.0));` |
| `sqrt`, `cbrt` | Square/cube root | `float z = sqrt(2.0);` |
| `pow` | Exponentiation | `float a = pow(2.0, 5);` |
| `floor`, `ceil`, `round` | Round | `float b = ceil(2.4);` |
| `abs`, `fabs` | Absolute | `float c = fabs(a);` |

> [!note] Supplementary — math library details
> - Trigonometric functions expect angles in **radians**, which is why Slide 8 converts $30^\circ$ via `30 * 3.14 / 180`.
> - `log` computes the **natural logarithm** ($\ln$), whereas `log10` computes $\log_{10}$; thus `log(exp(5.0))` evaluates to `5.0`.
> - In `<cmath>`, `std::abs` is overloaded for both integers and floating-point numbers, whereas in C `<math.h>`, `abs` was for `int` and `fabs` for floating-point values.

### 1.4 Minimal C++ program, preprocessor directives, and comments

Slide 9 presents the minimal skeleton of a C++ program **(S9)**:

```cpp
#include <iostream>
// CS160 programming week 2
// Showing how to program in C++
int main()
{
}
```

**Preprocessor directives (S10).** The line `#include <iostream>` is a **preprocessor directive**. Before actual compilation begins, `#include` copies the contents of the named header file (`iostream`) so the program behaves as if that file were typed at the top of the source file. Including `<iostream>` enables input from the keyboard (**standard in**) and output to the screen (**standard out**).

> [!note] Supplementary — where the preprocessor fits in the build pipeline
> Preprocessor directives start with `#` and do not end with `;`. The build pipeline runs in three logical stages before execution:
>
> ```mermaid
> flowchart LR
>     A["Source (.cpp) + Headers"] --> B["Preprocessor (#include)"]
>     B --> C["Compiler (syntax & type checks)"]
>     C --> D["Object code (.o)"]
>     D --> E["Linker (standard libraries)"]
>     E --> F["Executable program"]
> ```

**Inline vs. block comments (S11).** Returning to the skeleton on Slide 9:

- Lines beginning with `//` are **in-line comments**: once `//` is encountered, the remainder of that line is treated as documentation.
- Multi-line (block) comments use `/* ... */`:

```cpp
/* CS160 programming week 2
   Showing how to program in C++ */
```

## 2. Variables, data types, and naming rules

### 2.1 Variable definitions

Slide 12 introduces a variable definition example and four guiding questions, which Slide 13 begins answering **(S12–S13)**:

```cpp
//Define variables
float inches, //to save # inches
      mm;     //to save the result
```

- **What are variables?** Variables **allocate memory to store data** **(S13)**.
- **How are they defined?** Using the syntax `data_type variable_name;` **(S13)** (multiple variables of the same type can be separated by commas as in `float inches, mm;`).
- **What is a data type and why is it important?** **(S12–S13)**
- **What kind of variable names can we use?** **(S12–S13)**

> [!note] Supplementary — answering "What is a data type and why is it important?"
> Remember from Lecture 1.2 that memory holds raw sequences of bits. A **data type** tells the compiler three things:
> 1. **How many bytes** of memory to reserve for the variable (e.g., 4 bytes for `int` vs. 8 bytes for `double`).
> 2. **How to interpret those bits** (two's complement integer, IEEE 754 floating-point number, ASCII character, or Boolean truth value).
> 3. **Which operations are permitted** on the variable (for instance, `%` is allowed on integers, not on `float` or `double`).

### 2.2 Basic data types

Slide 14 summarizes the fundamental C++ data types, their typical sizes, and their value ranges **(S14)**:

| Data types | Descriptions | Size | Range |
| --- | --- | --- | --- |
| `int`, `long`<br>`unsigned int` | Integers<br>(normal size) | 4 bytes | `-2147483648.. 2147483647`<br>`0.. 4,294,967,295` |
| `long long`<br>`unsigned long long` | Integers<br>(large size) | 8 bytes | `–9,223,372,036,854,775,808.. 9,223,372,036,854,775,807`<br>`0..18,446,744,073,709,551,615` |
| `short`<br>`unsigned short` | Integers<br>(small size) | 2 bytes | `-32768..32767` |
| `float` | Real numbers<br>(single precision) | 4 bytes | $\pm 3.4 \times 10^{38}$ (7 digits) |
| `double` | Real numbers<br>(double precision) | 8 bytes | $\pm 1.7 \times 10^{308}$ (15 digits) |
| `char` | Character | 1 byte | `-128..127` |
| `bool` (C++) | Logic | 1 byte | `true`, `false` |

> [!note] Supplementary — exact range formulas, `unsigned short`, and platform notes
> - **Integer range formulas.** For an $n$-bit ($n = 8 \times \text{bytes}$) two's complement signed integer, the range is $[-2^{n-1},\; 2^{n-1} - 1]$; for an $n$-bit unsigned integer, the range is $[0,\; 2^n - 1]$. Thus `unsigned short` (2 bytes = 16 bits) has range `0..65535` (omitted in the Slide 14 cell for `short` / `unsigned short`).
> - **Floating-point notation on Slide 14.** Slide 14 prints `3.4E +- 10^38` and `1.7E +- 10^308`; mathematically these mean $\pm 3.4 \times 10^{38}$ and $\pm 1.7 \times 10^{308}$ (around 7 and 15 significant decimal digits of precision, respectively).
> - **Platform-dependent sizes.** The C++ standard guarantees minimum widths (`short` $\ge 16$ bits, `int` $\ge 16$ bits, `long` $\ge 32$ bits, `long long` $\ge 64$ bits), not fixed sizes. On 64-bit Windows (LLP64) `long` is 4 bytes, whereas on 64-bit Linux/macOS (LP64) `long` is 8 bytes; `sizeof(T)` returns the exact size in bytes on your compiler.
> - **Signed overflow vs. unsigned wrap-around.** Exceeding `unsigned int` wraps modulo $2^{32}$ in C++, whereas signed integer overflow (`int` exceeding `2147483647`) is **undefined behavior** in C++.

### 2.3 Variable naming rules

Slide 15 lists the rules and best practices for identifier names **(S15)**:

- **Allowed characters:** uppercase letters `A–Z`, lowercase letters `a–z`, digits `0–9`, and underscore `_`.
- **Starting character:** must start with a letter (or underscore, as in `_letter_123` on the slide); **the first character cannot be a digit**.
- **Avoid language keywords:**
  - From C: `int`, `float`, `char`, `void`, `if`, `else`, `while`, `do`, `return`, ...
  - From C++: `bool`, `true`, `false`, `new`, `delete`, `class`, ...
- **Should be meaningful:** choose descriptive names rather than single letters.

Examples from Slide 15 **(S15)**:

```cpp
int a, b;                    // Valid, not meaningful
float inches, milimeters;    // Valid, meaningful
char _letter_123;            // Valid, meaningful
int 123num, new;             // Invalid
```

> [!note] Supplementary — case sensitivity and leading underscores
> - C++ identifiers are **case-sensitive**: `inches`, `Inches`, and `INCHES` are three distinct names.
> - Although names beginning with `_` (such as `_letter_123`) are syntactically legal, C++ reserves identifiers starting with `__` or `_` followed by an uppercase letter (e.g., `_Value`) for the compiler and standard library. Starting normal variable names with a lowercase letter avoids accidental collisions.

## 3. Basic input and output

### 3.1 Displaying output with `std::cout`

Slide 16 introduces standard output **(S16)**:

```cpp
std::cout << "Message" << endl;
```

- `cout` is pronounced **"see out"**.
- `<<` is the **insertion operator**.
- Think of `<<` as an arrow pointing toward the destination: the message on the right is sent to the **output device** on the left:

```text
output_device  <---  message in double quotes
```

> [!note] Supplementary — compiling `endl` and comparing `std::endl` vs. `'\n'`
> In Slide 16's snippet, `endl` needs the `std::` prefix (`std::endl`) unless `using namespace std;` or `using std::endl;` has been declared. Both `std::endl` and `'\n'` start a new line, but `std::endl` also **flushes** the output buffer immediately; in tight loops printing thousands of lines, `'\n'` is noticeably faster.

### 3.2 Receiving input with `std::cin`

Slide 17 introduces standard input **(S17)**:

```cpp
std::cin >> inches;    //read the # inches
```

- `cin` is pronounced **"see in"**.
- `>>` is the **extraction operator**.
- Think of `>>` as an arrow showing data flowing from the **input device** on the left into the **variable in memory** on the right:

```text
input_device  --->  variable_name
```

> [!example] Supplementary — complete inches-to-millimeters program
> Combining the comment block (S6), program skeleton (S9), variable definition (S12), output (S16), input (S17), and assignment (S18) gives a complete compilable C++ program. Replacing interactive `std::cin >> inches;` with a fixed test value `10.0` (or feeding `10` via standard input) outputs `10 in = 254 mm`:
>
> ```cpp
> #include <iostream>
>
> int main() {
>     double inches = 10.0; // For interactive input: std::cin >> inches;
>     double mm = 25.4 * inches;
>     std::cout << inches << " in = " << mm << " mm" << std::endl;
>     return 0;
> }
> ```

## 4. Assignments, expressions, and operators

### 4.1 Assignment operation

Slide 18 demonstrates the assignment statement **(S18)**:

```cpp
//Step #3 Convert inches to millimeters
mm = 25.4 * inches;
```

- **Multiplication requires the asterisk `*`** — unlike algebra, multiplication cannot be omitted (`3x` must be written as `3 * x` in C++).
- **`=` is the assignment operator** (not mathematical equality): it evaluates the expression on the right-hand side and stores the resulting value into the memory location of the variable on the left-hand side.

### 4.2 Expressions

An **expression** is a finite sequence of **operators** and **operands**, such as `a * (b - d) / (c + e)` **(S19)**:

- **Operand:** a variable or a constant.
- **Operator arity:**
  - **Unary:** `<operator> a` $\to$ `!a`, `~b`, `++c`.
  - **Binary:** `a <operator> b` $\to$ `a + b`, `x >= y`.
  - **Ternary condition:** `<condition> ? <true value> : <false value>`.
- Every expression evaluates to a resulting ("residue") value **(S19)**.

### 4.3 Basic operations

Slides 20–21 group C++'s core operators by category **(S20–S21)**:

- **Arithmetic (S20):** `+`, `-`, `*`, `/`, `%`.
  - Division `/` depends on its operands: integer division truncates when both operands are integers, whereas floating-point division preserves the fractional part if at least one operand is floating-point.
  - Modulo `%` (remainder) works on **integers only**.
- **Comparisons (S20):** `>`, `<`, `>=`, `<=`, `==`, `!=`.
- **Logic (S20):** `!` (not), `&&` (and), `||` (or).
- **Bitwise (S21):** `&` (and), `|` (or), `^` (xor), `~` (complement), `<<` (left shift), `>>` (right shift).
- **Increment / decrement (S21):** `++`, `--`, in both **prefix form** (`++x`) and **postfix form** (`x++`).
- **Assignment (S21):** `=`, and **compound assignment** operators `+=`, `-=`, `*=`, `/=` (and similarly `%=`).

> [!note] Supplementary — key operator behaviors in C++
> - **Integer vs. floating-point `/`:** `7 / 2` evaluates to `3`, and `7 % 2` evaluates to `1`, whereas `7.0 / 2` evaluates to `3.5`. With negative integers in C++11 and later, `/` truncates toward zero (so `-7 / 2 == -3` and `-7 % 2 == -1`, preserving `(a / b) * b + (a % b) == a`).
> - **Prefix `++x` vs. postfix `x++`:** Prefix `++x` increments `x` first and evaluates to the **new** value; postfix `x++` evaluates to the **old** value of `x` and then increments `x`.
> - **Logical `&&`, `||` vs. bitwise `&`, `|`:** Logical operators treat `0` as `false` and any nonzero value as `true`, return a `bool`, and **short-circuit** (stop evaluating if the left operand already determines the result). Bitwise operators operate bit-by-bit on integer representations and do not short-circuit.

### 4.4 Operator precedence

Slide 22 gives a 10-level precedence order from highest (1) to lowest (10) for evaluating expressions **(S22)**:

| Order | Descriptions | Operators |
| --- | --- | --- |
| 1 | Unary arithmetic | `++`, `--`, `+`, `-` |
| 2 | Unary logic | `!`, `~` |
| 3 | Binary arithmetic | `*`, `/`, `%` |
| 4 | Binary arithmetic | `+`, `-` |
| 5 | Binary bitwise shift | `<<`, `>>` |
| 6 | Binary comparisons | `>`, `<`, `==`, `!=` |
| 7 | Binary bitwise logic | `&`, `^`, `|` |
| 8 | Binary logic | `&&`, `||` |
| 9 | Ternary condition | `? :` |
| 10 | Assignments | `=`, `+=`, `-=`, ... |

> [!note] Supplementary — standard C++ refinements to the simplified table
> Slide 22 condenses the C++ operator table into 10 easy-to-remember tiers. When writing tricky expressions, keep these standard C++ details in mind:
> - **Postfix vs. prefix `++`/`--`:** Postfix `x++`/`x--` actually binds tighter than prefix `++x`/`--x` and unary `+`/`-`/`!`/`~` (which share one unary tier in standard C++).
> - **Comparisons and bitwise/logical tiers:** Standard C++ places `<, <=, >, >=` just above `==, !=`; separates `&`, then `^`, then `|`; and places `&&` above `||`.
> - **Associativity:** Most binary operators (arithmetic, shift, comparisons, bitwise, logical) associate **left-to-right** (`a - b - c` is `(a - b) - c`), while unary operators, `? :`, and assignments associate **right-to-left** (`a = b = 5` sets `b = 5` then `a = b`).
> - **Best practice:** Use parentheses `(...)` whenever mixing bitwise, comparison, and logical operators so intent is unmistakable.

## 5. In-lecture exercises

### 5.1 Exercise 1 — Distance between two timepoints

**Problem (S23).** Write a C++ program to compute the distance in seconds between two timepoints of a day, where each timepoint is defined as `hour:minute:second`.

> [!example]- Supplementary — worked algorithm and C++ solution (Exercise 1)
> **Idea.** Convert each timepoint $(h, m, s)$ into total seconds since `00:00:00`:
>
> $$
> t = 3600h + 60m + s
> $$
>
> Then the distance in seconds is $|t_2 - t_1|$ using `std::abs` from `<cmath>`, so the answer is non-negative regardless of which timepoint comes first.
>
> **C++ implementation (verified with `g++ -std=c++17`, sample `08:30:15` and `10:15:05`):**
>
> ```cpp
> #include <cmath>
> #include <iostream>
>
> int main() {
>     int h1 = 8, m1 = 30, s1 = 15;
>     int h2 = 10, m2 = 15, s2 = 5;
>     // For interactive input: std::cin >> h1 >> m1 >> s1 >> h2 >> m2 >> s2;
>     int total1 = h1 * 3600 + m1 * 60 + s1;
>     int total2 = h2 * 3600 + m2 * 60 + s2;
>     int diff = std::abs(total2 - total1);
>     std::cout << "Distance in seconds: " << diff << std::endl;
>     return 0;
> }
> ```
>
> Output: `Distance in seconds: 6290` (since $(10 \cdot 3600 + 15 \cdot 60 + 5) - (8 \cdot 3600 + 30 \cdot 60 + 15) = 36905 - 30615 = 6290$ seconds).

### 5.2 Exercise 2 — Loan Interest Calculator

**Problem (S24).** Write an algorithm and implement it in C++ to build a **Loan Interest Calculator**: given the loan amount, the annual interest rate, and the number of months to borrow money from a bank, calculate and print how much money you must pay per month if each month you pay evenly.

> [!example]- Supplementary — worked algorithm and C++ solution (Exercise 2)
> **Two common interpretations.** Banking problems usually mean **amortized equal monthly payments** (compounded monthly), though introductory exercises sometimes use **flat (simple) interest**:
>
> 1. **Standard amortized loan payment:** let principal be $P$, monthly interest rate $r = \frac{\text{annual\_rate\_pct}}{100 \times 12}$, and number of months $n$. If $r = 0$, the payment is $P / n$; otherwise:
>
> $$
> M = P \cdot \frac{r(1 + r)^n}{(1 + r)^n - 1}
> $$
>
> 2. **Flat (simple) interest:** total repayment is $P \left(1 + \frac{\text{annual\_rate\_pct}}{100} \cdot \frac{n}{12}\right)$, divided evenly by $n$.
>
> **Algorithm:**
> 1. Read `principal`, `annual_rate_pct`, and `months`.
> 2. Compute `r = (annual_rate_pct / 100.0) / 12.0`.
> 3. Use `std::pow(1.0 + r, months)` from `<cmath>` to compute $M$ (handling `r == 0.0` separately).
> 4. Print the monthly payment formatted to two decimal places.
>
> **C++ implementation (verified with `g++ -std=c++17` for $P = 10000$, $12\%$ annual rate, $12$ months):**
>
> ```cpp
> #include <cmath>
> #include <iomanip>
> #include <iostream>
>
> int main() {
>     double principal = 10000.0;
>     double annual_rate_pct = 12.0; // 12% per year
>     int months = 12;
>
>     double r = (annual_rate_pct / 100.0) / 12.0; // monthly rate
>     double monthly_amortized = 0.0;
>     if (r == 0.0) {
>         monthly_amortized = principal / months;
>     } else {
>         double factor = std::pow(1.0 + r, months);
>         monthly_amortized = principal * (r * factor) / (factor - 1.0);
>     }
>
>     // Flat (simple) interest model
>     double total_simple = principal * (1.0 + (annual_rate_pct / 100.0) * (months / 12.0));
>     double monthly_simple = total_simple / months;
>
>     std::cout << std::fixed << std::setprecision(2);
>     std::cout << "Monthly (amortized): " << monthly_amortized << "\n";
>     std::cout << "Monthly (simple):    " << monthly_simple << "\n";
>     return 0;
> }
> ```
>
> Output: `Monthly (amortized): 888.49` and `Monthly (simple):    933.33`.

## 6. Supplementary — C++ verification and Python simulation

> [!note] Supplementary — verifying data type sizes, operators, and wrap-around
> The C++ program below verifies `sizeof`, `std::numeric_limits`, integer vs. floating-point division, prefix vs. postfix `++`, and operator precedence (`g++ -std=c++17`):
>
> ```cpp
> #include <iostream>
> #include <limits>
>
> int main() {
>     std::cout << "sizeof(short)=" << sizeof(short)
>               << ", sizeof(int)=" << sizeof(int)
>               << ", sizeof(long long)=" << sizeof(long long) << "\n";
>     std::cout << "sizeof(float)=" << sizeof(float)
>               << ", sizeof(double)=" << sizeof(double)
>               << ", sizeof(char)=" << sizeof(char)
>               << ", sizeof(bool)=" << sizeof(bool) << "\n";
>     std::cout << "int range: " << std::numeric_limits<int>::min()
>               << " .. " << std::numeric_limits<int>::max() << "\n";
>
>     // Integer vs. floating-point division
>     std::cout << "7 / 2 = " << (7 / 2) << ", 7 % 2 = " << (7 % 2)
>               << ", 7.0 / 2 = " << (7.0 / 2) << "\n";
>
>     // Prefix vs. postfix increment
>     int a = 5, b = 5;
>     int p = ++a; // a becomes 6, then p = 6
>     int q = b++; // q = 5, then b becomes 6
>     std::cout << "prefix: p=" << p << ", a=" << a
>               << " | postfix: q=" << q << ", b=" << b << "\n";
>
>     // Precedence: * before +
>     std::cout << "2 + 3 * 4 = " << (2 + 3 * 4)
>               << ", (2 + 3) * 4 = " << ((2 + 3) * 4) << "\n";
>     return 0;
> }
> ```
>
> Because Python integers have arbitrary precision and Python's `//` uses floor division rather than truncation toward zero, the stdlib-only Python script below explicitly simulates fixed-width integer ranges/wrap-around, C++ integer division, and Slide 22's operator precedence:

```python
def int_range(bits, signed=True):
    if signed:
        return -(1 << (bits - 1)), (1 << (bits - 1)) - 1
    return 0, (1 << bits) - 1


def wrap_unsigned(val, bits):
    return val & ((1 << bits) - 1)


def wrap_signed(val, bits):
    u = wrap_unsigned(val, bits)
    sign_bit = 1 << (bits - 1)
    return u - (1 << bits) if (u & sign_bit) else u


def cpp_int_div(a, b):
    q = int(a / b)  # truncates toward zero in C++11+
    r = a - q * b   # satisfies (a / b) * b + a % b == a
    return q, r


for bits in (16, 32, 64):
    s_lo, s_hi = int_range(bits, signed=True)
    u_lo, u_hi = int_range(bits, signed=False)
    print(f"{bits}-bit signed: [{s_lo}, {s_hi}] | unsigned: [{u_lo}, {u_hi}]")

print("32-bit unsigned wrap 4294967295 + 1 ->", wrap_unsigned(4294967295 + 1, 32))
print("32-bit two's-complement wrap 2147483647 + 1 ->", wrap_signed(2147483647 + 1, 32))

for a, b in ((7, 2), (-7, 2), (7, -2)):
    q, r = cpp_int_div(a, b)
    print(f"C++ {a}/{b}={q}, {a}%{b}={r} | Python {a}//{b}={a//b}, {a}%{b}={a%b} | float={a/b}")

# Precedence check matching Slide 22: * before +, + before <<, << before <, < before &&
expr_val = (2 + 3 * 4) << 1
cmp_val = (1 + 2 < 4) and (5 > 3)
print("2 + 3 * 4 << 1 =", expr_val, "| 1 + 2 < 4 && 5 > 3 =", cmp_val)
# 16-bit signed: [-32768, 32767] | unsigned: [0, 65535]
# 32-bit signed: [-2147483648, 2147483647] | unsigned: [0, 4294967295]
# 64-bit signed: [-9223372036854775808, 9223372036854775807] | unsigned: [0, 18446744073709551615]
# 32-bit unsigned wrap 4294967295 + 1 -> 0
# 32-bit two's-complement wrap 2147483647 + 1 -> -2147483648
# C++ 7/2=3, 7%2=1 | Python 7//2=3, 7%2=1 | float=3.5
# C++ -7/2=-3, -7%2=-1 | Python -7//2=-4, -7%2=1 | float=-3.5
# C++ 7/-2=-3, 7%-2=1 | Python 7//-2=-4, 7%-2=-1 | float=-3.5
# 2 + 3 * 4 << 1 = 28 | 1 + 2 < 4 && 5 > 3 = True
```

## Common misconceptions and important distinctions

- **`=` vs. `==`.** `=` is assignment (copying the right-hand value into the left-hand variable), whereas `==` is equality comparison. Writing `if (x = 5)` assigns `5` rather than comparing!
- **Integer division `/` vs. floating-point division.** `5 / 2` in C++ is `2`, not `2.5`, because both operands are `int`. At least one operand must be floating-point (e.g., `5.0 / 2` or `static_cast<double>(a) / b`). Also, `%` is only valid for integer types.
- **Logical `&&`, `||`, `!` vs. bitwise `&`, `|`, `~`.** `5 && 2` evaluates to `true` (`1`), whereas `5 & 2` computes `0101 & 0010 = 0000` (`0`).
- **Direction of `<<` and `>>`.** In I/O, `std::cout << x` inserts `x` into the output stream (right-to-left data flow) and `std::cin >> x` extracts from the input stream into `x` (left-to-right data flow). When applied to integers, `<<` and `>>` mean bitwise left and right shift.
- **Prefix `++x` vs. postfix `x++`.** Both add `1` to `x`, but `++x` yields the updated value while `x++` yields the original value before incrementing.
- **Forgetting `std::` or `#include`.** Using `cout`, `cin`, `endl`, or `sqrt` without `std::` (or `using namespace std;`) or without including `<iostream>` / `<cmath>` causes compile errors.
- **Implicit multiplication.** Writing `3x` or `2(a + b)` is a syntax error in C++; always write `3 * x` and `2 * (a + b)`.

## Summary

- **C (1972)** and **C++ (1983)** share syntax, low-level efficiency, and standard-library conventions; C++ adds OOP, stream I/O (`<iostream>`), `bool`, and modern headers.
- A C++ program is built from `#include` preprocessor directives, declarations, `main()`, statements ending with `;`, `{ ... }` blocks, and `//` or `/* ... */` comments.
- Variables allocate typed memory (`short`, `int`, `long long`, `unsigned`, `float`, `double`, `char`, `bool`); identifier names use letters, digits, and `_`, cannot begin with a digit, and cannot be keywords.
- Standard output uses `std::cout << ...;` (insertion) and standard input uses `std::cin >> ...;` (extraction).
- Expressions combine operands and operators (unary, binary, ternary) across arithmetic, comparison, logical, bitwise, increment/decrement, and assignment categories, governed by operator precedence.

## Review questions

1. Who created C and C++, in which years, and what major paradigm did C++ add to C?
2. Why does `#include <iostream>` not end with a semicolon `;`, and what does the preprocessor do with it?
3. How many bytes do `short`, `int`, `long long`, `float`, `double`, `char`, and `bool` typically occupy on Slide 14, and what are the signed ranges of `short` and `int`?
4. Which of the following variable names are valid, invalid, or valid-but-poor in C++, and why: `total_mm`, `2ndValue`, `class`, `_count`, `x`?
5. What is the difference between `<<` in `std::cout << x` and `>>` in `std::cin >> x`?
6. Evaluate `7 / 2`, `7.0 / 2`, and `7 % 2` in C++. Why is `7.5 % 2` rejected by the compiler?
7. Trace `int x = 5; int y = x++; int z = ++x;` — what are the final values of `x`, `y`, and `z`?
8. Using Slide 22's precedence table, how is `1 + 2 * 3 << 1` parenthesized and evaluated?

> [!question]- Short answers
> 1. C was developed in 1972 by Dennis Ritchie and Brian Kernighan; C++ was created in 1983 by Bjarne Stroustrup, adding object-oriented programming while remaining mostly compatible with C.
> 2. It is a preprocessor directive, not a C++ statement; before compilation, `#include` copies the contents of the `iostream` header into the translation unit.
> 3. `short`: 2 bytes (`-32768..32767`); `int`: 4 bytes (`-2147483648..2147483647`); `long long`: 8 bytes; `float`: 4 bytes; `double`: 8 bytes; `char`: 1 byte; `bool`: 1 byte.
> 4. `total_mm` is valid and meaningful; `2ndValue` is invalid (starts with a digit); `class` is invalid (C++ keyword); `_count` is valid (though leading underscores are discouraged in user code); `x` is valid but not meaningful.
> 5. `<<` is the insertion operator sending data to the output stream (`cout`); `>>` is the extraction operator reading data from the input stream (`cin`) into a variable.
> 6. `7 / 2 == 3`, `7.0 / 2 == 3.5`, and `7 % 2 == 1`. `%` is defined only for integer operands, so `7.5 % 2` is a compile-time error.
> 7. `y` receives `5` (`x` becomes `6`), then `x` becomes `7` and `z` receives `7`. Final values: `x = 7, y = 5, z = 7`.
> 8. `*` (level 3) binds before `+` (level 4), which binds before `<<` (level 5): `((1 + (2 * 3)) << 1) = (7 << 1) = 14`.

## References

- Lecture slides: `CS160_Week2.pdf` (*Week 2a: C++ Overview & Basic*, 10/2025, `dbtien – Introduction to CS`; private course material, not published).
- CS160 syllabus: `APCS_CS160_Course syllabus_2025.pdf`, §5 Teaching plan and §7 References (private).
- Stephen Prata, *C++ Primer Plus*, SAMS (listed in syllabus §7) — Chapters 2–3 cover C++ program structure, `cout`/`cin`, integer/floating-point types, and arithmetic operators.
- Walter Savitch, *Absolute C++*, 6th ed., Addison Wesley (listed in syllabus §7) — Chapters 1–2 cover C++ basics, variables, expressions, and console I/O.

Previous: [[Courses/CS160/Lecture-1-2-Programming-Concepts-and-Data-Representation|Lecture 1.2]] · Course: [[Courses/CS160/index|CS160]]
