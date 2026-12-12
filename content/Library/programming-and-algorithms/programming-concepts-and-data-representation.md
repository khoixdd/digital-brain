---
title: Lecture 1.2 — Programming Concepts, Algorithms, and First C++ Program
note_id: programming-and-algorithms-programming-concepts-and-data-representation
lang: en
type: article
order: 12
sources:
  - "Programming: weekly slides 1b (local source) (slides 1–29)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Stephen Prata, C++ Primer Plus; Walter Savitch, Absolute C++ (syllabus §7)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - programming-and-algorithms
  - programming
  - algorithms
  - cpp
  - complexity
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> - **Source.** The lecture slides `Programming: weekly slides 1b (local source)`. **(S12)** means "slide 12".
> - **Lecture vs. extra help.** Normal text explains what the slides say. Boxes titled **Supplementary** are extra help that is not on the slides. Boxes titled **Going further** are optional.
> - **Every program here was compiled and run** with `g++ -std=c++17`; the output shown is the real output.
> - **Status.** Not yet checked line by line against the slides by the site owner.

## Why this lecture matters

[[Library/programming-and-algorithms/problem-solving-and-algorithms|Lecture 1.1]] described the machine. This lecture answers the next question: **how do we tell it what to do?** You will learn what a program and a programming language are, how a program goes from text to something the computer runs, and, most importantly, how to plan a solution **before** writing code. At the end you will read your first complete C++ program.

The lecture in four steps:

1. programs, programmers and the kinds of instruction code (S2–S5);
2. the programming cycle, languages and tools (S6–S10);
3. algorithms: what they are, how to write them down, how fast they are (S11–S17);
4. a full example: from a problem to a working C++ program (S18–S29).

**Before you start:** [[Library/programming-and-algorithms/problem-solving-and-algorithms|Lecture 1.1]] (hardware, software, binary).

## 1. Programs and programmers

### 1.1 From a problem to a program

Programming starts with a **problem description**, for example: *find the biggest number in a list of numbers* (S2). To solve it you (S2):

1. work out the **steps** that solve it;
2. **implement** them, that is, write them as a program.

A computer has many applications or programs. **Programming** means writing instructions for a computer, and a **computer program** is a set of **organized, step-by-step instructions** (S3).

A **programmer** (also called a coder or developer) is the person who writes programs (S4). A good programmer needs logical, analytical and critical thinking; carefulness; the habit of exploring and trying new things; and lots of hands-on practice (S4). The slide's answer to "who was the first programmer?" is **Ada Lovelace** (S4).

### 1.2 Three kinds of instruction code

Instructions can be written at three levels (S5):

| Kind | What it looks like | Who can read it |
| --- | --- | --- |
| **Machine code** | a sequence of 0s and 1s | the computer executes it directly |
| **Pseudo-code** | natural language: "Step 1: add a, b. Step 2: compare a, c. Step 3: output a." | humans |
| **Source code** | a programming language | both: easy to read, not vague, and translatable into machine code |

> [!note] Supplementary — Why we need the middle level
> Machine code is exact but unreadable for people. Pseudo-code is readable but too vague for a machine. **Source code** sits in between: precise enough to be translated automatically, readable enough for people to write and check.

## 2. How programs are made

### 2.1 The programming cycle

Writing a program is a cycle of four activities (S6):

1. **Edit**: write the source code (implement).
2. **Compile**: translate the source code into machine code.
3. **Run**: execute the machine code to perform the task.
4. **Debug**: review the source code to fix errors, then edit again.

The slide adds: **debugging takes the most time!** (S6)

```mermaid
flowchart LR
  E["Edit / Debug<br/>(write or fix source code)"] --> C["Compile<br/>(source code to machine code)"]
  C --> R["Run<br/>(execute machine code)"]
  R -- "wrong result or error" --> E
```

> [!note] Supplementary — Two kinds of errors
> - A **compile error** means the compiler cannot understand your code (for example a missing `;`). Nothing runs until you fix it.
> - A **logic error** means the program runs but gives a wrong answer. These are harder to find, which is why debugging takes so long.

### 2.2 Programming languages

A **programming language** is an intermediate language between humans and computers: **concise and precise** (S7). There are thousands of them, so **learning programming thinking is more important than learning one language** (S7).

Languages are grouped by level and style (S8):

