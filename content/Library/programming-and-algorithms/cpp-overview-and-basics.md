---
title: Lecture 1.3 — C++ Overview, Variables, Data Types, and Basic I/O
note_id: programming-and-algorithms-cpp-overview-and-basics
lang: en
type: article
order: 13
sources:
  - "Programming: weekly slides 2 (local source) (slides 1–24)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Stephen Prata, C++ Primer Plus, Chapters 2–3; Walter Savitch, Absolute C++, 6th ed., Chapters 1–2
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - programming-and-algorithms
  - cpp
  - basics
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> - **Source.** The lecture slides `Programming: weekly slides 2 (local source)`. **(S12)** means "slide 12".
> - **Lecture vs. extra help.** Normal text explains what the slides say. Boxes titled **Supplementary** are extra help that is not on the slides. Boxes titled **Going further** are optional.
> - **Every program here was compiled and run** with `g++ -std=c++17` on 64-bit Linux; the output shown is the real output.
> - **Status.** Not yet checked line by line against the slides by the site owner.

## Why this lecture matters

In [[Library/programming-and-algorithms/programming-concepts-and-data-representation|Lecture 1.2]] you read a complete program that converts inches to millimetres. This lecture explains **every part of it**: how a C++ program is organized, what a variable and a data type are, how input and output work, and how C++ evaluates calculations. After this lecture you can write small programs of your own.

The lecture in three parts:

1. where C and C++ come from, and how a program is organized (S3–S11);
2. variables, data types and names (S12–S15);
3. input, output, expressions and operators (S16–S24).

**Before you start:** [[Library/programming-and-algorithms/programming-concepts-and-data-representation|Lecture 1.2]], especially the inches-to-millimetres program.

## 1. C, C++ and the shape of a program

### 1.1 A little history

- **C** (1972) was created by Dennis Ritchie and Brian Kernighan. It is simple and minimal, fast, and gives low-level access to memory; it was used to write the UNIX operating system. Its standards run from C89 to C23 (S3).
- **C++** (1983) was created by Bjarne Stroustrup. It adds **object-oriented programming** to C and is mostly compatible with C. Its standards run from C++98 to C++23 (S3).

### 1.2 How a program is organized

A C++ source file is usually laid out like this (S4):

```cpp
#include <iostream>        // adding libraries to the program
#include <cmath>
int inches, mm;            // global variables
void calculateSum();       // function declaration (prototype)
int main()                 // the main program
{
}
void calculateSum()        // function implementation
{
}
```

(The slide writes `#include <math>`; the actual name of the C++ math header is `<cmath>`.) Functions such as `calculateSum` come in Lecture 4; for now, everything goes inside `main`.

**Statements** (S5):

- a **statement** is a single command that performs a task, and it **ends with a semicolon `;`**;
- the compiler **ignores spaces and blank lines**, so you can lay code out to be readable;
- a **block** is a sequence of related statements enclosed in curly braces `{ }`;
- a **compound statement** contains nested statements or blocks; `main()` is one.

**Comments** are explanations anywhere in the program, and the compiler ignores them. The C style is `/* … */`; C++ also allows `//`, which comments out the rest of the line (S6, S11).

### 1.3 Libraries

Follow the **KISS principle**, "Keep It Simple and Stupid": do not rewrite what already exists; use a **library** with `#include <library name>` (S7).

| Purpose | C library | C++ library |
| --- | --- | --- |
| input and output | `<stdio.h>` | `<iostream>`, `<fstream>` |
| math | `<math.h>` | (`<cmath>`) |
| strings | `<string.h>` | `<string>`, `<algorithm>` |
| memory, random numbers | `<stdlib.h>` | `<vector>`, `<memory>` |
| time | `<time.h>` | `<chrono>` |
| character checks | `<ctype.h>` | |
| floating-point limits | `<float.h>` | `<limits>` |

(S7; `<cmath>` added for completeness: it is the C++ name of `<math.h>`.)

The **math library** from C offers, for example (S8):

