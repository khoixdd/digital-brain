---
title: Lecture 2.1 — Standard I/O, Output Formatting, and Text Files
note_id: programming-and-algorithms-io-formatting-and-text-files
lang: en
type: article
order: 21
sources:
  - "Programming: weekly slides 2b (local source) (slides 1–41)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Prata, C++ Primer Plus, 6th ed., Chapter 6 (§6.8 Simple File Input/Output) and Chapter 17 (Input, Output, and Files)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - programming-and-algorithms
  - io
  - formatting
  - fstream
  - text-files
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> - **Source.** The lecture slides `Programming: weekly slides 2b (local source)`. **(S12)** means "slide 12".
> - **Lecture vs. extra help.** Normal text explains what the slides say. Boxes titled **Supplementary** are extra help that is not on the slides. Boxes titled **Going further** are optional.
> - **Every program here was compiled and run** with `g++ -std=c++17`; the output shown is the real output. All the input/output tables from the slides were re-run and match.
> - **Status.** Not yet checked line by line against the slides by the site owner.

## Why this lecture matters

So far your programs read from the keyboard and print to the screen, and they print numbers however C++ chooses. Two problems follow. First, the output is often ugly: `1.23457` when you wanted a price like `1.20`. Second, everything is **forgotten** when the program ends. This lecture fixes both: you learn to **format** output, and to **save data to files and read it back**.

The lecture in three parts:

1. streams and standard input/output (S3–S5);
2. formatting output: precision, width, trailing zeros, fixed notation (S6–S17);
3. text files: writing, appending, reading, end of file (S18–S39); then two exercises (S40–S41).

**Before you start:** [[Library/programming-and-algorithms/cpp-overview-and-basics|Lecture 1.3]] (`cin`, `cout`, variables) and [[Library/programming-and-algorithms/problem-solving-and-algorithms|Lecture 1.1]] (memory vs. storage).

## 1. Streams and standard input/output

### 1.1 What a stream is

Data flows **input device → program → output device** (S3). An **I/O device** is hardware that communicates with the program: input devices include the keyboard, the mouse and **files**; output devices include the screen, the printer and **files** (S3).

A **stream** is the connection between the program and a device (S3):

- an **input stream** connects to an input device so the program can **read** data;
- an **output stream** connects to an output device so the program can **write** results.

> [!note] Supplementary — An analogy
> Think of a stream as a pipe. Characters flow through it one after another. Your program does not need to know whether the other end of the pipe is a keyboard or a file: it reads and writes the same way.

### 1.2 Standard streams and redirection

Every program starts with **standard streams** already defined (S4):

| | C (`<stdio.h>`) | C++ (`<iostream>`) |
| --- | --- | --- |
| standard input | `stdin` | `std::cin` |
| standard output | `stdout` | `std::cout` |
| standard error | `stderr` | `std::cerr` |

By default they are the keyboard and the screen, but they can be **redirected** to other devices (S4). For example, this command runs a program that reads from `input.txt` instead of the keyboard and writes to `output.txt` instead of the screen:

```bash
program.exe < input.txt > output.txt
```

### 1.3 Reading and writing in C++

The syntax (S5):

```text
Read:  std::cin >> var1 [>> var2 …];
Write: std::cout << <format> [<< <format> …];
```

What you write can be text, a variable, or a **control character** such as `\n` (new line), `\t` (tab), `\\` (a backslash) or `\"` (a double quote) (S5). Unlike C's `printf`, C++ **does not need a type format** such as `%d`: `cout` knows the type of what it prints (S5).

## 2. Formatting output

### 2.1 The tools

The library `<iomanip>` provides (S6):

- **alignment**: `std::left`, `std::right`, `std::internal`;
- **width** of the next item: `std::setw(n)` or `cout.width(n)`;
- **precision** of real numbers: `std::setprecision(k)` or `cout.precision(k)`;
- in C++20 there is also `std::format` (library `<format>`).

### 2.2 Default precision: 6 significant digits

By default, real numbers are shown with **at most 6 significant digits**, plus the decimal point and a minus sign if negative (S7). **Significant digits** count from the first non-zero digit, before and after the decimal point together.

```cpp
float test;
cout << "Please enter a real number";
cin >> test;
cout << test;
```

| Input | Output |
| --- | --- |
| 1.23456789 | 1.23457 |
| 10.23456789 | 10.2346 |
| 100.23456789 | 100.235 |
| 1000.23456789 | 1000.23 |
| 100000.23456789 | 100000 |

(S8) Each output has 6 digits in total, rounded. In the last row, 6 digits are used up before the decimal point, so the fraction disappears.