- **Low-level**: 1st generation, machine code; 2nd generation, assembly language.
- **High-level**:
  - **procedural**: Fortran, Pascal, C;
  - **functional**: Lisp, Haskell, F#;
  - **object-oriented**: C++, Java, C#.
- **Trends**: scripting languages (JavaScript, Python), and **AI prompts**: asking an AI to generate source code.

### 2.3 Tools: the programming environment and IDEs

A **programming environment** is a set of tools that support programming (S9):

- a **source code editor**: edits text, with syntax highlighting (colours for keywords) and code completion;
- a **compiler**: translates source code into machine code;
- a **terminal**: a command-line tool for running programs and shell commands;
- a **debugger**: runs a program **step by step** and lets you **watch memory** (the values of variables).

An **IDE** (Integrated Development Environment) combines all of these in one application (S10). It is user-friendly, needs little configuration and supports add-ins. Its downsides: heavy memory and storage use, fewer chances to learn configuration skills, a licence may be required, and some IDEs track user data (S10).

## 3. Algorithms

### 3.1 What an algorithm is

Different machines have different machine code (S11). To talk about solutions **independently of any machine**, computer science uses the **Turing machine**, an abstract machine with its own instructions, named after Alan Turing (S11). An **algorithm** is like a program for a Turing machine (S11):

- it has a **finite number of steps** that solve the problem;
- it **does not depend on a specific machine**;
- it is **more abstract** than a program.

### 3.2 Three ways to write an algorithm

An algorithm can be written in **natural language**, in **pseudo-code**, or as a **flowchart** (diagram) (S12). The slide's example computes the **factorial** of N, that is, $N! = 1 \times 2 \times \dots \times N$:

```text
Step 1: Input N.
Step 2: S = 1.
Step 3: While N > 1
            S = S * N.
            N = N - 1.
Step 4: Output S.
```

```mermaid
flowchart TD
  A["Input N"] --> B["S = 1"]
  B --> C{"N > 1 ?"}
  C -- true --> D["S = S * N"]
  D --> E["N = N - 1"]
  E --> C
  C -- false --> F["Output S"]
```

> [!example] Supplementary — Trace it with N = 5
> | Check `N > 1`? | `S = S * N` | `N = N - 1` |
> | --- | --- | --- |
> | 5 > 1 yes | 1 × 5 = 5 | 4 |
> | 4 > 1 yes | 5 × 4 = 20 | 3 |
> | 3 > 1 yes | 20 × 3 = 60 | 2 |
> | 2 > 1 yes | 60 × 2 = 120 | 1 |
> | 1 > 1 **no** → output S = **120** | | |
>
> The same algorithm in C++, one line per step:
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     int N;
>     cin >> N;                 // Step 1: input N
>     int S = 1;                // Step 2: S = 1
>     while (N > 1) {           // Step 3: while N > 1
>         S = S * N;            //           S = S * N
>         N = N - 1;            //           N = N - 1
>     }
>     cout << S << endl;        // Step 4: output S
>     return 0;
> }
> ```
>
> Run with input `5`:
>
> ```text
> 120
> ```

### 3.3 How fast is an algorithm? Complexity

An algorithm's performance changes with its input: sorting 10 numbers is quicker than sorting a million (S13). We describe the **growth rate** with **Big-O notation**, written $O(\dots)$ (S13):

- **time complexity**: how the number of instructions grows with the input size;
- **space complexity**: how the memory used grows with the input size.

The common classes, from fastest-growing last (S13): **constant** $O(1)$, **logarithmic** $O(\log n)$, **linear** $O(n)$, **polynomial** $O(n^2), O(n^3), \dots$, **exponential** $O(2^n)$, **factorial** $O(n!)$.

> [!note] Supplementary — What the classes mean in numbers
> Roughly how many steps for input size $n$:
>
> | $n$ | $\log_2 n$ | $n$ | $n^2$ | $n^3$ | $2^n$ | $n!$ |
> | --- | --- | --- | --- | --- | --- | --- |
> | 10 | ≈ 3.3 | 10 | 100 | 1 000 | 1 024 | 3 628 800 |
> | 20 | ≈ 4.3 | 20 | 400 | 8 000 | 1 048 576 | ≈ $2.4 \times 10^{18}$ |
>
> Doubling the input from 10 to 20 barely changes $\log n$, doubles $n$, multiplies $2^n$ by about a thousand, and makes $n!$ impossible to compute step by step. The factorial algorithm above is $O(n)$: its loop runs about $N$ times.

### 3.4 Algorithm first, C++ second

The **hardest part of programming** is designing a method to solve the problem; only then do we translate it into C++ (S14). So, once you understand the problem, **start by writing an algorithm** (S14).

An **algorithm** is a sequence of step-by-step instructions for a task, usually a computation (S15). It must (S15):

- **accomplish** the task;
- be **clear and easy to understand**;
- define the **steps in the order** they must be done.

While solving the problem, **ignore the details of C++** (S16). Work out the steps and **write them down in English**: those steps are the algorithm (S16). Think of it as instructions you would give to **another person** (S17).

> [!question]- Check yourself
> Write an algorithm, in plain English, for the problem on slide 2: *find the biggest number in a list*.
>
> **One answer.**
> 1. Look at the first number and remember it as `biggest`.
> 2. For each remaining number: if it is greater than `biggest`, remember it as `biggest` instead.
> 3. When there are no numbers left, output `biggest`.

## 4. Example: converting inches to millimetres

This example shows the whole path from problem to program (S18–S28).

### 4.1 Understand the problem

First, understand the problem (S18):

- **Where do the inches come from?** From the user.
- **What is the math?** mm = 25.4 × inches.
- **How should the result look?** For example: `2in convert to 50.8mm`.

### 4.2 Write the algorithm

Next, write the algorithm (S19–S21):

1. **Welcome the user**: say what the program does and what to expect.
2. **Get the number of inches**: display a prompt; read the number; display what was read (this is called an **echo**); ask whether it is correct (**confirm**); if not, repeat this step until the user is satisfied.
3. **Convert**: mm = 25.4 × inches.
4. **Display the results**, then give a **sign-off message**.

### 4.3 The shape of every C++ program

Now turn it into C++. **All programs have this form** (S22):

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

> [!note] Supplementary — What each line means
> - `#include <iostream>`: use the library for input and output (`cin`, `cout`).
> - `using namespace std;`: lets you write `cout` instead of `std::cout`.
> - `int main()`: every program starts running at `main`.
> - `{ … }`: the body, the statements to run, in order.
> - `return 0;`: ends the program and reports "finished normally".