| Functions | What they do | Example |
| --- | --- | --- |
| `sin`, `cos`, `tan`, `atan` | trigonometry (angles in radians) | `float x = sin(30 * 3.14 / 180);` |
| `log`, `log10`, `exp` | logarithm and exponential | `float y = log(exp(5.0));` |
| `sqrt`, `cbrt` | square root, cube root | `float z = sqrt(2.0);` |
| `pow` | power | `float a = pow(2.0, 5);` |
| `floor`, `ceil`, `round` | rounding down, up, to nearest | `float b = ceil(2.4);` |
| `abs`, `fabs` | absolute value | `float c = fabs(a);` |

> [!example] Supplementary — Run the slide's examples
> ```cpp
> #include <cmath>
> #include <iostream>
> using namespace std;
>
> int main() {
>     float x = sin(30 * 3.14 / 180);   // sine of 30 degrees (3.14 approximates pi)
>     float y = log(exp(5.0));          // log undoes exp
>     float z = sqrt(2.0);
>     float a = pow(2.0, 5);            // 2 to the power 5
>     float b = ceil(2.4);              // round up
>     float c = fabs(-a);               // absolute value
>     cout << x << ' ' << y << ' ' << z << ' ' << a << ' ' << b << ' ' << c << '\n';
>     return 0;
> }
> ```
>
> Output:
>
> ```text
> 0.49977 5 1.41421 32 3 32
> ```
>
> `sin` expects radians, so 30° is converted with `30 * 3.14 / 180`. Because 3.14 is only close to π, the result is 0.49977 rather than exactly 0.5.

### 1.4 The smallest program, line by line

The basic form of a C++ program (S9):

```cpp
#include <iostream>
// Introductory programming example
// Showing how to program in C++
int main()
{
}
```

- `#include <iostream>` is a **preprocessor directive**. `#include` copies the contents of another file (here `iostream`) into your program, as if you had typed it at the beginning. `iostream` lets the program read from the keyboard (**standard in**) and write to the screen (**standard out**) (S10).
- The `//` lines are **comments**: from `//` to the end of the line is documentation (S11).

## 2. Variables and data types

### 2.1 What a variable is

The converter program from Lecture 1.2 begins with (S12):

```cpp
//Define variables
float inches, //to save # inches
      mm;     //to save the result
```

A **variable** is a named piece of memory that **stores data** (S13). You define one with (S12–S13):

```text
data_type variable_name;
```

The **data type** says what kind of value the variable holds, which decides **how much memory** it needs and **which operations** make sense.

> [!note] Supplementary — An analogy
> A variable is a labelled box. The label is its **name**; the shape and size of the box is its **type** (a small box for a character, a bigger one for a real number); what is inside is its **value**. Assignment replaces what is in the box.

### 2.2 Basic data types

| Data type | Holds | Size | Range |
| --- | --- | --- | --- |
| `int`, `long` | integers (normal size) | 4 bytes | −2,147,483,648 … 2,147,483,647 |
| `unsigned int` | | | 0 … 4,294,967,295 |
| `long long` | integers (large) | 8 bytes | −9,223,372,036,854,775,808 … 9,223,372,036,854,775,807 |
| `unsigned long long` | | | 0 … 18,446,744,073,709,551,615 |
| `short`, `unsigned short` | integers (small) | 2 bytes | −32,768 … 32,767 |
| `float` | real numbers, single precision | 4 bytes | about $3.4 \times 10^{\pm 38}$, 7 digits |
| `double` | real numbers, double precision | 8 bytes | about $1.7 \times 10^{\pm 308}$, 15 digits |
| `char` | a character | 1 byte | −128 … 127 |
| `bool` (C++) | logic | 1 byte | `true`, `false` |

(S14)

> [!note] Supplementary — What the columns mean
> - **unsigned** types cannot be negative, so the same bytes reach twice as high.
> - **Precision** ("7 digits", "15 digits") is how many significant digits a real number keeps. Use `double` unless you have a reason not to.
> - A `char` stores a character as its number, the ASCII code from Lecture 1.1.

