---
title: "Lecture 2.1 — Standard I/O, Output Formatting, and Text Files"
note_id: cs160-lecture-2-1
lang: en
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "2.1"
order: 21
sources:
  - "CS160_Week2b.pdf (slides 1–41)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Prata, C++ Primer Plus, 6th ed., Chapter 6 (§6.8 Simple File Input/Output) and Chapter 17 (Input, Output, and Files)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs160, io, formatting, fstream, text-files, lecture]
publish: true
---

> [!info] How to read this note
> **Source.** Lecture slides `CS160_Week2b.pdf` (41 slides). A reference such as **(S12)** points to slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture content with slide references. Blocks and sections titled **Supplementary** contain explanations, worked code, edge-case analyses, and Python simulations added for study; they are not part of the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Prerequisite.** [[Courses/CS160/Lecture-1-3-Cpp-Overview-and-Basics|Lecture 1.3]]: C++ program structure, variables, fundamental data types, and introductory `cin`/`cout`.

## Overview

This lecture corresponds to Topic 2 of the CS160 teaching plan (*"Inputs & Outputs: Formatting & Text file"*, syllabus §5; inferred from the deck title `Week 2b: Input, Output & Text file`, **S1**). After introducing how programs exchange data with external devices through **streams**, the lecture covers three areas (**S2**):

1. **Standard input and output** — pre-defined streams (`std::cin`, `std::cout`, `std::cerr`), command-line redirection, and C++ extraction/insertion syntax.
2. **Output formatting** — controlling significant digits, field width, alignment, trailing zeros (`showpoint`), and fixed-point decimal notation (`fixed`) via stream member functions and `<iomanip>` manipulators.
3. **External text files** — persisting data beyond main memory by connecting `ifstream` and `ofstream` objects (`<fstream>`) to `.txt` files for writing, appending, and reading until end-of-file (`eof()`).

**Learning objectives.** After this lecture you should be able to:

- explain what an I/O stream is and identify the three standard streams in C and C++;
- redirect standard input and standard output from the command line;
- format floating-point numbers and column widths using `precision`/`setprecision`, `width`/`setw`, `ios::showpoint`, and `ios::fixed`/`fixed`;
- distinguish temporary main memory from persistent secondary storage and describe the structure of a text file;
- declare, open (overwrite or append with `ios::app`), check, read/write, and close `ifstream` and `ofstream` streams;
- detect end-of-file safely when reading text files and avoid the common `eof()` loop trap.

## 1. Standard input and output streams

### 1.1 I/O devices and streams

A program sits between input hardware and output hardware in the data-flow pipeline **(S3)**:

$$\text{Input device} \longrightarrow \text{Program / Application} \longrightarrow \text{Output device}$$

- **I/O devices** are hardware components that communicate with a program **(S3)**:
  - *Input devices*: keyboard, mouse, file, and so on.
  - *Output devices*: screen, printer, file, and so on.
- A **stream** is a logical connection between a program and an I/O device **(S3)**:
  - an **input stream** connects to an input device to read data into the program;
  - an **output stream** connects to an output device to write results out of the program.

### 1.2 Standard streams and redirection

Every program starts with three pre-defined **standard streams** **(S4)**:

| Role | C (`<stdio.h>`) | C++ (`<iostream>`) | Default terminal device |
| --- | --- | --- | --- |
| Standard input (`#0`) | `stdin` | `std::cin` | Keyboard |
| Standard output (`#1`) | `stdout` | `std::cout` | Display |
| Standard error (`#2`) | `stderr` | `std::cerr` | Display |

By default, these streams are attached to the text terminal **(S4)**:

```mermaid
flowchart LR
    subgraph Terminal["Text terminal"]
        K["Keyboard"]
        D["Display"]
    end
    P(("Program"))
    K -- "#0 stdin" --> P
    P -- "#1 stdout" --> D
    P -- "#2 stderr" --> D
```

Standard streams can be used with their default terminal devices or **redirected** to other devices or files at the shell prompt **(S4)**:

```bash
program.exe < input.txt > output.txt
```

Here `< input.txt` feeds `stdin`/`std::cin` from `input.txt`, and `> output.txt` sends `stdout`/`std::cout` to `output.txt` without changing a single line of C++ source code.