**Comments** are notes for humans; the compiler ignores them. A header comment explains the purpose of the program (S23). C++ has two kinds (S23–S24):

```cpp
// a one-line comment: everything after // to the end of the line

/* a block comment:
   everything between the two markers,
   even across several lines */
```

### 4.4 Building the program step by step

**Variables** store values. Here we need two, of type `float` (a number with a fractional part) (S25):

```cpp
//Define variables
float inches;    //to save # inches
float mm;        //to save the result
```

Two variables of the same type may also be declared together, separated by a comma (S26): `float inches, mm;`.

**Output** uses `cout <<`. `endl` ends the line; note that it is spelled with a lowercase letter **l** (for "line"), not the digit 1 (S26):

```cpp
//Step #1, welcome the user
cout << "Welcome! We will be converting"
     << " inches to mm today " << endl;
```

**Input** uses `cin >>`. After reading, the program **echoes** the value back (S27):

```cpp
//Step #2, Get the input (prompt, read)
cout << "Please enter the number of inches "
     << " that you wish to convert: ";
cin >> inches;    //read the # inches
//echo what was entered
cout << "You entered: " << inches << "in " << endl;
```

Finally, **compute** with `*` (multiplication), display, and sign off (S28):

```cpp
//Step #3 Convert inches to millimeters
mm = 25.4 * inches;
//Step #4 Display the results
cout << inches << "in converts to " << mm << "mm " << endl;
//Step #5 Sign off message
cout << "Thank you for using CONVERT " << endl;
return 0;
```