> [!example]- Going further — Sizes depend on the computer
> The C++ standard only fixes **minimum** sizes. On this site's 64-bit Linux test machine, `long` is 8 bytes, not 4 as on the slide (on 64-bit Windows it is 4). Check with `sizeof`:
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     cout << "short:     " << sizeof(short) << " bytes\n";
>     cout << "int:       " << sizeof(int) << " bytes\n";
>     cout << "long:      " << sizeof(long) << " bytes\n";
>     cout << "long long: " << sizeof(long long) << " bytes\n";
>     cout << "float:     " << sizeof(float) << " bytes\n";
>     cout << "double:    " << sizeof(double) << " bytes\n";
>     cout << "char:      " << sizeof(char) << " byte\n";
>     cout << "bool:      " << sizeof(bool) << " byte\n";
>     return 0;
> }
> ```
>
> Output on 64-bit Linux:
>
> ```text
> short:     2 bytes
> int:       4 bytes
> long:      8 bytes
> long long: 8 bytes
> float:     4 bytes
> double:    8 bytes
> char:      1 byte
> bool:      1 byte
> ```

### 2.3 Naming variables

Rules for names (S15):

- use only letters `A–Z`, `a–z`, digits `0–9` and the underscore `_`;
- the **first character cannot be a digit**;
- do not use **keywords**, words that already mean something in the language: from C, `int`, `float`, `char`, `void`, `if`, `else`, `while`, `do`, `return`, …; from C++, `bool`, `true`, `false`, `new`, `delete`, `class`, …;
- names **should be meaningful**.

```cpp
int a, b;                 // Valid, not meaningful
float inches, milimeters; // Valid, meaningful
char _letter_123;         // Valid, meaningful
int 123num, new;          // Invalid
```

(S15) `123num` starts with a digit and `new` is a keyword. Names are also **case-sensitive**: `Total` and `total` are different variables.

> [!question]- Check yourself
> Which are valid names: `total_price`, `2ndPlace`, `while`, `_count`, `my-score`?
>
> **Answer.** `total_price` and `_count` are valid. `2ndPlace` starts with a digit, `while` is a keyword, and `my-score` contains `-`, which is not allowed.

## 3. Input, output and calculations

### 3.1 Output with `cout`

```cpp
std::cout << "Message" << endl;
```

`cout` is pronounced "see-out". `<<` is the **insertion operator**. Think of `<<` as an **arrow**: the message is sent **towards the output device**, the screen (S16). Text in double quotes is printed exactly as written.

### 3.2 Input with `cin`

```cpp
std::cin >> inches;   //read the # inches
```

`cin` is pronounced "see-in". `>>` is the **extraction operator**. Again think of an arrow: data **comes from the input device** (the keyboard) and is **saved in the variable's memory** (S17).

> [!tip] Supplementary — Remembering the arrows
> The arrows point the way the data flows: `cout << x` sends `x` **out** to the screen; `cin >> x` takes a value **in** and puts it into `x`.

### 3.3 Assignment

```cpp
//Step #3 Convert inches to millimeters
mm = 25.4 * inches;
```

(S18)

- Multiplication **needs the asterisk** `*`. In math you write $3x$; in C++ you must write `3 * x`.
- `=` is the **assignment operation**: it takes the value on the **right** and saves it in the variable on the **left**. It is not "equals" as in math: `x = x + 1` is perfectly sensible in C++ (add one to `x`).

### 3.4 Expressions

An **expression** is a finite sequence of **operators** and **operands**, such as `a * (b - d) / (c + e)` (S19).

- An **operand** is a variable or a constant.
- An **operator** can be **unary** (one operand: `!a`, `~b`, `++c`), **binary** (two operands: `a + b`, `x >= y`) or **ternary** (three parts: `condition ? value_if_true : value_if_false`).
- Every expression produces a **resulting value** (S19).

### 3.5 The basic operators

| Group | Operators | Notes |
| --- | --- | --- |
| arithmetic | `+ - * / %` | `/` depends on the operands; `%` (remainder) is for integers only |
| comparison | `> < >= <= == !=` | the result is `true` or `false` |
| logic | `!` (not), `&&` (and), `\|\|` (or) | |
| bitwise | `&` (and), `\|` (or), `^` (xor), `~` (complement), `<<` (left shift), `>>` (right shift) | work on the individual bits |
| increment / decrement | `++`, `--` | prefix `++x`, postfix `x++` |
| assignment | `=`, compound `+= -= *= /=` | `x += 3` means `x = x + 3` |

(S20–S21)

> [!example] Supplementary — The operators that surprise beginners
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     cout << 7 / 2 << '\n';      // both operands int: integer division
>     cout << 7.0 / 2 << '\n';    // one operand is a real number
>     cout << 7 % 2 << '\n';      // remainder (integers only)
>
>     int x = 5;
>     int y = x++;                // postfix: y gets the OLD value, then x becomes 6
>     int z = ++x;                // prefix: x becomes 7 first, then z gets 7
>     cout << x << ' ' << y << ' ' << z << '\n';
>
>     x += 10;                    // same as x = x + 10
>     cout << x << '\n';
>
>     int age = 20;
>     cout << (age >= 18 ? "adult" : "minor") << '\n';   // the ternary operator
>
>     cout << 2 + 3 * 4 << '\n';  // * before +
>     return 0;
> }
> ```
>
> Output:
>
> ```text
> 3
> 3.5
> 1
> 7 5 7
> 17
> adult
> 14
> ```
>
> - `7 / 2` is **3**: when both sides are integers, `/` throws away the fractional part. This is what slide 20 means by "division depends on operands".
> - `x++` uses the old value and then adds one; `++x` adds one first.

