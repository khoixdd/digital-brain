---
title: Topic 5 — Strings, Functions, and Contracts
note_id: programming-and-algorithms-strings-functions-and-contracts
lang: en
type: article
order: 105
sources:
  - "Programming: topic 5, updated (local source) (slides 1–43)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Stephen Prata, C++ Primer Plus; Walter Savitch, Absolute C++, 6th ed. (syllabus §7)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - programming-and-algorithms
  - strings
  - functions
  - contracts
  - string-view
  - parsing
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> - **Source.** The topic slides `Programming: topic 5, updated (local source)`. **(S12)** means "slide 12". This topic revisits [[Library/programming-and-algorithms/functions-and-strings|Lecture 4]] using `std::string`; read that lecture first.
> - **Lecture vs. extra help.** Normal text explains what the slides say. Boxes titled **Supplementary** hold the answers to the in-class questions. **Exam focus** lists what is most likely to be asked on a paper exam.
> - **Status.** Not yet checked line by line against the slides by the site owner.

## Why this topic matters

Real input is text, and text is messy: a missing separator, an empty field, `8x` where a number was expected. This topic uses the C++ `std::string` class to read and split lines safely, and then turns that code into **functions with clear contracts**: what a function needs from its caller, what it promises in return, and what it does when the input is bad.

The opening puzzle (S3): with `s = "CS101"`, which has no colon,

```cpp
std::string s="CS101";
auto p=s.find(':');
std::cout << s.substr(0,p) << " / "
  << s.substr(p+1);
```

prints `CS101 / CS101`. `find` returns the special value `npos` (the largest `size_t`); `substr(0, npos)` is the whole string, and `npos + 1` wraps around to **0**, so the "right field" is the whole string too. The output looks plausible but violates the format; **`p` must be checked before computing `p + 1`**.

The learning targets (S2): read complete text and use string operations safely; specify a parser for a simple record format; write functions with clear inputs and results; test preconditions, invalid input and edge cases. The agenda (S4): string operations and input; parsing and the first lab; functions and contracts; refactoring the parser and the second lab; review.

**Before you start:** [[Library/programming-and-algorithms/functions-and-strings|Lecture 4]] (functions, call by value/reference, C-strings).

## 1. Strings and input

### 1.1 `std::string` as a sequence

`std::string` **owns** a variable-length sequence of `char`; `size()` gives the number of `char` elements; indexing still requires a **valid** index (S5):

```cpp
std::string s="FIT";
std::cout << s.size() << " " << s[1];   // 3 I  (valid indices: 0, 1, 2)
```

The **empty string** has size 0; `front()` and `back()` require a nonempty string; check `empty()` before reading a character (S6):

```cpp
std::string s;
if (!s.empty()) std::cout << s[0];
```

Iterate with an **index** when you need positions, or with a **range-for** when you only need values (S7). To report **where** a match is, use the index form.

### 1.2 `>>` versus `getline`

`>>` reads one **token** and stops at whitespace; `getline` reads **the whole line** up to the line ending. Mixing them requires handling the **leftover newline** that `>>` leaves behind (S8):

```cpp
std::string name;
std::getline(std::cin, name);   // keeps spaces: "Ho Chi Minh City"
```

A line can be **empty, missing or malformed**; define which whitespace is accepted and how the end of input is signalled (S9).

### 1.3 `find`, `npos` and `substr`

`find` returns a **position** when the text is present, and the sentinel **`std::string::npos`** when it is absent; **check before extracting** (S10):

```cpp
auto p=s.find(":");
if (p!=std::string::npos) { /* found */ }
```

`substr(pos, count)` takes a **start and a length**. For a separator at p, the left field is `[0, p)` and the right field starts at `p + 1` (S11):

```cpp
std::string left=s.substr(0,p);
std::string right=s.substr(p+1);
```

> [!question]- Check yourself (S10–S11)
> - `"A:B".find(":")` is **1**; `"AB".find(":")` is **npos**.
> - For `s = "CS101:87"`: p = 5, `left = "CS101"`, `right = "87"`.