### 2.3 Changing the precision

`cout.precision(3)` shows 3 significant digits instead of 6 (S9):

| Input | Output with precision 3 |
| --- | --- |
| 1.23456789 | 1.23 |
| 10.23456789 | 10.2 |
| 100.23456789 | 100 |
| 10000.23456789 | 1e+04 |

(S9) The last number needs 5 digits before the point, more than 3, so C++ switches to **exponential notation**: `1e+04` means $1 \times 10^4$.

`setprecision` does the same as a **manipulator**, something you put inside the `<<` chain; it needs `#include <iomanip>`. There is no difference between `cout.precision(3)` and `cout << setprecision(3)` (S10). The setting stays until you change it.

### 2.4 Width

`cout.width(size)` sets the **width of the field**, the number of character positions the next item occupies; the item is padded with spaces, on the left by default (S11). Two rules (S11):

- if the item does not fit, a larger width is used, so **no information is lost**;
- **the width applies only to the next output**.

```cpp
float test;
cout.precision(4);
cin >> test;
cout.width(10);
cout << test << endl;
cout << test << endl;
```

With input `1.23456789` (S12):

```text
     1.235
1.235
```

The first line is 10 characters wide (5 spaces + `1.235`); the second line has no width any more. `cout << setw(10) << test` is the manipulator version (S13).

### 2.5 Trailing zeros

Trailing zeros of real numbers are **dropped** when displayed: the input `1.2300` prints as `1.23` (S14). To keep them, turn on `showpoint` (S14–S15):

```cpp
float test;
cout.precision(4);
cout.setf(ios::showpoint);
cin >> test;
cout << test << endl;
cout.unsetf(ios::showpoint); //reset...
cout << test << endl;
```

With input `1.2300` this prints `1.230` (4 significant digits, zeros kept), then `1.23` after `unsetf` turns the option off (S15).

### 2.6 Dollars and cents: fixed notation

Precision has **another meaning** in **fixed** notation (S16). After

```cpp
cout.setf(ios::fixed, ios::floatfield);
cout.precision(2);
```

the precision counts **digits after the decimal point**, and zeros are kept. So `1.2300` prints as `1.23` and `1.20` prints as `1.20` (S16–S17). The shorter way (S17):

```cpp
cout << fixed << setprecision(2) << test << endl;
```

This is the usual way to print money.

> [!example] Supplementary — All the slide tables in one program
> ```cpp
> #include <iomanip>
> #include <iostream>
> using namespace std;
>
> int main() {
>     float inputs[] = {1.23456789f, 10.23456789f, 100.23456789f, 1000.23456789f, 100000.23456789f};
>
>     cout << "default precision (6):\n";
>     for (float t : inputs) cout << t << '\n';
>
>     cout << "precision(3):\n";
>     cout.precision(3);
>     for (float t : {1.23456789f, 10.23456789f, 100.23456789f, 10000.23456789f}) cout << t << '\n';
>
>     cout << "width(10), then no width:\n";
>     float test = 1.23456789f;
>     cout.precision(4);
>     cout.width(10);
>     cout << test << endl;
>     cout << test << endl;
>
>     cout << "showpoint:\n";
>     test = 1.23f;
>     cout.setf(ios::showpoint);
>     cout << test << endl;
>     cout.unsetf(ios::showpoint);
>     cout << test << endl;
>
>     cout << "fixed with 2 digits after the point:\n";
>     cout << fixed << setprecision(2);
>     cout << 1.23f << '\n' << 1.2f << '\n';
>     return 0;
> }
> ```
>
> Output:
>
> ```text
> default precision (6):
> 1.23457
> 10.2346
> 100.235
> 1000.23
> 100000
> precision(3):
> 1.23
> 10.2
> 100
> 1e+04
> width(10), then no width:
>      1.235
> 1.235
> showpoint:
> 1.230
> 1.23
> fixed with 2 digits after the point:
> 1.23
> 1.20
> ```
>
> (The `for (… : …)` loop repeats a line for each value; loops come in Lecture 3.2.)

> [!question]- Check yourself
> What do these print? (a) `cout << setprecision(2) << 3.14159;` (b) `cout << fixed << setprecision(2) << 3.14159;` (c) `cout << setw(6) << 42 << 42;`
>
> **Answer.** (a) `3.1` (2 significant digits). (b) `3.14` (2 digits after the point). (c) `    4242`: four spaces and `42` fill the 6-character field; the second `42` has no width.

## 3. Text files

### 3.1 Why files?