### 3.6 Order of precedence

When an expression has several operators, C++ applies them in this order, from first (1) to last (10) (S22):

| Order | Kind | Operators |
| --- | --- | --- |
| 1 | unary arithmetic | `++ -- + -` |
| 2 | unary logic | `! ~` |
| 3 | binary arithmetic | `* / %` |
| 4 | binary arithmetic | `+ -` |
| 5 | bitwise shift | `<< >>` |
| 6 | comparisons | `> < == !=` |
| 7 | bitwise logic | `& ^ \|` |
| 8 | logic | `&& \|\|` |
| 9 | ternary condition | `?:` |
| 10 | assignments | `= += -= …` |

So `2 + 3 * 4` is 14, not 20. **When in doubt, add parentheses**: `(2 + 3) * 4` is 20.

> [!example]- Going further — The full rule is a little finer
> The slide's table groups some levels together. In real C++: `< > <= >=` come before `== !=`; `&` comes before `^`, which comes before `|`; and `&&` comes before `||`. So `a || b && c` means `a || (b && c)`. Parentheses make such code easier to read anyway.

> [!question]- Check yourself
> What is the value of `10 - 4 / 2 * 3`? And of `17 % 5 + 1`?
>
> **Answer.** `4 / 2` is 2, times 3 is 6, and 10 − 6 = **4**. `17 % 5` is 2 (17 = 3 × 5 + 2), plus 1 = **3**.

## 4. Exercises

**Exercise 1** (S23). Write a C++ program to compute the **distance in seconds** between 2 timepoints of a day, where a timepoint is `hour:minute:second`.