### 1.4 Lab 1: parse a score line

Format `ID:score`, such as `CS101:87`. Core: split the fields and check both are nonempty. Explore: reject multiple separators and a score with non-digits; give a clear error (S12). Tests (S13): `CS101:87` valid; `CS101:` missing score; `:87` missing ID; `CS101:8x` and `CS101:8:7` malformed.

### 1.5 Characters, bytes and formats

- Use `<cctype>` functions with a conversion to `unsigned char`: `std::isdigit(static_cast<unsigned char>(c))`. Passing a **negative** `char` (possible for bytes above 127 when `char` is signed) is undefined (S14).
- `std::string` stores **bytes**; a Vietnamese letter can take several UTF-8 bytes, so `size()` need not equal the number of visible characters (`"á"` has size 2) (S15).
- **Write the supported format in the contract** (S16). Splitting on every comma works only if fields never contain commas; a quoted CSV field with a comma inside, as in the slide's second line, defeats a naive split.

## 2. Functions and contracts

### 2.1 A function names a responsibility

A parser maps a line to **either a valid record or an error**; keep validation separate from printing (S17):

```cpp
bool parseScore(const std::string& line, std::string& id, int& score);
```

A function has **parameters, a result and a behaviour contract**; one function should do one coherent job, and a clear name saves explanation (S18). Declaration, definition, call (S19):

```cpp
int square(int x); //declare >>> func prototype
int main(){ return square(4); }
int square(int x){ return x*x; }
```

`main` returns **16**.

### 2.2 Value, reference and const reference

```cpp
void addOne(int x){ ++x; }     // by value: the caller's a stays 5   (S20)
void addOne(int& x){ ++x; }    // by reference: the caller's a becomes 6   (S21)
```

A **reference** is an **alias**, so two reference parameters can name the **same** object (S22):

```cpp
void bump(int& x,int& y){ ++x; y+=x; }
int a=2,b=2; bump(a,b);
std::cout << a << " " << b << "\n";
int c=2; bump(c,c);
std::cout << c;
```

> [!question]- Check yourself (S22)
> Output: `3 5`, then `6`. In `bump(a, b)`: a becomes 3, then b = 2 + 3 = 5. In `bump(c, c)`, x and y are **both** c: c becomes 3, then c += c gives 6. A contract making the parameters independent: "x and y must refer to different objects" (a precondition).

**`const std::string&`** avoids copying a large string and **forbids modification** through the parameter; the caller keeps ownership (S23):

```cpp
bool hasColon(const std::string& text) {
  return text.find(":")!=std::string::npos;
}
```

It is easier to trust because the signature itself promises not to change the caller's text.

### 2.3 Preconditions, postconditions and pure functions

- A **precondition** says what the caller must supply; a **postcondition** says what a successful call guarantees; how invalid input is handled is part of the interface (S24). For `int firstIndex(const int a[], int n, int x);`: n ≥ 0, `a` points to at least n valid elements; returns the first index of x, or −1 if absent.
- A **pure** function depends only on its inputs and has no visible side effects, so the same inputs always give the same result; it is easy to test (S25):

```cpp
int clampScore(int x){
  if (x<0) return 0;
  if (x>100) return 100;
  return x;
}
```

Tests at the boundaries (S25): −1 → 0, 0 → 0, 100 → 100, 101 → 100.

### 2.4 Return values, output parameters, decomposition

One result reads well as a **return value**; several results may use documented **output parameters**; **do not change an output parameter when validation fails** (S26). Split the work into **read, parse, validate, compute, display**, so that parsing can be tested without keyboard input; only the parser should know the exact input format (S27).

## 3. A reusable parser

### 3.1 Lab 2: `parseScore`

Core: reject a missing colon, empty fields and an out-of-range score. Explore: reject an extra colon and non-digits **before** converting. The caller prints accepted records or errors (S28). Outline (S29): extract candidate fields into **local** variables, validate everything, and **commit the outputs only on success**, which makes failure behaviour simple: on failure, nothing changed.