So far, data lived in **main memory** and all input and output went through the keyboard and the screen (S18). Main memory has two limits (S19): each time the program runs, it **starts from scratch**, with no memory of the last run; and when the computer powers down, everything in main memory **disappears**.

Data in **secondary storage** (a disk) stays after the program ends and after the computer is switched off, unless the disk fails, so it can be kept as long as needed (S20). We store it by creating a **file**, a named collection of data (S21).

A **text file** holds the same kind of data you see on the screen: a **stream of characters, line by line**, with lines separated by the end-of-line character `'\n'` (S22). Text files have **filenames**, commonly ending in `.txt`, and you must give the filename to connect a stream to the right file (S24).

### 3.2 The steps to use a file

To use a text file (S23): include the file library, declare stream variables to use **instead of** `cin` and `cout`, and attach each stream to a file.

1. **Include** `<fstream>`, which lets you read from and write to file streams (S25).
2. **Declare a stream variable.** In fact `cin` and `cout` are just variables: `cin` has type `istream` (input stream) and `cout` has type `ostream` (output stream) (S26). For files you create your own variables (S27–S28):

   ```cpp
   ifstream fin;    // input file stream: for reading from a file
   ofstream fout;   // output file stream: for writing to a file
   ```

3. **Open the file**: this ties the stream variable to a filename in your directory (S29). The filename can be a constant, a literal string, or text read from the user (S29).
4. **Use** the stream exactly like `cin` or `cout`.
5. **Close** the file when you are done.

### 3.3 Writing to a file

```cpp
#include <fstream>
//do something...
ofstream fout;
fout.open("output.txt");
if (fout) {
  // do something...
}
```

(S30) `if (fout)` checks that the file really opened.

Opening a file for writing **always starts at the beginning, as if the file were blank** (S31). If the file already held data from an earlier run, that data is **lost** the moment you call `open`. If the file does not exist, `open` **creates** it (S31).

To **add** to the end of an existing file instead, open it with `ios::app` (append) (S32):

```cpp
ofstream fout;
fout.open(filename, ios::app);
if (fout) {
   fout << data << endl;
   //...
}
```

Writing to `fout` works like writing to `cout`, except the output goes **into the file instead of onto the screen** (S33). When you are done, close it (S33):

```cpp
fout.close();   //parens are necessary!
```

### 3.4 Reading from a file

Reading uses the same steps (S35): include `<fstream>`, declare an `ifstream`, open the file, **check that it opened**, then read with the same rules as `cin` (S36):

```cpp
fin.open(filename);
if (fin) {
   fin >> some_variable;
   //do something...
}
```

### 3.5 When to stop: end of file

With the keyboard, you can ask the user when they are finished. With a file, you stop at the **end of file** (S37). But "end of file" is **not** something written in the file, and not something you read (S37). Instead, when a read **fails because the end was reached**, an **end-of-file flag** is set, and you can check it with `eof()` (S38):

- `fin.eof()` is true if the **previous read failed** because of the end of file;
- `!fin.eof()` is true if the previous read did **not** fail for that reason.

So the pattern is: **read first, then check** (S38).

When you finish reading, close the file with `fin.close();` (S39).

> [!example] Supplementary — Write, append and read back
> This program writes two scores, appends a third, then reads them all back and adds them up.
>
> ```cpp
> #include <fstream>
> #include <iostream>
> using namespace std;
>
> int main() {
>     // 1. write: open() starts with an empty file
>     ofstream fout;
>     fout.open("scores.txt");
>     if (fout) {
>         fout << 8 << endl;
>         fout << 9 << endl;
>         fout.close();
>     }
>
>     // 2. append: ios::app keeps what is there and adds at the end
>     fout.open("scores.txt", ios::app);
>     if (fout) {
>         fout << 7 << endl;
>         fout.close();
>     }
>
>     // 3. read until a read fails because of the end of the file
>     ifstream fin;
>     fin.open("scores.txt");
>     if (fin) {
>         int score;
>         int total = 0, count = 0;
>         fin >> score;
>         while (!fin.eof()) {        // the previous read did not hit the end of file
>             total = total + score;
>             count = count + 1;
>             fin >> score;
>         }
>         fin.close();
>         cout << "Read " << count << " scores, total " << total << endl;
>     } else {
>         cout << "Cannot open scores.txt" << endl;
>     }
>     return 0;
> }
> ```
>
> Output (the same on every run, because step 1 empties the file each time):
>
> ```text
> Read 3 scores, total 24
> ```
>
> The file `scores.txt` then contains:
>
> ```text
> 8
> 9
> 7
> ```
>
> **Trace of the reading loop.** Read 8 → not at the end → add it. Read 9 → add. Read 7 → add. The next read finds nothing more, **fails**, and sets the end-of-file flag → the loop stops. Total 8 + 9 + 7 = 24. Notice that the loop reads **before** checking `eof()`, as slide 38 explains. (`while` is covered in Lecture 3.2.)