> [!note] Supplementary — why `stderr` (`#2`) is separate from `stdout` (`#1`)
> Because `std::cerr` writes to descriptor `#2` rather than `#1`, redirecting `stdout` with `> output.txt` keeps error messages visible on the terminal display instead of mixing diagnostic warnings into the program's normal output file.

### 1.3 Reading and writing in C++

In C++, input and output use the stream extraction (`>>`) and insertion (`<<`) operators **(S5)**:

- **Read syntax:** `std::cin >> var1 [>> var2 ...];`
- **Write syntax:** `std::cout << <format> [<< <format> ...];`

Items sent to `std::cout` can be text literals, variables, or **control (escape) characters** such as `\n` (newline), `\t` (tab), `\\` (backslash), and `\"` (double quote) **(S5)**. Unlike C's `printf`/`scanf`, **explicit type format specifiers** (such as `%d` or `%f`) are not needed in C++ because `>>` and `<<` automatically adapt to each variable's type **(S5)**.

## 2. Formatting input and output

### 2.1 Overview of `<iomanip>` and `<format>`

The `<iomanip>` header provides stream manipulators for controlling output appearance, complementing member functions on `cout` **(S6)**:

- **Alignment:** `std::left`, `std::right`, `std::internal`
- **Write width:** `std::setw(n)` or `cout.width(n)`
- **Float precision:** `std::setprecision(k)` or `cout.precision(k)`
- **C++20 formatting:** `std::format(<format>)` from the `<format>` library **(S6)**

> [!note] Supplementary — sticky vs. single-use manipulators and alignment
> Most formatting flags and `precision` settings are **sticky**: once set, they stay in effect for all subsequent outputs on that stream until changed or unset. Field **width** (`setw(n)` / `cout.width(n)`) is the major exception—it applies only to the **very next** output operation and immediately resets to `0`.
>
> Slide 6 lists three alignment manipulators (`std::left`, `std::right`, `std::internal`). When a field width is wider than the value printed:
> - `std::right` (the default for numbers and strings) puts padding on the **left**;
> - `std::left` puts padding on the **right**;
> - `std::internal` puts padding **between** the sign (or base prefix) and the digits.
>
> Verified with `g++ -std=c++17`:
>
> ```cpp
> #include <iostream>
> #include <iomanip>
> using namespace std;
>
> int main() {
>     cout << '[' << setw(8) << right    << -42 << "]\n"; // [     -42]
>     cout << '[' << setw(8) << left     << -42 << "]\n"; // [-42     ]
>     cout << '[' << setw(8) << internal << -42 << "]\n"; // [-     42]
>     return 0;
> }
> ```

### 2.2 Floating-point precision

By default in C++, real numbers are displayed with **no more than 6 digits** plus the decimal point — that is, **6 significant digits** in addition to the decimal point and a minus sign if negative **(S7)**.

Consider the default-precision snippet on **S8**:

```cpp
float test;
cout << "Please enter a real number";
cin >> test;
cout << test;
```

| Input **(S8)** | Resulting Output **(S8)** | Significant digits shown |
| --- | --- | --- |
| `1.23456789` | `1.23457` | 6 (`1`, `2`, `3`, `4`, `5`, `7` — rounded) |
| `10.23456789` | `10.2346` | 6 |
| `100.23456789` | `100.235` | 6 |
| `1000.23456789` | `1000.23` | 6 |
| `100000.23456789` | `100000` | 6 (fractional part omitted) |

We can change the precision to 3 using the member function `cout.precision(3);` **(S9)**:

```cpp
float test;
cout << "Please enter a real number";
cout.precision(3); // 3 instead of 6 !!!
cin >> test;
cout << test << endl;
```

| Input **(S9)** | Resulting Output (`precision(3)`) **(S9)** | Note |
| --- | --- | --- |
| `1.23456789` | `1.23` | 3 significant digits |
| `10.23456789` | `10.2` | 3 significant digits |
| `100.23456789` | `100` | 3 significant digits |
| `10000.23456789` | `1e+04` | Exponential notation ($1 \times 10^4$) |