> [!example]- Supplementary — One solution (try first!)
> **Idea.** Turn each timepoint into "seconds since midnight": h × 3600 + m × 60 + s. Then subtract, and make the result positive.
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     int h1, m1, s1, h2, m2, s2;
>     cout << "First timepoint (h m s): ";
>     cin >> h1 >> m1 >> s1;
>     cout << "Second timepoint (h m s): ";
>     cin >> h2 >> m2 >> s2;
>
>     int t1 = h1 * 3600 + m1 * 60 + s1;   // seconds since 00:00:00
>     int t2 = h2 * 3600 + m2 * 60 + s2;
>
>     int distance = t2 - t1;
>     if (distance < 0) distance = -distance;   // make it positive
>
>     cout << "Distance: " << distance << " seconds\n";
>     return 0;
> }
> ```
>
> Run with input `8 30 15` and `10 5 45`:
>
> ```text
> First timepoint (h m s): Second timepoint (h m s): Distance: 5730 seconds
> ```
>
> Check: 8:30:15 is 30 615 s and 10:05:45 is 36 345 s; the difference is 5 730 s = 1 h 35 min 30 s. (`if` is introduced properly in Lecture 3.1.)

**Exercise 2** (S24). Write an algorithm, then a C++ program, for a **loan interest calculator**: given the amount borrowed, the interest rate per year, and the number of months, print how much to pay **each month** if every month's payment is the same.

> [!example]- Supplementary — One solution (try first!)
> **Algorithm.**
> 1. Read the amount A, the yearly rate (in %) and the number of months n.
> 2. Monthly rate r = yearly rate / 100 / 12.
> 3. If r = 0, payment = A / n. Otherwise use the standard equal-payment formula:
>
> $$
> \text{payment} = \frac{A \cdot r}{1 - (1 + r)^{-n}}
> $$
>
> 4. Print the payment (and the total paid, payment × n).
>
> ```cpp
> #include <cmath>
> #include <iomanip>
> #include <iostream>
> using namespace std;
>
> int main() {
>     double amount, ratePerYear;   // ratePerYear in percent, e.g. 12 means 12%
>     int months;
>     cout << "Amount, interest rate per year (%), months: ";
>     cin >> amount >> ratePerYear >> months;
>
>     double r = ratePerYear / 100 / 12;   // interest rate per month
>     double payment;
>     if (r == 0)
>         payment = amount / months;
>     else
>         payment = amount * r / (1 - pow(1 + r, -months));
>
>     cout << fixed << setprecision(2);
>     cout << "Pay per month: " << payment << '\n';
>     cout << "Total paid:    " << payment * months << '\n';
>     return 0;
> }
> ```
>
> Run with input `10000 12 12` (10 000 borrowed at 12% a year for 12 months):
>
> ```text
> Amount, interest rate per year (%), months: Pay per month: 888.49
> Total paid:    10661.85
> ```
>
> With a 0% rate (`10000 0 10`) the payment is simply 1000.00. The slide does not say how interest is charged; some teachers use simple interest instead (A × (1 + yearly rate × n / 12) / n, which gives 933.33 here), so follow your class's convention. `fixed` and `setprecision(2)` (two decimals) are explained in Lecture 2.1.

## Exam focus

> [!tip] What a paper exam is likely to ask
> - **Evaluate expressions by hand**: integer division (`7 / 2`), remainder (`%`), `x++` vs `++x`, compound assignment, precedence (S19–S22).
> - **Valid and invalid variable names**, and why (S15).
> - **Sizes and ranges** of `int`, `short`, `long long`, `float`, `double`, `char`, `bool` (S14).
> - **`=` vs `==`**, and `3x` vs `3 * x` (S18, S20).
> - **Program layout**: preprocessor directive, prototype, `main`, statement, block (S4–S5, S10).
> - **Write a short program** with input, a formula and output (S23–S24).

## Common misconceptions and important distinctions

- **`=` is assignment, not equality.** `x = 5` stores 5; comparing uses `==` (S18, S20).
- **Integer division drops the fraction.** `7 / 2` is 3; write `7.0 / 2` to get 3.5 (S20).
- **`%` works only on integers** (S20).
- **`3x` is not C++.** Write `3 * x` (S18).
- **`x++` vs `++x`.** Both add one; they differ in which value the expression produces (S21).
- **Sizes can differ between computers**, e.g. `long` is 4 bytes on the slide and 8 bytes on 64-bit Linux (S14).
- **The math header is `<cmath>`**, not `<math>` (S4, S8).

## Summary

| Idea | Code | Slides |
| --- | --- | --- |
| Program layout | `#include`, globals, prototypes, `main`, functions | S4 |
| Statement, block | ends with `;`; `{ … }` groups statements | S5 |
| Comments | `// …` and `/* … */` | S6, S11 |
| Libraries | `#include <iostream>`, `<cmath>`, … | S7–S8, S10 |
| Variable | `data_type variable_name;` | S12–S13 |
| Data types | `int`, `long long`, `short`, `float`, `double`, `char`, `bool` | S14 |
| Names | letters, digits, `_`; not starting with a digit; no keywords | S15 |
| Output / input | `cout << …;` / `cin >> variable;` | S16–S17 |
| Assignment | `mm = 25.4 * inches;` | S18 |
| Operators | arithmetic, comparison, logic, bitwise, `++`, `+=` | S19–S21 |
| Precedence | `*` before `+`; when in doubt, use parentheses | S22 |