> [!warning] Supplementary — Common file mistakes
> - **Opening an existing file without `ios::app`** erases it (S31).
> - **Not checking `if (fin)`**: if the file name is wrong, every read fails silently.
> - **Checking `eof()` before reading**: `eof()` only reports what the **previous** read did, so testing it first makes the loop process the last value twice or read garbage.
> - **Curly quotes**: slide 30 shows `”output.txt"` with a curly opening quote; C++ needs straight quotes `"output.txt"`.

> [!question]- Check yourself
> A program opens `log.txt` with `fout.open("log.txt");` and writes one line. It runs three times. How many lines does `log.txt` contain? What if it used `ios::app`?
>
> **Answer.** 1 line: each `open` without `ios::app` empties the file (S31). With `ios::app`, 3 lines, one per run (S32).

## 4. Exercises

**Exercise 1** (S40). Write a program that calculates the **Body Mass Index**: read the weight in kilograms and the height in metres, then print the BMI with **2 digits after the decimal point**. $\text{BMI} = \dfrac{\text{weight (kg)}}{\text{height (m)}^2}$.

> [!example]- Supplementary — One solution (try first!)
> ```cpp
> #include <iomanip>
> #include <iostream>
> using namespace std;
>
> int main() {
>     double weight, height;
>     cout << "Weight (kg): ";
>     cin >> weight;
>     cout << "Height (m): ";
>     cin >> height;
>
>     double bmi = weight / (height * height);
>
>     cout << fixed << setprecision(2);
>     cout << "BMI = " << bmi << endl;
>     return 0;
> }
> ```
>
> Run with input `60` and `1.70`:
>
> ```text
> Weight (kg): Height (m): BMI = 20.76
> ```
>
> Check: 1.70² = 2.89 and 60 / 2.89 = 20.761…, printed as 20.76 by `fixed` with 2 digits.

**Exercise 2** (S41). The **Caesar cipher**: Julius Caesar encrypted letters by shifting each letter by 3 in the alphabet, so `A` becomes `D` and `X` becomes `A`. Write a program that reads an upper-case letter `A`–`Z` and a number of steps, and prints the encrypted letter.

> [!example]- Supplementary — One solution (try first!)
> **Idea.** Turn the letter into its position 0–25 (`letter - 'A'`, using the ASCII codes from Lecture 1.1), add the shift, wrap around with `% 26`, and turn the position back into a letter.
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     char letter;
>     int shift;
>     cout << "Upper-case letter and shift: ";
>     cin >> letter >> shift;
>
>     int position = letter - 'A';                 // 'A' -> 0, 'B' -> 1, ..., 'Z' -> 25
>     int newPosition = (position + shift) % 26;   // wrap around after 'Z'
>     char encrypted = 'A' + newPosition;
>
>     cout << "Encrypted: " << encrypted << endl;
>     return 0;
> }
> ```
>
> Runs with inputs `A 3`, `X 3`, `Z 1` and `M 13`:
>
> ```text
> Upper-case letter and shift: Encrypted: D
> Upper-case letter and shift: Encrypted: A
> Upper-case letter and shift: Encrypted: A
> Upper-case letter and shift: Encrypted: Z
> ```
>
> Trace for `X 3`: position 23; 23 + 3 = 26; 26 % 26 = 0; `'A' + 0` = `A`. (This version assumes a shift of 0 or more.)

## Exam focus

> [!tip] What a paper exam is likely to ask
> - **Predict formatted output**: default precision (6 significant digits), `setprecision`, `fixed`, `showpoint`, `setw` (S7–S17).
> - **The two meanings of precision**: significant digits vs digits after the point with `fixed` (S16).
> - **Width applies to the next item only**; precision stays (S11).
> - **The steps to write and read a text file**: `#include <fstream>`, declare, `open`, check, use, `close` (S25–S39).
> - **`open` erases the file unless `ios::app`** (S31–S32).
> - **The end-of-file loop**: read first, then test `eof()` (S37–S38).

## Common misconceptions and important distinctions

- **Precision means two different things.** Normally it counts **significant digits**; with `fixed` it counts **digits after the point** (S7, S16).
- **Width lasts for one item only**; precision and `fixed` stay until changed (S11, S10).
- **`precision(3)` vs `setprecision(3)`**: no difference (S10).
- **Opening a file erases it** unless you use `ios::app` (S31–S32).
- **End of file is not a character in the file**; it is a flag set when a read fails (S37–S38).
- **`cin` and `cout` are variables** of types `istream` and `ostream`; file streams are variables of types `ifstream` and `ofstream` (S26–S27).