Equivalently, we can include `<iomanip>` and insert the `setprecision(3)` manipulator directly into the `cout` chain **(S10)**:

```cpp
#include <iomanip>
float test;
cout << "Please enter a real number";
cin >> test;
cout << setprecision(3) << test << endl;
```

There is **no behavioral difference** between calling `cout.precision(3)` and writing `cout << setprecision(3)` **(S10)**.

> [!note] Supplementary — why `10000.23456789` switches to `1e+04` at precision 3
> In default floating-point mode (neither `fixed` nor `scientific` active), C++ displays up to $p$ **significant** digits. Because `10000.23456789` needs 5 digits just for its integer part (`10000`), it cannot be written in ordinary decimal form with only $p = 3$ significant digits without losing magnitude—so the stream automatically switches to **exponential (scientific) notation** (`1e+04`). Also note that `float` (IEEE 754 single precision, ~7 decimal digits) already rounds the stored value on input; all slide outputs above match `g++ -std=c++17` execution.

### 2.3 Field width

Field width sets the minimum number of characters used for an output item via `cout.width(size);` **(S11)**:

- If the value being displayed needs more characters than `size`, a **larger width is used automatically** so no information is truncated or lost **(S11)**.
- **Important:** Width is **only in effect for the next output** operation **(S11)**.

Example using `cout.width(10);` **(S12)**:

```cpp
float test;
cout.precision(4);
cin >> test;
cout.width(10);
cout << test << endl;
cout << test << endl;
```

For input `1.23456789`, the first line prints `     1.235` (5 leading spaces + 5 characters = 10 characters, right-aligned) and the second line prints `1.235` with no extra padding because width reset after the first output **(S12)**:

```text
     1.235
1.235
```

Using `<iomanip>`, `setw(10)` does the exact same thing inline **(S13)**:

```cpp
#include <iomanip>

float test;
cout.precision(4);
cin >> test;
cout << setw(10) << test << endl;
cout << test << endl;
```

### 2.4 Trailing zeros: `showpoint`

By default, trailing zeros in the fractional part of a real number are discarded when displayed — for example, `1.2300` prints as `1.23` even when precision is 3 or greater **(S14)**.

To keep trailing zeros (and always show the decimal point), turn on the `ios::showpoint` format flag with `cout.setf(ios::showpoint);`, and turn it off again with `cout.unsetf(ios::showpoint);` **(S14–S15)**:

```cpp
float test;
cout.precision(4);
cout.setf(ios::showpoint);
cin >> test;
cout << test << endl;
cout.unsetf(ios::showpoint); // reset...
cout << test << endl;
```

For input `1.2300`, the first `cout` outputs `1.230` (4 significant digits including the trailing zero), and after `unsetf(ios::showpoint)` the second outputs `1.23` **(S15)**.

### 2.5 Fixed-point notation: `fixed`

When formatting currency ("dollars and cents") or fixed-decimal tables, we want `precision` to count digits **after the decimal point** rather than total significant digits **(S16)**. Setting the `ios::fixed` flag inside `ios::floatfield` switches `precision` to this meaning **(S16)**:

```cpp
cout.setf(ios::fixed, ios::floatfield);
cout.precision(2);
cout << test << endl;
```

| Input **(S16–S17)** | Resulting Output (`fixed`, precision `2`) **(S16–S17)** |
| --- | --- |
| `1.2300` | `1.23` |
| `1.20` | `1.20` |

With manipulators, the shorthand is **(S17)**:

```cpp
cout << fixed << setprecision(2) << test << endl;
```

Notice that in `fixed` mode, trailing zeros after the decimal point (such as `.20`) are preserved automatically up to the specified number of decimal places **(S16–S17)**.

## 3. External text files

### 3.1 Main memory vs. secondary storage

So far, programs have stored variables only in **main memory** and communicated only with standard-in (keyboard) and standard-out (terminal screen) **(S18)**. There is a crucial difference between main memory and secondary storage **(S19–S20)**:

- **Main memory (RAM)** is temporary and volatile: every time a program terminates, variable values are lost and the next run starts from scratch; powering down the computer erases everything in main memory **(S19)**.
- **Secondary storage** (disks, SSDs) is persistent: data written to **files** remains after the program exits and even after the computer is powered down (barring disk failure), so it can be read back on future runs for as long as needed **(S20)**.

