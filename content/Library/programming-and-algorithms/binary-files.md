---
title: Lecture 10 — Binary Files in C++
note_id: programming-and-algorithms-binary-files
lang: en
type: article
order: 100
sources:
  - "Programming: weekly slides 10a (local source) (slides 1–12)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Stephen Prata, C++ Primer Plus (chapter on Input, Output, and Files); Walter Savitch, Absolute C++ (chapter on File I/O)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - programming-and-algorithms
  - binary-files
  - fstream
  - serialization
  - file-io
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> - **Source.** The lecture slides `Programming: weekly slides 10a (local source)`. **(S12)** means "slide 12". (Several slides carry the label "CS162", left over from another course; the content is this lecture's.)
> - **Lecture vs. extra help.** Normal text explains what the slides say. Boxes titled **Supplementary** are extra help that is not on the slides. **Exam focus** lists what is most likely to be asked on a paper exam.
> - **Every program here was compiled and run** with `g++ -std=c++17 -fsanitize=address,undefined`; the output shown is the real output.
> - **Status.** Not yet checked line by line against the slides by the site owner.

## Why this lecture matters

A text file stores numbers as **characters**: 1057 takes four characters, `1`, `0`, `5`, `7`, and must be converted every time it is read or written. A **binary file** stores the **bytes exactly as they are in memory**: an `int` is always 4 bytes, so a program can jump straight to the 100th record without reading the 99 before it. This lecture reviews file streams, then shows file modes, stream status, moving the read/write position, and reading and writing raw bytes. The exercise ties the course together: saving the shop from earlier lectures to a file and loading it back.

The lecture in three parts:

1. a review of text files, streams and modes (S3–S6);
2. the get and put cursors: `tellg`, `seekg`, `tellp`, `seekp` (S7–S8);
3. binary files: `ios::binary`, `write`, `read`, and exercises (S9–S12).

**Before you start:** [[Library/programming-and-algorithms/io-formatting-and-text-files|Lecture 2.1]] (text files, `ifstream`, `ofstream`) and [[Library/programming-and-algorithms/dynamic-arrays-and-singly-linked-lists|Lecture 7.2]] (structs with `char*` names).

## 1. File streams and modes

### 1.1 Review: opening a text file

```cpp
#include <iostream>
#include <fstream>
using namespace std;
int main () {
    ofstream fout;
    fout.open ("FileToWrite.txt");
    // do something on the file
    fout.close();
    return 0;
}
```

(S3, with straight quotes.)

C++ has three file stream types (S4):

| Type | Default mode |
| --- | --- |
| `fstream` | reading **and** writing |
| `ifstream` | reading (`ios::in`) |
| `ofstream` | writing (`ios::out`) |

The general way to open: `f.open(filename, mode);` (S4).

### 1.2 File modes

| Mode | Meaning |
| --- | --- |
| `ios::in` | open to read |
| `ios::out` | open to write |
| `ios::binary` | open as a **binary** file (the default is text) |
| `ios::ate` | start at the end of the file |
| `ios::app` | append: every write goes to the end (write mode only) |
| `ios::trunc` | delete the old contents and overwrite |

(S5) Modes are combined with `|`, for example `ios::out | ios::binary`. Close the file when finished: `f.close();` (S5).

### 1.3 Checking the status of a stream

(S6)

- `good()`: the stream is ready for reading or writing;
- `bad()`: a read or write **failed** at the device level;
- `fail()`: like `bad()`, but it **also** reports a **format** problem, for example expecting an integer and meeting a letter;
- `eof()`: the file cursor is at the **end** of the file (more precisely, a read tried to go past the end, Lecture 2.1).

> [!note] Supplementary — In practice
> The everyday check is simply `if (f)` or `if (!f)`, which tests "has anything failed?" (it is `!f.fail()`). `bad()` is rare: it means something like a disk error, not bad data.

## 2. Moving inside a file

### 2.1 The get and put cursors

A stream keeps a **position**, like the text cursor in an editor (S7):

- in an `ifstream`, the **get cursor** is at the next byte to be **read**;
- in an `ofstream`, the **put cursor** is at the place where the next byte will be **written**.

Operations (S7):

| Function | What it does |
| --- | --- |
| `tellg()` | tell the current position of the get cursor |
| `tellp()` | tell the current position of the put cursor |
| `seekg(position)` | move the get cursor to a position |
| `seekp(position)` | move the put cursor to a position |

The letters are easy to remember: **g** for **g**et (reading), **p** for **p**ut (writing).

### 2.2 Moving relative to a reference point

`seekg(offset, direction)` and `seekp(offset, direction)` move the cursor `offset` bytes from a reference point (S8):

- `ios::beg`: from the **beginning** of the stream;
- `ios::cur`: from the **current** position;
- `ios::end`: from the **end** of the stream.

So `f.seekg(0, ios::end); f.tellg();` gives the **size of the file** in bytes.

## 3. Binary files

### 3.1 Reading and writing raw bytes

A binary file is opened like a text file, with the extra mode **`ios::binary`** (S9). Reading and writing use (S9):

```cpp
write(mem_block, size)
read(mem_block, size)
```

- `mem_block`: a pointer to an array of bytes (a `char*`);
- `size`: the **number of bytes** to read or write.

The slide's example (S10) writes how many numbers there are, then the numbers:

```cpp
int n=4;
int a[]{1, 2, 3, 4};
ofstream fout;
fout.open("Output.bin", ios::binary);
if (fout.is_open()) {
   fout.write((char*)&n, 4);
   fout.write((char*)a, n*4);
}
fout.close();
```

- `(char*)&n` turns "the address of the int `n`" into "the address of its bytes", which is what `write` expects.
- `4` is the size of an `int` in bytes. Writing `sizeof(int)` instead of `4` works on every computer (Lecture 1.3).
- `(char*)a`: the array name is already the address of the first element (Lecture 7.1); `n*4` bytes cover the 4 numbers.

> [!example] Supplementary — Write, read back, and jump to an element
> ```cpp
> #include <fstream>
> #include <iostream>
> using namespace std;
>
> int main() {
>     // write: the slide's example (with sizeof instead of a literal 4)
>     int n = 4;
>     int a[]{1, 2, 3, 4};
>     ofstream fout;
>     fout.open("Output.bin", ios::binary);
>     if (fout.is_open()) {
>         fout.write((char*)&n, sizeof(int));     // 4 bytes: how many numbers follow
>         fout.write((char*)a, n * sizeof(int));  // 16 bytes: the numbers themselves
>     }
>     fout.close();
>
>     // read everything back
>     ifstream fin("Output.bin", ios::binary);
>     int count;
>     fin.read((char*)&count, sizeof(int));
>     int b[100];
>     fin.read((char*)b, count * sizeof(int));
>     cout << "count = " << count << ", values:";
>     for (int i = 0; i < count; i++) cout << " " << b[i];
>     cout << endl;
>
>     // jump straight to the 3rd number: skip the count and 2 numbers
>     fin.clear();
>     fin.seekg(sizeof(int) + 2 * sizeof(int), ios::beg);
>     int third;
>     fin.read((char*)&third, sizeof(int));
>     cout << "3rd value = " << third << endl;
>
>     // the size of the file: move to the end and ask for the position
>     fin.seekg(0, ios::end);
>     cout << "file size = " << fin.tellg() << " bytes" << endl;
>     fin.close();
>     return 0;
> }
> ```
>
> Output:
>
> ```text
> count = 4, values: 1 2 3 4
> 3rd value = 3
> file size = 20 bytes
> ```
>
> **The file's layout**, byte positions on the left:
>
> | Bytes | Content |
> | --- | --- |
> | 0–3 | `n` = 4 |
> | 4–7 | `a[0]` = 1 |
> | 8–11 | `a[1]` = 2 |
> | 12–15 | `a[2]` = 3 |
> | 16–19 | `a[3]` = 4 |
>
> The 3rd number starts at byte 4 + 2 × 4 = 12, so `seekg(12)` jumps there directly. This **random access** is the main advantage of fixed-size binary records. (Opening `Output.bin` in a text editor shows unreadable symbols: the bytes are numbers, not characters.)

> [!question]- Check yourself
> A binary file holds an `int` count followed by that many `double` values (8 bytes each). At which byte does the 5th `double` start? How big is the file if the count is 10?
>
> **Answer.** The count takes bytes 0–3; the doubles start at 4, each 8 bytes, so the 5th starts at 4 + 4 × 8 = **36**. File size: 4 + 10 × 8 = **84** bytes.

### 3.2 Exercise: saving the shop (S11)

Design the **structure of a binary file** that stores the N items of the shop, so that every time the application starts it **loads** the data from the file, and **saves** it when it finishes (S11):

```cpp
struct Item {
    int ID;
    char* sName;
    float price;
};
```

> [!example]- Supplementary — One file format and its code (try first!)
> **The trap.** `sName` is a **pointer**. Writing the struct's raw bytes would save the **address** of the name, which means nothing the next time the program runs; the characters themselves would be lost. So each name must be written as **its length, then its characters**.
>
> **Layout:** N, then for each item: ID (4 bytes), name length L (4 bytes), the L characters, price (4 bytes).
>
> ```cpp
> #include <cstring>
> #include <fstream>
> #include <iostream>
> using namespace std;
>
> struct Item {
>     int ID;
>     char* sName;
>     float price;
> };
>
> // File layout: N, then for each item: ID, name length L, L name characters, price.
> bool save(const char* filename, Item shop[], int n) {
>     ofstream f(filename, ios::binary);
>     if (!f.is_open()) return false;
>     f.write((char*)&n, sizeof(int));
>     for (int i = 0; i < n; i++) {
>         int len = strlen(shop[i].sName);
>         f.write((char*)&shop[i].ID, sizeof(int));
>         f.write((char*)&len, sizeof(int));          // the length first ...
>         f.write(shop[i].sName, len);                // ... then the characters, not the pointer
>         f.write((char*)&shop[i].price, sizeof(float));
>     }
>     return true;
> }
>
> bool load(const char* filename, Item*& shop, int& n) {
>     ifstream f(filename, ios::binary);
>     if (!f.is_open()) return false;
>     f.read((char*)&n, sizeof(int));
>     shop = new Item[n];
>     for (int i = 0; i < n; i++) {
>         int len;
>         f.read((char*)&shop[i].ID, sizeof(int));
>         f.read((char*)&len, sizeof(int));
>         shop[i].sName = new char[len + 1];
>         f.read(shop[i].sName, len);
>         shop[i].sName[len] = '\0';                  // the file has no '\0'; add it
>         f.read((char*)&shop[i].price, sizeof(float));
>     }
>     return true;
> }
>
> int main() {
>     char n1[] = "Coffee", n2[] = "Green Tea";
>     Item mine[2] = {{17, n1, 5.7f}, {21, n2, 4.0f}};
>     save("shop.bin", mine, 2);
>
>     Item* shop = nullptr;
>     int n = 0;
>     if (load("shop.bin", shop, n))
>         for (int i = 0; i < n; i++)
>             cout << shop[i].ID << " " << shop[i].sName << " " << shop[i].price << endl;
>
>     for (int i = 0; i < n; i++) delete[] shop[i].sName;
>     delete[] shop;
>     return 0;
> }
> ```
>
> Output:
>
> ```text
> 17 Coffee 5.7
> 21 Green Tea 4
> ```
>
> The file is 4 + (4 + 4 + 6 + 4) + (4 + 4 + 9 + 4) = **43** bytes, which matches its real size. Because names have different lengths, records have **different sizes**, so you can no longer jump to item k with one `seekg`; a fixed-size name (`char sName[50]`) would allow that at the cost of wasted space.

### 3.3 Home reading: BMP files (S12)

Read about the format of a **bitmap (BMP)** image file (a document is provided on Moodle, and there are many sources online), then implement a program that **reads and displays** a BMP file (S12).

> [!example]- Going further — The start of a BMP file
> A BMP file begins with a 14-byte **file header** and, in the common format, a 40-byte **info header**. A few fields worth knowing:
>
> | Offset (bytes) | Size | Field |
> | --- | --- | --- |
> | 0 | 2 | the letters `BM` |
> | 2 | 4 | file size |
> | 10 | 4 | where the pixel data starts |
> | 18 | 4 | image width in pixels |
> | 22 | 4 | image height in pixels |
> | 28 | 2 | bits per pixel (e.g. 24) |
>
> Reading them is exactly this lecture's technique: `seekg(18)` then `read((char*)&width, 4)`. Check against the document provided in the course.

## Exam focus

> [!tip] What a paper exam is likely to ask
> - **Text vs binary file**: characters vs raw bytes; binary needs `ios::binary`, and is read with `read`/`write` instead of `>>`/`<<`.
> - **The modes**: `in`, `out`, `binary`, `ate`, `app`, `trunc`, and what each does.
> - **`tellg`/`seekg` vs `tellp`/`seekp`**: g = get = reading, p = put = writing; `ios::beg`, `ios::cur`, `ios::end`.
> - **Compute byte positions** in a file of fixed-size records (where does record k start? how big is the file?).
> - **Why `(char*)&n`** and why the size argument is in **bytes** (`sizeof`).
> - **Never write a pointer member to a file**: save the length and the characters instead.
> - **Status functions**: `good`, `bad`, `fail`, `eof`.

## Common misconceptions and important distinctions

- **"A binary file is readable in a text editor."** It shows garbage: the bytes are raw numbers (S9–S10).
- **"`write(p, n)` writes n elements."** It writes n **bytes** (S9).
- **"Writing a struct with a `char*` saves the name."** It saves an address that is useless later (S11).
- **"`ios::app` and `ios::ate` are the same."** `app` makes **every** write go to the end; `ate` only **starts** at the end (S5).
- **"An `int` is always 4 bytes."** Usually, but write `sizeof(int)` (S10; Lecture 1.3).

## Summary

| Idea | Code | Slides |
| --- | --- | --- |
| File streams | `fstream`, `ifstream`, `ofstream`; `f.open(name, mode)` | S3–S4 |
| Modes | `ios::in`, `out`, `binary`, `ate`, `app`, `trunc` | S5 |
| Status | `good()`, `bad()`, `fail()`, `eof()` | S6 |
| Cursors | `tellg`/`seekg` (read), `tellp`/`seekp` (write) | S7 |
| Relative moves | `seekg(offset, ios::beg / ios::cur / ios::end)` | S8 |
| Binary I/O | `write((char*)&x, sizeof x)`, `read((char*)&x, sizeof x)` | S9–S10 |
| Saving structs | write lengths and characters, never pointers | S11 |
| BMP | a binary format with a header at fixed offsets | S12 |

## Key terms

| Term | Meaning in plain words |
| --- | --- |
| **binary file** | a file that stores raw bytes, as they are in memory |
| **file mode** | an option given when opening, such as `ios::binary` or `ios::app` |
| **get / put cursor** | the position where the next read / write happens |
| **`seekg` / `seekp`** | move the get / put cursor |
| **`tellg` / `tellp`** | report the position of the get / put cursor |
| **random access** | jumping straight to any position without reading what comes before |
| **record** | the group of bytes that stores one item in a file |
| **serialization** | turning data in memory into a sequence of bytes to save or send |
| **header** | the information at the start of a file that describes the rest |

## Review questions

1. What is the difference between a text file and a binary file?
2. Which stream type reads and writes by default? Which mode opens a binary file?
3. What is the difference between `ios::app` and `ios::trunc`?
4. What do `tellg` and `seekp` do?
5. How do you find the size of a file in bytes?
6. In the slide's example, what does `(char*)&n` mean, and why is the second size `n*4`?
7. A file holds a count `int` followed by `int` values. Where does the 4th value start?
8. Why can you not just `write` an `Item` whose name is a `char*`? How do you save the name?

> [!question]- Short answers
> 1. A text file stores characters; a binary file stores the raw bytes of the data (S9).
> 2. `fstream`; `ios::binary` (S4–S5).
> 3. `app` keeps the old contents and writes at the end; `trunc` deletes the old contents (S5).
> 4. `tellg` reports the get (read) cursor position; `seekp` moves the put (write) cursor (S7).
> 5. `f.seekg(0, ios::end);` then `f.tellg()` (S8).
> 6. The address of `n`, seen as bytes, as `write` needs; 4 ints × 4 bytes = 16 bytes (S10).
> 7. At byte 4 + 3 × 4 = 16.
> 8. The struct holds only the address of the name; save the length and then the characters, and rebuild the name with `new` when loading (S11).

## References

- Lecture slides: `Programming: weekly slides 10a (local source)` (*Week 10a: Binary File*, slides 1–12), Programming & Algorithmic Thinking Introduction to Computer Science (course material, not published).
- Programming & Algorithmic Thinking syllabus: `Programming & Algorithmic Thinking syllabus (local source)`, §5 teaching plan.
- Stephen Prata, *C++ Primer Plus*: chapter on input, output and files.
- Walter Savitch, *Absolute C++*: chapter on file I/O.

Previous: [[Library/programming-and-algorithms/stacks-and-queues|Topic 9]] · Next: [[Library/programming-and-algorithms/binary-files-and-portable-formats|Topic 10]] · Course: [[Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