## Key terms

| Term | Meaning in plain words |
| --- | --- |
| **statement** | one command, ending with `;` |
| **block** | statements grouped by `{ }` |
| **preprocessor directive** | a line starting with `#`, handled before compiling (e.g. `#include`) |
| **library** | ready-made code you can use with `#include` |
| **variable** | a named piece of memory that stores a value |
| **data type** | the kind of value a variable holds; decides its size and operations |
| **keyword** | a word reserved by C++, such as `int` or `while` |
| **insertion operator `<<`** | sends data to an output stream (`cout`) |
| **extraction operator `>>`** | takes data from an input stream (`cin`) into a variable |
| **assignment `=`** | stores the right-hand value into the left-hand variable |
| **expression** | operators and operands that produce a value |
| **operand / operator** | the values / the symbols that combine them |
| **precedence** | the order in which operators are applied |

## Review questions

1. What did C++ add to C? Who created each language?
2. What are a statement, a block and a compound statement?
3. What does `#include <iostream>` do?
4. Give the size and range of `int`, `short` and `double` from slide 14. Why might `sizeof(long)` differ between computers?
5. Which names are invalid, and why: `int 123num, new;`?
6. Explain the arrows in `cout << x` and `cin >> x`.
7. What are the values of `7 / 2`, `7.0 / 2` and `7 % 2`?
8. After `int x = 5; int y = x++;`, what are `x` and `y`?
9. Evaluate `2 + 3 * 4` and `(2 + 3) * 4`. Which rule decides?

> [!question]- Short answers
> 1. Object-oriented programming. C: Dennis Ritchie and Brian Kernighan (1972); C++: Bjarne Stroustrup (1983) (S3).
> 2. A statement is one command ending with `;`; a block is related statements in `{ }`; a compound statement contains nested statements or blocks, like `main()` (S5).
> 3. It copies the contents of the `iostream` file into the program, which provides keyboard input and screen output (S10).
> 4. `int`: 4 bytes, −2,147,483,648 … 2,147,483,647; `short`: 2 bytes, −32,768 … 32,767; `double`: 8 bytes, about $1.7 \times 10^{\pm 308}$ with 15 digits (S14). The standard fixes only minimum sizes, so compilers may choose differently.
> 5. `123num` starts with a digit; `new` is a C++ keyword (S15).
> 6. The arrow shows the direction of the data: `<<` sends `x` to the screen, `>>` takes a value from the keyboard into `x` (S16–S17).
> 7. 3 (integer division), 3.5, and 1 (S20).
> 8. `x` is 6 and `y` is 5: postfix `++` gives the old value, then increments (S21).
> 9. 14 and 20: multiplication has higher precedence than addition; parentheses override it (S22).

## References

- Lecture slides: `Programming: weekly slides 2 (local source)` (*Week 2a: C++ Overview & Basic*, slides 1–24), Programming & Algorithmic Thinking Introduction to Computer Science (course material, not published).
- Programming & Algorithmic Thinking syllabus: `Programming & Algorithmic Thinking syllabus (local source)`, §5 teaching plan and §7 textbooks.
- Stephen Prata, *C++ Primer Plus*, chapters 2–3.
- Walter Savitch, *Absolute C++*, 6th ed., chapters 1–2.

Previous: [[Library/programming-and-algorithms/programming-concepts-and-data-representation|Lecture 1.2]] · Next: [[Library/programming-and-algorithms/values-types-and-representation|Topic 1]] · Course: [[Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