We organize data on secondary storage by creating named **files** inside directories on a disk; alongside standard I/O, **text files** let our programs store and retrieve persistent data **(S21)**.

### 3.2 What is a text file?

A **text file** holds the same kind of human-readable character data that appears on a terminal screen **(S22)**:

- It is a **stream of characters**, organized **line by line** **(S22)**.
- Lines are separated by end-of-line characters (`'\n'`), which determine how many characters sit on each line and how many lines the file has **(S22)**.
- Every file has a **filename** in its directory, commonly ending with the `.txt` extension for plain text files **(S24)**.

To work with a text file in C++, we must **(S23–S24)**:

1. include the file-stream library header;
2. declare file input/output stream variables to use in place of `cin` and `cout`;
3. attach each stream variable to a specific filename in our directory.

### 3.3 File streams in `<fstream>`

Step 1 is including `<fstream>`, which provides file stream classes for reading from and writing to external files **(S25)**:

```cpp
#include <fstream>
```

Conceptually, `cin` and `cout` are themselves just pre-defined stream variables **(S26)**:

| Stream | Kind | Standard stream (`<iostream>`) | File stream (`<fstream>`) |
| --- | --- | --- | --- |
| Input | Reads data into program | `cin` (type `istream`) **(S26)** | e.g., `fin` (type `ifstream`) **(S27–S28)** |
| Output | Writes data out of program | `cout` (type `ostream`) **(S26)** | e.g., `fout` (type `ofstream`) **(S27–S28)** |

Step 2 declares our own file stream variables **(S27–S28)**:

```cpp
ifstream fin;   // input file stream (for reading)
ofstream fout;  // output file stream (for writing)
```

Step 3 attaches a stream variable to an actual file on disk by **opening** it **(S29)**. The filename passed to `open(...)` can be a constant, a string literal (e.g., `"output.txt"`), or a character array read from standard input **(S29)**.

### 3.4 Opening, writing, appending, and closing output files

To open a text file for writing and verify that it opened successfully **(S30)**:

```cpp
#include <fstream>
// do something...
ofstream fout;
fout.open("output.txt");
if (fout) {
    // do something...
}
```

**Important behavior of default `open` (S31):**

- Calling `fout.open("output.txt")` opens the file as if it were a **blank piece of paper**, starting from the beginning **(S31)**.
- If `"output.txt"` already existed with previous data, **that data is lost (truncated) immediately** when `open` is called **(S31)**.
- If `"output.txt"` did not exist yet, `open` creates a **new** file **(S31)**.

**Appending instead of overwriting (S32):** To keep existing contents and add new data at the end, pass `ios::app` as the second argument to `open`:

```cpp
ofstream fout;
fout.open(filename, ios::app);
if (fout) {
    fout << data << endl;
    // ...
}
```

Once opened, using `fout` works just like `cout` — except output is saved to the file instead of appearing on the terminal **(S33)**. When finished writing, always close the file **(S33)**:

```cpp
fout.close(); // parens are necessary!
```

### 3.5 Reading from text files and end-of-file (EOF)

Reading from a text file follows the same three steps as writing **(S35–S36)**:

1. Include `<fstream>` **(S35)**.
2. Declare an input file stream, e.g., `ifstream fin;` **(S35)**.
3. Open the file, check `if (fin)` to verify it opened properly (for example, that the file exists and is readable), and read with `fin >> some_variable;` using the exact same rules as `cin` **(S36)**.

**When do we stop reading? (S37–S38)**

With keyboard input, we can prompt the user when they are finished, whereas with a file we detect **end of file (EOF)** **(S37)**:

- "End of file" is **not** a special text marker written inside the file, nor is it something the program actually "reads" **(S37)**.
- Instead, when a read operation tries to read past the end of the file and fails because no more data remains, the stream's **end-of-file flag** is set **(S38)**.
- We can inspect this flag with `fin.eof()` **(S38)**:
  - `fin.eof()` is `true` if a previous read failed due to reaching end of file;
  - `!fin.eof()` is `true` if the previous read did not fail due to end of file.