```cpp
bool parseScore(const std::string& line,
                std::string& id, int& score) {
  // local parse and validation
  // commit outputs only on success
}
```

### 3.2 Converting text to a number

`std::stoi` can **throw** on malformed or out-of-range input, and it may accept a **valid prefix** unless you check how many characters it used (S30):

```cpp
std::size_t used=0;
int x=std::stoi(token, &used);
if (used!=token.size()) { /* reject */ }
```

For `"8x"`, `stoi` returns 8 with `used = 1`, so the check rejects it. A manual digit loop is another option (S31). To keep the value within [0, 100], check **before** computing `x*10 + d`:

```cpp
int x=0;
for (char c : token) {
  int d=c-'0';
  if (x > (100 - d) / 10) return false;   // the missing bound
  x=x*10+d;
}
```

> [!question]- Check yourself (S31–S32)
> **Why the bound works**: `x*10 + d ≤ 100` exactly when `x ≤ (100 − d)/10` (integer division). So the invariant "x is the value of the digits read so far, 0 ≤ x ≤ 100" is kept, and no overflow is possible.
>
> Tests: `100` succeeds; `101` fails (at the last digit, x = 10 > (100 − 1)/10 = 9) **before** any assignment to the output; a token of a million 9s fails at the third digit, without overflow. `000100` passes as 100 under a "digits only" grammar; reject it only if your grammar forbids leading zeros.

### 3.3 Testing and refactoring

Call the parser **directly** with literal inputs and check both the return value and the outputs (S33). If failure promises unchanged outputs, then after `parseScore("bad", id, score)` with `id = "keep"` and `score = 42`, assert that the result is false **and** that id is still "keep" and score still 42. To refactor safely: capture tests for the existing program, extract one function at a time, rerun the same tests after each change (S34).

### 3.4 Bytes and lifetimes (optional depth)

- `find` and `substr` work with **byte** positions; finding an ASCII delimiter like `:` is safe even in UTF-8 text, but counting visible letters is not (S35).
- `std::string_view` refers to text **without owning it**. Returning a view of a local string **dangles**, because the string is destroyed when the function returns (S36).
- A **view observes changes**, a **copy keeps a snapshot**: after `owner[0] = 'b'`, `copy` is still `cat` but `view` shows `bat` (S37).
- Passing a long string **by value** copies its characters; a `const&` avoids the copy for read-only use. Measure only after the code is correct and clear (S38).

## 4. Review

Mini-project (S39): a course-record cleaner that reads lines in the `ID:score` format, validates each with a function, computes the accepted count and average, and reports rejected lines with reasons. Review checklist (S40): every helper has a contract; strings are read with the intended whitespace rules; empty strings and malformed numbers cannot escape validation; Unicode claims are limited to byte behaviour.

> [!question]- Exit ticket (S41)
> 1. **`getline` vs `>>`**: `getline` reads the whole line including spaces; `>>` stops at whitespace.
> 2. **`find` when absent**: `std::string::npos`.
> 3. **By value vs by reference**: a copy that cannot change the caller's variable, vs an alias that can.
> 4. **A test for partial numeric input**: `CS101:8x` must be rejected.

Synthesis (S42): extract the parsing step from a function that does everything, keeping the output identical; prove it by running the same tests before and after. Next: run-time-sized arrays and ownership (S43).

## Exam focus

> [!tip] What a paper exam is likely to ask
> - **`find` returns `npos` when absent**; why `p` must be checked before `p + 1` (S3, S10).
> - **`substr(pos, count)`**: the left field `[0, p)` and the right field from `p + 1` (S11).
> - **`>>` vs `getline`**, and the leftover newline (S8).
> - **Trace value, reference and aliasing calls** such as `bump(c, c)` (S20–S22).
> - **Write a contract**: precondition, postcondition, behaviour on invalid input (S24, S26, S29).
> - **Validate before converting**; `stoi` and the `used` check; the bound `x > (100 − d)/10` (S30–S32).
> - **`const std::string&`** vs by value vs non-const reference (S23, S38).
> - **`size()` counts bytes**, not visible letters (S15).

## Common misconceptions and important distinctions