> [!example] Supplementary — The complete program
> The slides show the program in pieces; here it is assembled. The comments `Step #1` … `Step #5` match the algorithm. (The slides' "confirm and repeat" part of step 2 needs a loop, which comes in Lecture 3.2, so it is left out here, as on the slides.)
>
> ```cpp
> #include <iostream>
> using namespace std;
> // ***********************************
> //    Introductory unit-conversion demonstration
> //    Purpose of this program is to convert
> //    inches entered in by the user into
> //    millimeters and display the results
> // ***********************************
> int main()
> {
>     //Define variables
>     float inches;    //to save # inches
>     float mm;        //to save the result
>
>     //Step #1, welcome the user
>     cout << "Welcome! We will be converting"
>          << " inches to mm today " << endl;
>
>     //Step #2, Get the input (prompt, read)
>     cout << "Please enter the number of inches "
>          << " that you wish to convert: ";
>     cin >> inches;    //read the # inches
>     //echo what was entered
>     cout << "You entered: " << inches << "in " << endl;
>
>     //Step #3 Convert inches to millimeters
>     mm = 25.4 * inches;
>
>     //Step #4 Display the results
>     cout << inches << "in converts to " << mm << "mm " << endl;
>
>     //Step #5 Sign off message
>     cout << "Thank you for using CONVERT " << endl;
>     return 0;
> }
> ```
>
> Run with input `2` (the number typed by the user does not appear in the output below):
>
> ```text
> Welcome! We will be converting inches to mm today 
> Please enter the number of inches  that you wish to convert: You entered: 2in 
> 2in converts to 50.8mm 
> Thank you for using CONVERT 
> ```

> [!warning] Supplementary — Straight quotes only
> Slides and word processors often show “curly” quotes. C++ only accepts straight quotes `"…"`. If you copy code from a slide and get strange errors, retype the quotes.

## 5. Exercises

Write the **algorithms** (steps in natural language) for these problems (S29):

1. convert a temperature from Celsius to Fahrenheit;
2. given a, b and c, find x such that $ax^2 + bx + c = 0$;
3. given a day, month and year, tell which day of the year it is.

> [!example]- Supplementary — Possible algorithms (try first!)
> **1. Celsius to Fahrenheit**
> 1. Ask the user for the temperature C in degrees Celsius; read it.
> 2. Compute F = C × 9 / 5 + 32.
> 3. Display F. (Check: 100 °C gives 212 °F; 37 °C gives 98.6 °F.)
>
> **2. Solving $ax^2 + bx + c = 0$**
> 1. Read a, b, c.
> 2. If a = 0, the equation is $bx + c = 0$: if b ≠ 0 the answer is x = −c / b; if b = 0 there is no solution when c ≠ 0, and every x is a solution when c = 0. Stop.
> 3. Compute the discriminant $D = b^2 - 4ac$.
> 4. If D < 0: no real solution. If D = 0: one solution, x = −b / (2a). If D > 0: two solutions, $x = (-b \pm \sqrt{D}) / (2a)$.
> 5. Display the result. (Check: a = 1, b = −5, c = 6 gives D = 1 and x = 2 or x = 3.)
>
> **3. Day of the year**
> 1. Read day, month and year.
> 2. List the lengths of the months: 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31.
> 3. If the year is a **leap year**, February has 29 days. A year is a leap year if it is divisible by 4 and not by 100, or if it is divisible by 400.
> 4. Add up the lengths of all months **before** the given month, then add the day.
> 5. Display the total. (Check: 29/02/2024 is day 31 + 29 = 60; 01/03/2025 is day 31 + 28 + 1 = 60; 31/12/2025 is day 365.)

## Exam focus

> [!tip] What a paper exam is likely to ask
> - **Machine code vs pseudo-code vs source code** (S5).
> - **The programming cycle** edit → compile → run → debug, and which step takes longest (S6).
> - **Properties of an algorithm**: finite, clear, ordered, machine-independent (S11, S15).
> - **Write an algorithm in natural language** for a small problem, then trace it (S12, S16–S21, S29).
> - **Order complexity classes** from $O(1)$ to $O(n!)$ (S13).
> - **Read a small C++ program**: the role of `#include`, `main`, comments, `cin`, `cout`, `endl` (S22–S28).

## Common misconceptions and important distinctions

- **"Programming = typing code."** The hard part is designing the method; write the algorithm first (S14–S16).
- **Algorithm vs. program.** An algorithm is abstract and machine-independent; a program is that algorithm written in a specific language (S11).
- **Compiling is not running.** Compiling translates the code; running executes the result (S6).
- **`endl` ends with the letter l**, not the digit 1 (S26).
- **Comments do nothing when the program runs**, but they are part of good style (S3, S23–S24).

## Summary

| Idea | In one sentence | Slides |
| --- | --- | --- |
| Program | organized step-by-step instructions for a computer | S3 |
| Machine code / pseudo-code / source code | 0s and 1s / natural language / a precise, translatable language | S5 |
| Programming cycle | edit → compile → run → debug; debugging takes longest | S6 |
| Languages | low-level (machine, assembly) and high-level (procedural, functional, object-oriented) | S7–S8 |
| Tools | editor, compiler, terminal, debugger; an IDE combines them | S9–S10 |
| Algorithm | finite, clear, ordered steps, independent of any machine | S11, S15 |
| Representations | natural language, pseudo-code, flowchart | S12 |
| Complexity | Big-O growth of time or memory: $O(1)$ … $O(n!)$ | S13 |
| Method | understand the problem → algorithm in English → C++ | S14–S28 |

## Key terms

| Term | Meaning in plain words |
| --- | --- |
| **program** | a set of ordered instructions a computer follows |
| **source code** | a program written in a programming language |
| **machine code** | instructions as 0s and 1s, run directly by the CPU |
| **pseudo-code** | an algorithm written in structured everyday language |
| **compiler** | a tool that translates source code into machine code |
| **debug** | find and fix errors |
| **IDE** | one application with an editor, compiler, terminal and debugger |
| **algorithm** | a finite sequence of clear steps that solves a problem |
| **flowchart** | a diagram of an algorithm's steps and decisions |
| **Big-O** | notation for how fast work grows with the input size |
| **variable** | a named place that stores a value |
| **comment** | a note for humans that the compiler ignores |
| **echo** | displaying the input back to the user to confirm it |

## Review questions

1. What are machine code, pseudo-code and source code? Which one does the computer run directly?
2. Name the four steps of the programming cycle. Which one takes the most time?
3. Give one example language for each of: procedural, functional, object-oriented.
4. List the tools of a programming environment. Give two drawbacks of an IDE.
5. What three properties of an algorithm are listed on slide 11? What three things must an algorithm do (slide 15)?
6. Trace the factorial algorithm of slide 12 for N = 4.
7. Order these complexity classes from slowest-growing to fastest-growing: $O(n^2)$, $O(1)$, $O(n!)$, $O(n)$, $O(2^n)$, $O(\log n)$.
8. What are the four steps of the inches-to-millimetres algorithm?
9. What is the difference between `//` and `/* … */`? What spelling mistake does slide 26 warn about?

> [!question]- Short answers
> 1. Machine code: 0s and 1s, run directly by the computer. Pseudo-code: steps in natural language for humans. Source code: a precise language, readable by people and translatable into machine code (S5).
> 2. Edit, compile, run, debug; debugging takes the most time (S6).
> 3. Procedural: C (or Fortran, Pascal); functional: Haskell (or Lisp, F#); object-oriented: C++ (or Java, C#) (S8).
> 4. Source code editor, compiler, terminal, debugger (S9). Drawbacks: heavy memory and storage use, fewer configuration skills learned, licences, tracking of user data (S10).
> 5. Finite steps; independent of a specific machine; more abstract than a program (S11). It must accomplish the task, be clear and easy to understand, and define the steps in order (S15).
> 6. S = 1 → 4 (N = 3) → 12 (N = 2) → 24 (N = 1); the loop stops and outputs 24 (S12).
> 7. $O(1)$, $O(\log n)$, $O(n)$, $O(n^2)$, $O(2^n)$, $O(n!)$ (S13).
> 8. Welcome the user; get the inches (prompt, read, echo, confirm); convert with mm = 25.4 × inches; display the result and a sign-off (S19–S21).
> 9. `//` comments to the end of the line; `/* … */` can span several lines (S23–S24). `endl` ends with a lowercase letter l, not the digit 1 (S26).

## References

- Lecture slides: `Programming: weekly slides 1b (local source)` (*Week 1b: Introduction (cont.)*, slides 1–29), Programming & Algorithmic Thinking Introduction to Computer Science (course material, not published).
- Programming & Algorithmic Thinking syllabus: `Programming & Algorithmic Thinking syllabus (local source)`, §5 teaching plan and §7 textbooks.
- Stephen Prata, *C++ Primer Plus*, SAMS.
- Walter Savitch, *Absolute C++*, 6th ed., Addison-Wesley.

Previous: [[Library/programming-and-algorithms/problem-solving-and-algorithms|Lecture 1.1]] · Next: [[Library/programming-and-algorithms/cpp-overview-and-basics|Lecture 1.3]] · Course: [[Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