When finished reading from the file, close the stream **(S39)**:

```cpp
fin.close(); // parens are necessary!
```

> [!warning] Supplementary — the `while (!fin.eof())` trap vs. `while (fin >> x)`
> Beginners often write `while (!fin.eof()) { fin >> x; ... }` based on `eof()`. That pattern has a classic off-by-one bug: after reading the **last** token in `"10 20 30\n"`, the trailing `'\n'` has not been consumed yet, so `fin.eof()` is still `false`! The loop enters one extra iteration, `fin >> x` fails at EOF (leaving `x` equal to `30`), and the body processes `30` **a second time**.
>
> **Idiomatic C++:** put the extraction expression itself in the loop condition — `while (fin >> x)`. The expression `fin >> x` evaluates to `true` only if reading `x` actually succeeded, and `false` as soon as EOF (or invalid input) stops the read.
>
> Verified with `g++ -std=c++17` on a file containing `"10 20 30\n"`:
>
> ```text
> while (!fin.eof()): 10 20 30 30
> while (fin >> x):   10 20 30
> ```

> [!example] Supplementary — complete C++ write, append, and read workflow
> The following self-contained program creates a text file, appends a third record with `ios::app`, and reads all records back using `while (fin >> name >> score)` and `<iomanip>` formatting. Compiled and verified with `g++ -std=c++17`:
>
> ```cpp
> #include <iostream>
> #include <iomanip>
> #include <fstream>
> #include <string>
> using namespace std;
>
> int main() {
>     const char* path = "scores.txt";
>
>     // 1. Write (creates or overwrites)
>     ofstream fout;
>     fout.open(path);
>     if (fout) {
>         fout << "Alice 9.5\n";
>         fout << "Bob 8.25\n";
>         fout.close();
>     }
>
>     // 2. Append
>     ofstream fapp;
>     fapp.open(path, ios::app);
>     if (fapp) {
>         fapp << "Carol 7.75\n";
>         fapp.close();
>     }
>
>     // 3. Read until failure (idiomatic EOF loop)
>     ifstream fin;
>     fin.open(path);
>     if (fin) {
>         string name;
>         double score;
>         cout << fixed << setprecision(2);
>         while (fin >> name >> score) {
>             cout << left << setw(8) << name << right << setw(6) << score << '\n';
>         }
>         fin.close();
>     }
>     return 0;
> }
> ```
>
> Output:
>
> ```text
> Alice     9.50
> Bob       8.25
> Carol     7.75
> ```

## 4. In-lecture exercises

### 4.1 Exercise 1: Body Mass Index (BMI)

Write a C/C++ program to calculate the Body Mass Index (BMI) **(S40)**:

- Enter weight in kilograms and height in meters.
- Calculate and print out the BMI with **2 digits of precision after the floating point**.
- Formula: $\text{BMI} = \dfrac{\text{weight (kg)}}{(\text{height (m)})^2}$ **(S40)**.

> [!example]- Supplementary — Worked solution (Exercise 1)
> Use `fixed << setprecision(2)` from `<iomanip>` so `setprecision(2)` applies strictly to digits after the decimal point (e.g., weight `65.0` kg, height `1.72` m gives `BMI = 21.97`):
>
> ```cpp
> #include <iostream>
> #include <iomanip>
> using namespace std;
>
> int main() {
>     double weight, height;
>     cout << "Enter weight (kg) and height (m): ";
>     cin >> weight >> height;
>
>     double bmi = weight / (height * height);
>     cout << fixed << setprecision(2) << "BMI = " << bmi << '\n';
>     return 0;
> }
> ```

### 4.2 Exercise 2: Caesar Cipher

In Roman times, Julius Caesar encrypted letters by shifting each letter forward in the alphabet by 3 positions: for example, `'A'` becomes `'D'`, and `'X'` wraps around to `'A'` **(S41)**.

Implement a program that takes an uppercase letter `'A'` to `'Z'` and a shift count (e.g., `3`), and prints the encrypted character to the screen **(S41)**.