- **"`find` returns −1 when absent."** It returns `npos`, a huge unsigned value (S10).
- **"`npos + 1` is out of range."** It wraps to 0 (S3).
- **"`stoi("8x")` fails."** It returns 8 unless you check `used` (S30).
- **"A reference parameter is a separate variable."** Two reference parameters can be the same object (S22).
- **"On failure, partial results are fine."** Commit outputs only on success (S26, S29).
- **"A `string_view` keeps the text alive."** It does not own it (S36–S37).

## Summary

| Idea | Code or rule | Slides |
| --- | --- | --- |
| `std::string` | `size()`, valid indices, `empty()` | S5–S7 |
| Reading | `>>` a token; `getline` a whole line | S8–S9 |
| Searching | `find` → position or `npos`; check first | S3, S10 |
| Splitting | `substr(0, p)` and `substr(p + 1)` | S11 |
| Characters | `isdigit((unsigned char)c)`; bytes vs letters | S14–S15 |
| Contracts | precondition, postcondition, invalid-input policy | S17–S18, S24 |
| Parameters | value, reference (alias), `const&` | S20–S23 |
| Pure functions | same input, same output; easy tests | S25 |
| Output parameters | commit only on success | S26, S29 |
| Conversion | `stoi` + `used`; bounded manual loop | S30–S32 |
| Testing | call functions directly; refactor with the same tests | S33–S34 |
| `string_view` | non-owning; can dangle; sees changes | S36–S37 |

## Key terms

| Term | Meaning in plain words |
| --- | --- |
| **`std::string`** | the C++ string class; owns its characters and grows as needed |
| **`npos`** | the value `find` returns when nothing was found |
| **token** | one piece of input between whitespace |
| **parser** | a function that turns text into structured data, or reports an error |
| **contract** | what a function requires and what it guarantees |
| **precondition / postcondition** | what must be true before a call / what is true after a successful call |
| **pure function** | a function whose result depends only on its inputs, with no side effects |
| **output parameter** | a reference parameter through which a function returns a result |
| **alias** | another name for the same object |
| **`string_view`** | a non-owning view of characters stored elsewhere |

## Review questions

1. What does the opening program (S3) print, and why is it wrong?
2. What do `"A:B".find(":")` and `"AB".find(":")` return?
3. Split `"CS101:87"` with `find` and `substr`.
4. When should you use `getline` instead of `>>`?
5. What does `bump(c, c)` do when c is 2?
6. Why is `const std::string&` a good parameter type for a read-only string?
7. What should `parseScore` do to its outputs when the input is invalid?
8. How do you detect that `stoi` only used part of the token?
9. What is wrong with returning a `string_view` of a local string?

> [!question]- Short answers
> 1. `CS101 / CS101`: `p` is `npos` and `p + 1` wraps to 0 (S3).
> 2. 1 and `npos` (S10).
> 3. p = 5; `substr(0, 5)` = `CS101`, `substr(6)` = `87` (S11).
> 4. When the input may contain spaces, such as a full name (S8).
> 5. c becomes 3, then 6 (S22).
> 6. No copy, and the function cannot modify the caller's string (S23).
> 7. Leave them unchanged and return false (S26, S29).
> 8. Pass `&used` and check `used == token.size()` (S30).
> 9. The local string is destroyed on return; the view then refers to freed memory (S36).

## References

- Topic slides: `Programming: topic 5, updated (local source)` (*Topic 5 · Text processing, decomposition, and contracts*, slides 1–43), Programming & Algorithmic Thinking Introduction to Computer Science (course material, not published).
- Programming & Algorithmic Thinking syllabus: `Programming & Algorithmic Thinking syllabus (local source)`, §5 teaching plan.
- Stephen Prata, *C++ Primer Plus*; Walter Savitch, *Absolute C++*, 6th ed. (syllabus §7).

Previous: [[Library/programming-and-algorithms/arrays-and-indexed-data|Topic 4]] · Next: [[Library/programming-and-algorithms/pointers-and-dynamic-memory|Lecture 7.1]] · Course: [[Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
