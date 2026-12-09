---
title: "Lecture 1.2 — Programming Concepts, Algorithms, and First C++ Program"
note_id: cs160-lecture-1-2
lang: en
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "1.2"
order: 12
sources:
  - "CS160_Week1b.pdf (slides 1–29)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Stephen Prata, C++ Primer Plus; Walter Savitch, Absolute C++ (syllabus §7)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs160, programming, algorithms, cpp, complexity, lecture]
publish: true
---

> [!info] How to read this note
> **Source.** Lecture slides `CS160_Week1b.pdf` ("Week 1b: Introduction (cont.)", slides 1–29). **(S12)** means slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture content with slide references. Blocks and sections titled **Supplementary** add explanations, worked answers, and verified code for study; they are not part of the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Prerequisite.** [[Courses/CS160/Lecture-1-1-Problem-Solving-and-Algorithms|Lecture 1.1]].

## Overview

This lecture continues Topic 1 of the CS160 teaching plan ("Introduction to computer science: problem solving, algorithms, programming with C++", syllabus §5; deck mapping inferred from the title `CS160_Week1b.pdf`). After introducing what computers and problem solving are, the deck turns to **how programs are written, translated, and executed**: what a computer program and a programmer are, the levels of instruction code and programming languages, the Edit–Compile–Run–Debug cycle, programming tools and IDEs, abstract algorithms via the Turing machine, algorithm representations and Big-O complexity, and finally a complete step-by-step translation from an English algorithm into a working **C++** program. *(Note: although this note's file title includes number systems and data representation, `CS160_Week1b.pdf` focuses on programming concepts, algorithms, complexity, and introductory C++ rather than binary/ASCII encodings.)*

**Learning objectives.** After this lecture you should be able to:

- distinguish **machine code**, **pseudo-code**, and **source code**, and trace the **Edit–Compile–Run–Debug** cycle;
- classify programming languages (low-level vs. high-level paradigms and current trends) and describe the role of an editor, compiler, terminal, debugger, and IDE;
- explain why an algorithm is more abstract than a program (Turing machine) and represent an algorithm in natural language, pseudo-code, and a flowchart;
- interpret basic **Big-O** time and space complexity classes from $O(1)$ to $O(n!)$;
- design an English algorithm first and translate it into a minimal C++ program using comments, `float` variables, `cout`, and `cin`.

## 1. Programming concepts, roles, and instruction codes

### 1.1 Problem solving and computer programs

Computer programming starts with a **problem description** — for example, finding the largest number in a list of numbers (S2). Solving the problem takes two distinct phases (S2):

1. determining the **steps** for how to solve it;
2. **implementing / programming** those steps for a computer.

A computer runs many applications/programs (S3). **Programming** is writing instructions for a computer, and a **computer program** is a set of **organized step-by-step instructions** — illustrated on the slide by a pile of LEGO bricks paired with numbered step-by-step assembly instructions (S3).

### 1.2 The programmer

A **programmer** (also called a coder or developer) is the person who writes the program (S4). Becoming a good programmer requires four habits (S4):

- **logical, analytical, and critical thinking**;
- **carefulness**;
- **exploring and trying new things**;
- **hands-on practice**.

Slide 4 highlights **Ada Lovelace** as the first programmer.

> [!note] Supplementary — why Ada Lovelace?
> In the 1840s, Ada Lovelace wrote detailed notes on Charles Babbage's Analytical Engine, including a step-by-step procedure for computing Bernoulli numbers and the insight that a general-purpose computing machine could manipulate symbols beyond pure arithmetic.

### 1.3 Machine code, pseudo-code, and source code

Instructions appear at three levels of abstraction (S5):

| Level | Form | Audience / Execution | Example from S5 |
| --- | --- | --- | --- |
| **Machine code** | Binary sequence of `'0'` and `'1'` | Executed **directly** by the computer hardware | `01010...` bitstreams |
| **Pseudo-code** | Natural-language steps | Easy for **humans** to understand; not directly executable | `Step 1: add a, b.` / `Step 2: compare a, c.` / `Step 3: output a.` |
| **Source code** | Intermediate programming language | Easy to read, **not too vague**, and can be **translated** into machine code | A C++ `int main()` skeleton |

## 2. The programming cycle, languages, and environments

### 2.1 The Edit–Compile–Run–Debug cycle

Writing software is an iterative loop of four activities (S6):

1. **Edit:** write source code (implement the design).
2. **Compile:** translate source code $\rightarrow$ machine code.
3. **Run:** execute machine code to perform the task.
4. **Debug:** review source code to locate and fix errors.

Slide 6 emphasizes a practical reality: **debugging takes the most time** (S6).

```mermaid
flowchart LR
    E["Edit / Debug (source code)"] --> C["Compile (source to machine code)"]
    C --> R["Run (execute machine code)"]
    R --> E
```

> [!note] Supplementary — compile-time vs. run-time errors
> In C++, errors show up at different stages of this cycle. **Syntax and type errors** (such as a missing semicolon or undeclared variable) are caught by the compiler during **Compile** and prevent an executable from being produced. **Logic errors** (such as multiplying by `2.54` instead of `25.4`) compile cleanly and only appear when you **Run** the program and inspect the output — which is why careful algorithm design and debugging take most of a programmer's time.

### 2.2 Programming languages and paradigms

A **programming language** is an intermediate language between human and computer that is **concise and precise** (S7). Although there are thousands of programming languages, **learning programming thinking is more important than learning a specific programming language** (S7).

Slide 8 groups languages across levels and paradigms (S8):

- **Low-level languages:**
  - *1st generation:* machine code;
  - *2nd generation:* assembly language.
- **High-level languages:**
  - *Procedural:* Fortran, Pascal, C;
  - *Functional:* Lisp, Haskell, F#;
  - *Object-oriented:* C++, Java, C#.
- **Trends:**
  - *Scripting languages:* JavaScript, Python;
  - *AI prompts:* asking AI to generate source code.

### 2.3 Programming environments and IDEs

A **programming environment** is a platform of tools supporting programming tasks (S9):

- **Source code editor:** edit text, syntax highlighting, code completion.
- **Compiler:** translate source code to machine code.
- **Terminal:** command-line tool to run programs and shell commands.
- **Debugger:** run a program step-by-step and monitor computer memory.

An **IDE (Integrated Development Environment)** combines all of these programming tools into a single all-in-one application (S10). It is user-friendly, configuration-free, and offers add-in features, but slide 10 notes four **drawbacks** (S10):

- heavy memory and storage usage;
- limits a programmer's configuration skill;
- may require a license;
- may track user data.

## 3. Algorithms and complexity

### 3.1 Turing machines and the concept of an algorithm

Because different physical machines have different instruction codes, computer science uses an abstract model — the **Turing machine** (named after **Alan Turing**), an abstract machine with abstract instructions (S11). An **algorithm** corresponds to a program on a Turing machine (S11):

- it takes **finite steps** to solve a problem;
- it **does not depend on any specific physical machine**;
- it is **more abstract than a program**.

### 3.2 Representing algorithms: natural language, pseudo-code, and flowcharts

An algorithm can be written using **natural language**, **pseudo-code**, or a **flowchart / diagram** (S12). Slide 12 illustrates both pseudo-code and a flowchart on the problem **"Compute factorial of $N$"** (S12):

```text
* Compute factorial of N:
- Step 1: Input N.
- Step 2: S = 1.
- Step 3: While N > 1
      S = S * N.
      N = N - 1.
- Step 4: Output S.
```

The matching flowchart from slide 12 uses standard flowchart symbols — a start node, parallelogram for input, rectangles for assignment/arithmetic, a diamond for the `N > 1` loop condition, an output shape for `S`, and a stop node (S12):

```mermaid
flowchart TD
    Start(["Start"]) --> InN[/"Input N"/]
    InN --> Init["S = 1"]
    Init --> Cond{"N > 1"}
    Cond -- "true" --> Mul["S = S * N"]
    Mul --> Dec["N = N - 1"]
    Dec --> Cond
    Cond -- "false" --> OutS[/"Output S"/]
    OutS --> Stop(["Stop"])
```

> [!example] Supplementary — hand-tracing the factorial algorithm
> For $N = 4$: start with $S = 1$. Since $4 > 1$, $S = 1 \cdot 4 = 4$ and $N = 3$. Since $3 > 1$, $S = 4 \cdot 3 = 12$ and $N = 2$. Since $2 > 1$, $S = 12 \cdot 2 = 24$ and $N = 1$. Now $N > 1$ is `false`, so the algorithm outputs $S = 24 = 4!$. Notice what happens if $N = 0$ or $N = 1$: the loop condition $N > 1$ is immediately `false` and the algorithm outputs $1$, which matches $0! = 1! = 1$ (though for negative $N$ it would also return $1$ unless validated).

### 3.3 Algorithm efficiency and Big-O complexity

An algorithm's performance varies with different inputs (S13). **Big-O notation**, written $O(\cdot)$, describes the **growth rate** of resource usage as input size increases (S13):

- **Time complexity:** how the number of executed instructions grows with input size;
- **Space complexity:** how memory usage grows with input size.

Slide 13 lists six standard complexity classes (ordered from slowest-growing to fastest-growing in the accompanying plot for input sizes up to 100) (S13):

| Complexity class | Big-O notation | Growth behavior as $n$ increases |
| --- | --- | --- |
| Constant | $O(1)$ | Flat line (marked $O(C)$ on the slide 13 plot) |
| Logarithmic | $O(\log(n))$ | Grows very slowly |
| Linear | $O(n)$ | Grows proportionally to input size |
| Polynomial | $O(n^2), O(n^3), \dots$ | Grows as a power of $n$ |
| Exponential | $O(2^n)$ | Doubles with every +1 in $n$; explodes rapidly |
| Factorial | $O(n!)$ | Grows even faster than $O(2^n)$ |

> [!note] Supplementary — why growth rate beats constant factors
> Big-O ignores constant multipliers and focuses on asymptotic behavior for large $n$. On the slide 13 graph, $O(\log n)$ briefly sits above $O(n)$ for small $n$ because of plotting scale/constants, yet by $n = 100$ the hierarchy $O(1) < O(\log n) < O(n) < O(n^2) < O(n^3) < O(2^n) < O(n!)$ is dramatic: $n = 12$ already gives $n^2 = 144$, $2^{12} = 4{,}096$, and $12! = 479{,}001{,}600$.

## 4. Designing algorithms to solve problems

The hardest part of programming is **figuring out how to design a method to solve a problem**; translating it into C++ ("programming") comes **only after** the method is clear (S14). Therefore, always start by writing an **algorithm** once you understand the problem (S14).

Formally, an **algorithm** is a sequence of step-by-step instructions for performing some task — usually for computation — and it **must** (S15):

- **accomplish the task**;
- **be clear and easy to understand**;
- **define the sequence of steps** needed to accomplish the task **in the order specified**.

When trying to solve a problem, it is best to **ignore the syntax details of C++** (S16). Instead, determine the steps needed, write them down in English (S16), and think of your algorithm as instructions written clearly enough that you could hand them to another person to follow (S17).

## 5. Worked example: converting inches to millimeters in C++

### 5.1 Understanding the problem and writing the algorithm

Slide 18 introduces a concrete task: **convert inches to millimeters** (S18).

1. **Understand the problem** (S18):
   - *Input source:* the user provides the number of inches.
   - *Conversion math:*

$$
\text{mm} = 25.4 \times \text{inches}
$$

   - *Output format:* for example, `2in convert to 50.8mm`.

2. **Write the algorithm in English** (S19–S21):
   - **Step 1 — Welcome the user** (S19): tell the user what to expect and state the purpose of the program.
   - **Step 2 — Get the number of inches from the user** (S20):
     - display a **prompt** asking the user to enter a value;
     - **read** in the number of inches;
     - display what was read (**echo**);
     - ask the user if this is really correct (**confirm**);
     - if not, repeat this step until the user is satisfied.
   - **Steps 3 and 4 (and 5) — Compute, display, and sign off** (S21):
     - convert the number of inches to millimeters ($\text{mm} = 25.4 \times \text{inches}$);
     - display the results;
     - provide a sign-off message.

*(Note on slide numbering: slide 21 groups the remaining bullets under "Steps 3 and 4", whereas slide 28 labels them `#3` convert, `#4` display, and `#5` sign-off in the code comments.)*

### 5.2 C++ program skeleton and comments

Next, translate the algorithm into a C++ program (S22). Every C++ program presented here follows this basic form (S22):

```cpp
#include <iostream>
using namespace std;
//header comments...
int main()
{
    //program body goes here...
    return 0;
}
```

Slides 23–24 show two ways to write **header comments** explaining the program's purpose (S23–S24):

- **Single-line comments (`//`)** — everything from `//` to the end of that line is ignored by the compiler (S23):

```cpp
#include <iostream>
using namespace std;
// ***********************************
//    CS160 Programming Assignment #0
//    Purpose of this program is to convert
//    inches entered in by the user into
//    millimeters and display the results
// **********************************
int main()
{
}
```

- **Block (multi-line) comments (`/* ... */`)** — everything between `/*` and `*/` is ignored across multiple lines (S24):

```cpp
#include <iostream>
using namespace std;
/* ***********************************
      CS160 Programming Assignment #0
      Purpose of this program is to convert
      inches entered in by the user into
      millimeters and display the results
   ********************************* */
int main()
{
}
```

### 5.3 Variables, standard output, input, and computation

Slides 25–28 build the body of `main()` step by step:

- **Define variables and print the welcome message (Step #1)** (S25–S26). Declare two floating-point variables `inches` and `mm` (`float`), either on separate lines (S25) or comma-separated in one statement (S26). Slide 26 also shows splitting a chained `cout` across two `cout` statements and reminds you that `endl` ends with the **letter `l`**, not the digit `1` (S26):

```cpp
//Define variables
float inches; //to save # inches
float mm;     //to save the result

//Step #1, welcome the user
cout << "Welcome! We will be converting"
     << " inches to mm today " << endl;
```

Alternative form from slide 26 (S26):

```cpp
//Define variables
float inches, //to save # inches
      mm;     //to save the result

//Step #1, welcome the user
cout << "Welcome! We will be converting ";
cout << " inches to mm today " << endl;
```

- **Prompt, read, and echo (Step #2)** (S27):

```cpp
//Step #2, Get the input (prompt, read)
cout << "Please enter the number of inches "
     << " that you wish to convert: ";

cin >> inches; //read the # inches

//echo what was entered
cout << "You entered: " << inches << "in " << endl;
```

- **Convert, display results, and sign off (Steps #3–#5)** (S28):

```cpp
//Step #3 Convert inches to millimeters
mm = 25.4 * inches;
//Step #4 Display the results
cout << inches << "in converts to " << mm << "mm " << endl;

//Step #5 Sign off message
cout << "Thank you for using CONVERT " << endl;
return 0;
```

> [!example] Supplementary — complete compiled C++ program and verified output
> Notice three small practical details when assembling slides 22–28 into a single file:
> 1. PowerPoint slides display typographic curly quotes (`“...”`), which C++ compilers reject — you must type straight ASCII double quotes (`"..."`).
> 2. Slide 27's code implements prompt, read, and echo, omitting the confirm-and-repeat loop from slide 20's algorithm (because conditionals and loops are covered later in the course).
> 3. Putting slides 24–28 together gives a complete, valid C++17 program:
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> /* ***********************************
>    CS160 Programming Assignment #0
>    Purpose of this program is to convert
>    inches entered in by the user into
>    millimeters and display the results
>    ********************************* */
>
> int main()
> {
>     float inches;
>     float mm;
>
>     cout << "Welcome! We will be converting"
>          << " inches to mm today " << endl;
>
>     cout << "Please enter the number of inches "
>          << " that you wish to convert: ";
>     cin >> inches;
>     cout << "You entered: " << inches << "in " << endl;
>
>     mm = 25.4 * inches;
>     cout << inches << "in converts to " << mm << "mm " << endl;
>
>     cout << "Thank you for using CONVERT " << endl;
>     return 0;
> }
> ```
>
> Compiled with `g++ -std=c++17` and run with input `2`, the exact stdout is:
> ```text
> Welcome! We will be converting inches to mm today 
> Please enter the number of inches  that you wish to convert: You entered: 2in 
> 2in converts to 50.8mm 
> Thank you for using CONVERT 
> ```
> (Notice the double space before `that` caused by ending the first string literal with a space and starting the second with a space.)

## 6. In-lecture exercises

Slide 29 asks you to write **algorithms (steps in natural language)** to solve three problems (S29):

1. Convert **Celsius to Fahrenheit** degree.
2. Given $a$, $b$, and $c$, find $x$ which satisfies:

$$
ax^2 + bx + c = 0
$$

3. Given **Day / Month / Year**, tell **which day of the year** it is.

> [!note]- Supplementary — worked algorithm solutions for the slide 29 exercises
> **1. Convert Celsius to Fahrenheit**
> Formula:
>
> $$
> F = \frac{9}{5}C + 32
> $$
>
> - Step 1: Input the temperature in degrees Celsius ($C$).
> - Step 2: Compute $F = (9.0 / 5.0) \times C + 32$. (In C++, write `9.0 / 5.0`, because `9 / 5` performs integer division and gives `1` instead of `1.8`!)
> - Step 3: Output $F$.
>
> **2. Solve $ax^2 + bx + c = 0$**
> - Step 1: Input real coefficients $a, b, c$.
> - Step 2: If $a = 0$:
>   - If $b = 0$ and $c = 0$, output "infinitely many solutions".
>   - Else if $b = 0$ and $c \neq 0$, output "no solution".
>   - Else ($b \neq 0$), output $x = -c / b$.
> - Step 3: Otherwise ($a \neq 0$), compute the discriminant $\Delta = b^2 - 4ac$:
>   - If $\Delta < 0$, output "no real roots".
>   - Else if $\Delta = 0$, output one double root $x = -b / (2a)$.
>   - Else ($\Delta > 0$), output two distinct real roots $x_1 = (-b - \sqrt{\Delta}) / (2a)$ and $x_2 = (-b + \sqrt{\Delta}) / (2a)$.
>
> **3. Find the day of the year from Day / Month / Year**
> - Step 1: Input `day`, `month`, and `year`.
> - Step 2: Determine whether `year` is a leap year: `year` is a leap year if it is divisible by 400, **or** divisible by 4 and **not** divisible by 100.
> - Step 3: Let `days_in_month` be $[31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]$, changing February (month 2) to `29` if `year` is a leap year.
> - Step 4: Initialize `total = day`. Add `days_in_month[m]` for every completed month $m$ from $1$ to $\text{month} - 1$.
> - Step 5: Output `total`. (For example, `29/02/2024` gives $31 + 29 = 60$, and `01/03/2025` gives $31 + 28 + 1 = 60$.)

## 7. Supplementary — Tracing complexity, factorial, and exercises in Python

The Python script below verifies the factorial trace from slide 12, compares the Big-O growth rates from slide 13, and checks the three exercise algorithms from slide 29.

```python
import math


def factorial_trace(n):
    """Simulate the slide 12 factorial algorithm."""
    s = 1
    steps = []
    while n > 1:
        s = s * n
        n = n - 1
        steps.append((n, s))
    return s, steps


val, trace = factorial_trace(5)
print(f"5! = {val} | trace (N, S): {trace}")

# Complexity growth comparison (slide 13) for small n
for n in (2, 4, 8, 12):
    print(
        f"n={n:2d} | O(1)=1 O(log n)={math.ceil(math.log2(n)):2d} "
        f"O(n)={n:2d} O(n^2)={n**2:3d} O(n^3)={n**3:4d} "
        f"O(2^n)={2**n:4d} O(n!)={math.factorial(n)}"
    )


def solve_quadratic(a, b, c):
    """Solve ax^2 + bx + c = 0 (slide 29 exercise 2)."""
    if a == 0:
        return ("linear", -c / b) if b != 0 else ("degenerate", None)
    d = b * b - 4 * a * c
    if d < 0:
        return ("no real roots", ())
    if d == 0:
        return ("double root", (-b / (2 * a),))
    r = math.sqrt(d)
    return ("two roots", ((-b - r) / (2 * a), (-b + r) / (2 * a)))


def day_of_year(day, month, year):
    """Return 1-based day of the year for (day, month, year) (slide 29 exercise 3)."""
    is_leap = (year % 400 == 0) or (year % 4 == 0 and year % 100 != 0)
    days_in_month = [31, 29 if is_leap else 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
    return sum(days_in_month[: month - 1]) + day


print("C->F: 0C =", 9 / 5 * 0 + 32, "| 100C =", 9 / 5 * 100 + 32)
print("Quadratic (1, -5, 6):", solve_quadratic(1, -5, 6))
print("Day of year 2024-02-29:", day_of_year(29, 2, 2024), "| 2025-03-01:", day_of_year(1, 3, 2025))
# 5! = 120 | trace (N, S): [(4, 5), (3, 20), (2, 60), (1, 120)]
# n= 2 | O(1)=1 O(log n)= 1 O(n)= 2 O(n^2)=  4 O(n^3)=   8 O(2^n)=   4 O(n!)=2
# n= 4 | O(1)=1 O(log n)= 2 O(n)= 4 O(n^2)= 16 O(n^3)=  64 O(2^n)=  16 O(n!)=24
# n= 8 | O(1)=1 O(log n)= 3 O(n)= 8 O(n^2)= 64 O(n^3)= 512 O(2^n)= 256 O(n!)=40320
# n=12 | O(1)=1 O(log n)= 4 O(n)=12 O(n^2)=144 O(n^3)=1728 O(2^n)=4096 O(n!)=479001600
# C->F: 0C = 32.0 | 100C = 212.0
# Quadratic (1, -5, 6): ('two roots', (2.0, 3.0))
# Day of year 2024-02-29: 60 | 2025-03-01: 60
```

## Common misconceptions and important distinctions

- **Algorithm $\neq$ source code.** An algorithm is a machine-independent sequence of steps (comparable to a Turing machine program) expressed in natural language, pseudo-code, or a flowchart (S11–S12, S16); source code is its translation into a concrete language like C++ (S5, S14).
- **Pseudo-code $\neq$ source code.** Pseudo-code uses natural language for human readers and cannot be compiled directly, whereas source code obeys strict language syntax so a compiler can translate it into binary machine code (S5).
- **Programming thinking $\neq$ memorizing syntax.** There are thousands of programming languages; understanding how to decompose a problem into steps matters far more than any single language's syntax (S7, S14, S16).
- **IDE $\neq$ compiler.** A compiler translates source code to machine code; an IDE bundles an editor, compiler, terminal, and debugger into one interface (S9–S10).
- **`endl` ends with the letter `l`, not the digit `1`** (S26). Writing `end1` causes a compile-time error because `end1` is not a standard identifier.
- **Time complexity $\neq$ Space complexity.** Both use Big-O growth rates, but time complexity tracks how instruction count grows with input size while space complexity tracks how memory usage grows (S13).

## Summary

- A **computer program** is a sequence of organized step-by-step instructions; writing it begins by designing the solution steps before coding (S2–S3, S14).
- Instructions exist as **machine code** (`0`/`1`, executed directly), **pseudo-code** (human-readable natural language), and **source code** (compiled to machine code) (S5).
- The **programming cycle** alternates **Edit**, **Compile**, **Run**, and **Debug**, with debugging consuming the most time (S6).
- **Programming languages** span low-level (machine, assembly) and high-level paradigms (procedural, functional, object-oriented) plus scripting and AI prompts; **editors**, **compilers**, **terminals**, and **debuggers** form a programming environment (often bundled in an **IDE**) (S7–S10).
- An **algorithm** (modeled abstractly on a **Turing machine**) is machine-independent, represented via natural language, pseudo-code, or flowcharts, and analyzed with **Big-O** time/space complexity classes from $O(1)$ to $O(n!)$ (S11–S13).
- Writing a C++ program starts with an English algorithm (understand $\rightarrow$ steps $\rightarrow$ code), then adds `#include <iostream>`, `using namespace std;`, header comments (`//` or `/* ... */`), `int main()`, `float` variables, `cout`, `cin`, arithmetic, and `return 0;` (S14–S28).

## Review questions

1. How do machine code, pseudo-code, and source code differ in readability and executability?
2. What are the four stages of the programming cycle, and which stage takes the most time?
3. List two advantages and two drawbacks of using an IDE compared to standalone tools (editor, compiler, terminal, debugger).
4. Why is an algorithm described as more abstract than a program, and what role does the Turing machine play in that definition?
5. Trace the slide 12 factorial algorithm for $N = 3$ and for $N = 1$. What are the final values of $S$?
6. Order the six Big-O complexity classes from slide 13 from fastest-growing to slowest-growing.
7. Why do slides 14–16 recommend writing the algorithm in English before writing any C++ code?
8. What is the difference between `//` and `/* ... */` comments in C++, and what common typo does slide 26 warn about in `endl`?
9. In the slide 29 quadratic equation exercise ($ax^2 + bx + c = 0$), what case breaks the standard quadratic formula if you forget to check it first?

> [!question]- Short answers
> 1. Machine code (`0`s and `1`s) is executed directly by hardware; pseudo-code is natural language for humans and cannot be compiled; source code is readable by humans and precise enough to be compiled into machine code (S5).
> 2. Edit, Compile, Run, and Debug; **Debug** takes the most time (S6).
> 3. Advantages: all-in-one, user-friendly, configuration-free, add-in features. Drawbacks: heavy memory/storage use, limits configuration skills, may require a license, may track user data (S10).
> 4. An algorithm defines finite problem-solving steps on an abstract Turing machine, so it does not depend on any specific physical machine's instruction set (S11).
> 5. For $N = 3$: $S$ takes values $1 \rightarrow 3 \rightarrow 6$, outputting $6$. For $N = 1$: the `While N > 1` loop does not execute, outputting $S = 1$ (S12).
> 6. From fastest-growing to slowest-growing: $O(n!), O(2^n), O(n^2)/O(n^3)\text{ (polynomial)}, O(n), O(\log(n)), O(1)$ (S13).
> 7. Designing the solution method is the hardest part; ignoring C++ syntax initially lets you focus on clear, ordered steps before translating them into code (S14–S16).
> 8. `//` comments out to the end of a single line, while `/* ... */` comments out everything between the opening and closing delimiters across lines (S23–S24); `endl` ends with the letter `l`, not the digit `1` (S26).
> 9. $a = 0$: dividing by $2a$ divides by zero; the equation reduces to a linear equation $bx + c = 0$ (or degenerate $c = 0$).

## References

- Lecture slides: `CS160_Week1b.pdf` ("Week 1b: Introduction (cont.)", slides 1–29), CS160 Introduction to Computer Science (private course material, not published).
- Course syllabus: `APCS_CS160_Course syllabus_2025.pdf`, §5 Teaching plan and §7 Textbooks (private).
- Stephen Prata, *C++ Primer Plus*, SAMS (syllabus §7).
- Walter Savitch, *Absolute C++*, 6th ed., Addison Wesley (syllabus §7).

Previous: [[Courses/CS160/Lecture-1-1-Problem-Solving-and-Algorithms|Lecture 1.1]] · Course: [[Courses/CS160/index|CS160]]