> [!example]- Supplementary — Worked solution (Exercise 2)
> Convert `'A'`..`'Z'` to a zero-based offset `ch - 'A'` in $[0, 25]$, add the shift modulo `26`, and add `'A'` back. Normalizing with `((shift % 26) + 26) % 26` also handles shifts $\ge 26$ or negative shifts cleanly (verified: `'A'` + `3` $\to$ `'D'`, `'X'` + `3` $\to$ `'A'`, `'B'` + `-3` $\to$ `'Y'`):
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     char ch;
>     int shift;
>     cout << "Enter an uppercase letter (A-Z) and shift: ";
>     cin >> ch >> shift;
>
>     int normalized = ((shift % 26) + 26) % 26;
>     char encrypted = static_cast<char>('A' + (ch - 'A' + normalized) % 26);
>     cout << encrypted << '\n';
>     return 0;
> }
> ```

## 5. Supplementary — formatting and text-file simulation in Python

The Python script below uses only the standard library (`pathlib`, `tempfile`) to reproduce the slide formatting rules (default 6 significant digits, `precision(3)` with scientific fallback, `setw(10)` right-alignment, `fixed` + `setprecision(2)`), write and append to a temporary `.txt` file, read it cleanly to EOF, and verify both in-lecture exercises.

```python
import pathlib
import tempfile

# 1. C++-style precision and width formatting comparison (S8-S17)
samples8 = [1.23456789, 10.23456789, 100.23456789, 1000.23456789, 100000.23456789]
samples9 = [1.23456789, 10.23456789, 100.23456789, 10000.23456789]
print("default (6 sig):", [f"{x:.6g}" for x in samples8])
print("precision(3):   ", [f"{x:.3g}" for x in samples9])
print("setw(10) p(4):  ", f"[{1.23456789:>10.4g}]")
print("fixed p(2):     ", [f"{x:.2f}" for x in (1.2300, 1.20)])

# 2. Text-file write, append, and EOF reading (S30-S39)
with tempfile.TemporaryDirectory() as tmp:
    path = pathlib.Path(tmp) / "scores.txt"
    with path.open("w", encoding="utf-8") as fout:
        fout.write("Alice 9.5\nBob 8.25\n")
    with path.open("a", encoding="utf-8") as fapp:
        fapp.write("Carol 7.75\n")

    rows = []
    with path.open("r", encoding="utf-8") as fin:
        for line in fin:
            name, raw_score = line.split()
            rows.append((name, float(raw_score)))

    avg = sum(score for _, score in rows) / len(rows)
    print(f"rows={len(rows)} avg={avg:.2f}")