## Summary

| Idea | Code | Slides |
| --- | --- | --- |
| Stream | a connection between the program and a device | S3 |
| Standard streams | `cin`, `cout`, `cerr`; redirect with `< file` and `> file` | S4 |
| Read / write | `cin >> a >> b;` / `cout << "x = " << x << '\n';` | S5 |
| Default precision | 6 significant digits | S7–S8 |
| Precision | `cout.precision(3)` or `cout << setprecision(3)` | S9–S10 |
| Width | `cout.width(10)` or `setw(10)`; next item only | S11–S13 |
| Trailing zeros | `cout.setf(ios::showpoint)` | S14–S15 |
| Money format | `cout << fixed << setprecision(2)` | S16–S17 |
| Files | `#include <fstream>`; `ifstream fin;` `ofstream fout;` | S25–S28 |
| Write / append | `fout.open("f.txt");` / `fout.open("f.txt", ios::app);` | S30–S32 |
| Read until the end | read, then check `fin.eof()` | S36–S38 |
| Close | `fin.close();` `fout.close();` | S33, S39 |

## Key terms

| Term | Meaning in plain words |
| --- | --- |
| **stream** | a connection through which data flows between a program and a device |
| **standard input / output / error** | the streams every program starts with: `cin`, `cout`, `cerr` |
| **redirection** | making a standard stream use a file instead of the keyboard or screen |
| **control character** | a special character written with `\`, like `\n` or `\t` |
| **manipulator** | something put in a `<<` chain to change formatting, like `setw` |
| **significant digits** | digits counted from the first non-zero one |
| **precision** | how many digits are shown (significant, or after the point with `fixed`) |
| **field width** | how many character positions the next output takes |
| **fixed notation** | ordinary decimal notation with a set number of digits after the point |
| **exponential notation** | a number written as `1e+04`, meaning $1 \times 10^4$ |
| **text file** | a file of characters, organized in lines |
| **`ifstream` / `ofstream`** | the types for reading from / writing to a file |
| **append** | add to the end of a file without erasing it |
| **end-of-file flag** | the marker set when a read fails because the file has ended |

## Review questions

1. What is a stream? Name the three standard streams of C++.
2. What does `program.exe < input.txt > output.txt` do?
3. With the default settings, what does `cout` print for 100.23456789? For 100000.23456789?
4. What does `cout.precision(3)` print for 10000.23456789, and why?
5. Explain the output of the width example on slide 12.
6. How do you print 1.2 as `1.20`?
7. List the steps to write to a text file. What happens to an existing file when you open it?
8. How do you add to a file without erasing it?
9. What exactly does `fin.eof()` tell you? Why must you read before checking it?

> [!question]- Short answers
> 1. A connection between the program and a device (S3). `cin`, `cout`, `cerr` (S4).
> 2. The program reads standard input from `input.txt` and writes standard output to `output.txt` (S4).
> 3. `100.235` and `100000`: 6 significant digits (S8).
> 4. `1e+04`: it needs more than 3 digits before the point, so exponential notation is used (S9).
> 5. `width(10)` pads `1.235` to 10 characters, so the first line has 5 spaces in front; the width applies only to that output, so the second line has none (S11–S12).
> 6. `cout << fixed << setprecision(2) << 1.2;` (S16–S17).
> 7. Include `<fstream>`, declare `ofstream fout;`, `fout.open("name.txt");`, check `if (fout)`, write with `<<`, `fout.close();` (S25–S33). Its old contents are erased (S31).
> 8. Open it with `ios::app` (S32).
> 9. Whether the **previous** read failed because the end of the file was reached (S38). Since it describes the previous read, you must read first, then check.

## References

- Lecture slides: `Programming: weekly slides 2b (local source)` (*Week 2b: Input, Output & Text file*, slides 1–41), Programming & Algorithmic Thinking Introduction to Computer Science (course material, not published).
- Programming & Algorithmic Thinking syllabus: `Programming & Algorithmic Thinking syllabus (local source)`, §5 teaching plan.
- Stephen Prata, *C++ Primer Plus*, 6th ed., §6.8 (simple file input/output) and chapter 17.

Previous: [[Library/programming-and-algorithms/values-types-and-representation|Topic 1]] · Next: [[Library/programming-and-algorithms/conditional-statements|Lecture 3.1]] · Course: [[Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