# 3. Exercises 1 and 2 spot-checks (S40-S41)
bmi = 65.0 / (1.72 ** 2)
shift_upper = lambda ch, k: chr(ord("A") + (ord(ch) - ord("A") + k) % 26)
print(f"BMI={bmi:.2f} Caesar=('A'+3->{shift_upper('A', 3)}, 'X'+3->{shift_upper('X', 3)})")
# default (6 sig): ['1.23457', '10.2346', '100.235', '1000.23', '100000']
# precision(3):    ['1.23', '10.2', '100', '1e+04']
# setw(10) p(4):   [     1.235]
# fixed p(2):      ['1.23', '1.20']
# rows=3 avg=8.50
# BMI=21.97 Caesar=('A'+3->D, 'X'+3->A)
```

## Common misconceptions and important distinctions

- **Significant digits vs. decimal places:** Without `fixed`, `setprecision(k)` / `cout.precision(k)` sets the maximum number of **significant digits** in total (default `6`), not digits after the decimal point. Add `fixed` (`cout.setf(ios::fixed, ios::floatfield)`) when you want `k` digits after the decimal point.
- **`setw(n)` / `cout.width(n)` is NOT sticky:** Unlike `setprecision`, `fixed`, `left`, or `showpoint`, field width applies **only to the very next** insertion and resets to `0` afterward. Also, `setw(n)` never truncates a longer value; it widens the output instead.
- **`ofstream::open(filename)` truncates by default:** Opening an existing file without `ios::app` erases its previous contents immediately; use `fout.open(filename, ios::app)` when you want to append.
- **EOF is not a stored character:** There is no "EOF token" written at the end of a text file; the EOF flag becomes `true` only **after** a read tries to go past the end of the file and fails. Therefore `while (fin >> x)` is safer than `while (!fin.eof())`.
- **`close()` requires parentheses:** Calling `fout.close;` (without `()`) does not close the file; write `fout.close();` and `fin.close();`.

## Summary

- Streams connect programs to I/O devices; C++ defines three standard streams (`std::cin`, `std::cout`, `std::cerr` in `<iostream>`), which can be redirected at the shell (`<`, `>`).
- `<iomanip>` manipulators (`setw`, `setprecision`, `left`, `right`, `internal`, `fixed`) and `ios` flags (`showpoint`) format output without C-style type format strings; `precision` counts significant digits by default or decimal places when `fixed` is active, while `width`/`setw` applies only to the next item.
- Text files in secondary storage store lines of characters separated by `'\n'` so data persists across program runs and power cycles.
- File I/O uses `<fstream>` (`ifstream` for reading, `ofstream` for writing), following the lifecycle: declare $\to$ `open(...)` (optionally with `ios::app`) $\to$ check `if (fin)` / `if (fout)` $\to$ read/write with `>>`/`<<` $\to$ `close()`.

## Review questions

1. Name the three standard streams in C and their C++ equivalents, and explain what `program.exe < input.txt > output.txt` does.
2. With default formatting (`precision(6)`), what does `cout << test;` print for `1.23456789` and `100000.23456789`? What changes if `cout.precision(3);` is set and `10000.23456789` is printed?
3. Explain why `cout << setw(10) << test << endl; cout << test << endl;` pads only the first line, and what happens if `test` needs more than 10 characters to print.
4. Distinguish between `cout.setf(ios::showpoint)` and `cout << fixed << setprecision(2)` when printing `1.20` and `123.456`.
5. What happens to an existing file when you call `fout.open("output.txt");` versus `fout.open("output.txt", ios::app);`?
6. Why is `while (fin >> x)` preferred over `while (!fin.eof())` when reading values from a text file?

> [!question]- Short answers
> 1. C: `stdin`, `stdout`, `stderr` (`<stdio.h>`); C++: `std::cin`, `std::cout`, `std::cerr` (`<iostream>`). The command redirects `stdin` to read from `input.txt` and `stdout` to write to `output.txt`.
> 2. `1.23457` and `100000` (6 significant digits). With `precision(3)`, `10000.23456789` switches to scientific notation and prints `1e+04`.
> 3. Field width (`width`/`setw`) applies only to the next output operation and then resets. If the value does not fit in 10 characters, C++ expands the field width automatically to prevent data loss.
> 4. `showpoint` keeps trailing zeros up to the current number of **significant digits** (e.g., at default precision 6, `1.20` prints `1.20000` and `123.456` prints `123.456`). `fixed << setprecision(2)` fixes **2 digits after the decimal point** (`1.20` prints `1.20`, `123.456` prints `123.46`).
> 5. Default `fout.open("output.txt")` erases (truncates) existing contents immediately (or creates the file if missing). Passing `ios::app` preserves existing contents and appends new writes to the end.
> 6. `eof()` only becomes `true` after a read fails past EOF; checking `!fin.eof()` before reading can execute one extra loop iteration after reading the last item if trailing whitespace/newlines remain. `while (fin >> x)` enters the loop only when a read actually succeeds.

## References

- Lecture slides: `CS160_Week2b.pdf`, CS160 Introduction to Computer Science (private course material, not published).
- Course syllabus: `APCS_CS160_Course syllabus_2025.pdf`, §5 Teaching plan (Topic 2: *Inputs & Outputs: Formatting & Text file*, private).
- Stephen Prata, *C++ Primer Plus*, 6th ed., Sams Publishing, 2011 — Chapter 6 (§6.8 *Simple File Input/Output*) and Chapter 17 (*Input, Output, and Files*).
- Walter Savitch, *Absolute C++*, 6th ed., Addison-Wesley (listed in syllabus §7).

Previous: [[Courses/CS160/Lecture-1-3-Cpp-Overview-and-Basics|Lecture 1.3]] · Course: [[Courses/CS160/index|CS160]]
