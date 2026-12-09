---
title: "Topic 5 — Strings, Functions, and Contracts"
note_id: cs160-topic-5
lang: en
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "T5"
order: 105
sources:
  - "CS160_Topic5_Updated.pdf (slides 1–43)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Stephen Prata, C++ Primer Plus; Walter Savitch, Absolute C++, 6th ed. (syllabus §7)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs160, strings, functions, contracts, string-view, parsing, lecture]
publish: true
---

> [!info] How to read this note
> **Source.** Lecture slides `CS160_Topic5_Updated.pdf` (43 slides). A reference such as **(S12)** points to slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture content with slide references. Blocks and sections titled **Supplementary** contain explanations, proofs, diagrams, worked solutions, and verified code added for study; they are not part of the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Prerequisite.** [[Courses/CS160/Topic-4-Arrays-and-Indexed-Data|Topic 4]]: arrays, indexing, and pointer addresses.

## Overview

In the CS160 course syllabus (§5), Topics 4 and 5 cover **Functions** and **Working with character strings**; matching `CS160_Topic5_Updated.pdf` to those syllabus topics is inferred from the deck title (*Strings and functions*). This updated C++ lecture pairs text processing with functional decomposition and interface contracts **(S1, S4)**. Its core goal is to parse and validate a simple `ID:score` record safely, while its exploration track reasons about UTF-8 byte representations, `std::string_view` lifetimes, and API design **(S1–S2)**.

**Learning objectives.** After this lecture you should be able to:

- read complete lines of text safely and apply `std::string` operations (`size`, `empty`, indexing, `find`, `substr`) without boundary or `npos` errors **(S2–S11)**;
- specify and test a strict parser for a delimited record format (`ID:score`), including character-level checks with `<cctype>` and awareness of UTF-8 byte counts **(S2, S12–S17, S35)**;
- design functions with clear contracts (preconditions, postconditions, purity, parameter-passing modes, and delayed output assignment) and explain reference aliasing **(S18–S29)**;
- compare `std::stoi` error handling with a proved bounded manual decimal parser, and test parsers in isolation without keyboard I/O **(S30–S34)**;
- reason about `std::string_view` lifetimes, mutation visibility vs. string copies, and parameter cost in C++ APIs **(S36–S38)**.

## 1. The Missing-Separator Pitfall and `std::string` Operations

### 1.1 Opening pitfall: why a missing separator becomes position zero

The lecture opens with a deceptively plausible bug **(S3)**:

```cpp
std::string s = "CS101";
auto p = s.find(':');
std::cout << s.substr(0, p) << " / "
          << s.substr(p + 1);
```

`std::string::find` returns an unsigned position (`std::size_t`) when the character is found, or the sentinel value `std::string::npos` when it is absent **(S3, S10)**. Because `p` is unsigned, failing to check `p` before computing `p + 1` produces output that looks superficially plausible (`CS101 / CS101`) yet completely violates the expected `ID:score` format **(S3)**.

> [!example] Supplementary — tracing unsigned `npos` wrap-around
> In C++, `std::string::npos` is defined as the largest value of `std::size_t` (equivalently `static_cast<std::size_t>(-1)`, all bits `1`). When `s = "CS101"` has no `':'`:
> 1. `p` receives `std::string::npos` (e.g. $2^{64} - 1$ on 64-bit systems).
> 2. `s.substr(0, p)` requests up to `npos` characters starting at index `0`, which C++ clamps to the end of `s`, returning `"CS101"`.
> 3. Computing `p + 1` overflows unsigned arithmetic modulo $2^{64}$, **wrapping around to `0`**.
> 4. `s.substr(p + 1)` therefore executes `s.substr(0)`, returning the entire string `"CS101"` a second time.
>
> Verified with `g++ -std=c++17`: `p == std::string::npos` is `true`, `p + 1` evaluates to `0`, and the snippet prints `CS101 / CS101`. You **must** check `p != std::string::npos` before using `p` or `p + 1`.

### 1.2 `std::string` as an indexed sequence and empty-string boundaries

A `std::string` owns a variable-length sequence of `char` values **(S5)**:

- `size()` reports the number of `char` elements in the string **(S5)**.
- Indexing with `s[i]` still requires a valid index $0 \le i < \text{s.size()}$ **(S5)**. For `std::string s = "FIT";`, `s.size()` is `3`, `s[1]` is `'I'`, so `std::cout << s.size() << " " << s[1];` prints `3 I` **(S5)**.
- An empty string has `size() == 0` **(S6)**.
- Calling `front()` or `back()` requires a nonempty string **(S6)**. Accessing `s[0]` on an empty `std::string` reads its null terminator (`'\0'`), rather than an ordinary character **(S6)**. Always check `!s.empty()` before accessing `s[0]` **(S6)**:

```cpp
std::string s;
if (!s.empty()) std::cout << s[0];
```

Two iteration patterns serve different tasks **(S7)**:

```cpp
for (std::size_t i = 0; i < s.size(); ++i)
    std::cout << s[i];
for (char c : s) std::cout << c;
```

An indexed loop exposes character positions (needed when reporting the index of a match), whereas a range-for loop exposes only character values **(S7)**.

> [!note] Supplementary — in-class boundary test for a first-character helper
> Suppose a helper `char firstChar(const std::string& s)` simply returns `s[0]` or `s.front()` without checking `s.empty()`. Passing `""` immediately exposes the defect: `s.front()` triggers undefined behavior on an empty string, while `s[0]` silently returns `'\0'` instead of signaling a missing character **(S6)**.

### 1.3 Input protocols: `operator>>` vs. `std::getline`

Reading text from `std::cin` behaves differently depending on the input operation **(S8)**:

- `operator>>` reads a single whitespace-delimited token and stops at the next whitespace character **(S8)**.
- `std::getline(std::cin, name)` reads all characters up to and including the next newline (`'\n'`), storing the line without the trailing newline **(S8)**.
- Mixing `operator>>` and `std::getline` requires consuming the leftover newline sitting in the input buffer after `operator>>` (otherwise `std::getline` immediately reads an empty line) **(S8)**.

Because an input line can be **empty**, **missing** (end-of-file / failed stream), or **malformed**, an input protocol must clearly distinguish these outcomes and specify what whitespace is accepted before normalizing anything **(S9)**.

> [!tip] Supplementary — distinguishing EOF, empty lines, and leftover newlines
> - If `std::getline(std::cin, line)` returns `false` (evaluated as `if (!std::getline(std::cin, line))`), the stream reached EOF or encountered a read failure — there is no line at all.
> - If `std::getline` succeeds and `line.empty()` is `true`, the user pressed Enter on a blank line; the caller's contract must decide whether a blank line is rejected or acts as a sentinel.
> - After `int n; std::cin >> n;`, flush the rest of that line (e.g. `std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');`) before calling `std::getline`.

### 1.4 Searching and extracting half-open ranges with `find` and `substr`

To split around a delimiter, check `find` against `std::string::npos` before slicing **(S10–S11)**:

```cpp
auto p = s.find(":");
if (p != std::string::npos) { /* found */ }
```

For `s = "A:B"`, `p` is `1`; for `s = "AB"`, `p` equals `std::string::npos` **(S10)**.

Once `p` is verified valid, `substr(pos, count)` takes a **starting index** and a **length** (not an ending index) **(S11)**:

```cpp
std::string left = s.substr(0, p);
std::string right = s.substr(p + 1);
```

When the separator sits at index `p`, the left field covers the half-open index range $[0, p)$ of length `p`, and the right field begins at `p + 1` and extends to the end of the string **(S11)**. Tracing `s = "CS101:87"` gives `p = 5`, `left = "CS101"` (5 characters at indices `0..4`), and `right = "87"` (starting at index `6`) **(S11)**.

## 2. Record Parsing, Character Safety, and Format Limits

### 2.1 Lab 1: specifying and testing an `ID:score` parser

Lab 1 asks students to parse a score line of the form `ID:score` (such as `CS101:87`) **(S12)**:

- **Core:** split the two fields around `:` and validate that both are nonempty **(S12)**.
- **Explore:** reject lines with multiple separators and scores containing non-digit characters, returning a clear error message for malformed input **(S12)**.

The test suite illustrates which rule each case enforces **(S13)**:

| Test input | Expected outcome | Rule enforced **(S13)** |
| --- | --- | --- |
| `CS101:87` | Valid | Nonempty ID, single `:`, valid numeric score |
| `CS101:` | Rejected | Missing / empty score field after `:` |
| `:87` | Rejected | Missing / empty ID field before `:` |
| `CS101:8x` | Rejected | Non-digit character in score field |
| `CS101:8:7` | Rejected | Multiple `:` separators in one record |

### 2.2 Character classification with `<cctype>` and UTF-8 byte length

To validate digits safely in C++, convert each `char` to `unsigned char` before passing it to `<cctype>` classification functions **(S14)**:

```cpp
bool digit = std::isdigit(static_cast<unsigned char>(c)) != 0;
```

Passing a raw `char` whose byte value is negative (on platforms where `char` is signed) directly to `std::isdigit(c)` is unsafe input; additionally, `<cctype>` functions classify single bytes and do not understand multi-byte Unicode characters **(S14)**.

> [!warning] Supplementary — why `std::isdigit(c)` is undefined behavior for negative `char`
> In the C and C++ standards, `std::isdigit(int ch)` requires `ch` to be representable as an `unsigned char` ($0..255$) or equal to `EOF` (typically `-1`). On systems where `char` is signed ($-128..127$), any non-ASCII UTF-8 byte (such as `0xC3` or `0xA1`) sign-extends to a negative `int` other than `EOF`, causing **undefined behavior** (often an out-of-bounds table lookup or debug assertion crash). Casting via `static_cast<unsigned char>(c)` guarantees a value in $0..255$.

A `std::string` stores raw `char` bytes (code units), not human-perceived letters **(S15)**. A Vietnamese character with a diacritic can occupy multiple UTF-8 bytes, so `s.size()` need not equal the number of displayed characters **(S15)**:

```cpp
std::string s = "á";
std::cout << s.size();
```

In UTF-8, `'á'` (U+00E1) is encoded as two bytes (`0xC3 0xA1`), so `s.size()` prints `2` even though only `1` visible letter is displayed **(S15)**.

### 2.3 Deliberately limited formats vs. quoted CSV

A parser's contract must state the exact grammar it supports before implementation **(S16–S17)**:

- Naive splitting on commas works **only** when fields can never contain commas **(S16)**.
- Consider these two lines **(S16)**:

```text
2026-09-28,CS101,87
2026-09-28,"Nguyen, An",87
```

The second line defeats a naive comma split because `"Nguyen, An"` contains an embedded comma inside quotes; supporting quoted CSV requires escaping rules and a proper state-machine parser **(S16)**.

Packaging parsing as a dedicated function separates validation from presentation **(S17)**:

```cpp
bool parseScore(const std::string& line, std::string& id, int& score);
```

A parser maps an input line to either a valid record (`true` with populated outputs) or an error (`false`), and its contract must specify what state the output parameters hold on failure **(S17)**.

## 3. Functions, Parameter Passing, and Contracts

### 3.1 Naming responsibilities, declarations, and definitions

A function names a single coherent responsibility and binds together **parameters**, a **return result**, and a **behavior contract** **(S18)**. A descriptive name such as `int countDigits(const std::string& s);` immediately clarifies its input (a read-only string), output (an integer count of digit characters), and lack of side effects **(S18)**.

C++ separates three syntactic roles **(S19)**:

- A **declaration** (function prototype) announces the function signature before use **(S19)**.
- A **definition** supplies the executable body **(S19)**.
- A **call** evaluates the function with concrete arguments **(S19)**.

```cpp
int square(int x); //declare >>> func prototype
int main() { return square(4); }
int square(int x) { return x * x; }
```

In this example, `main` evaluates `square(4)` and returns `16` to the host environment **(S19)**.

### 3.2 Pass by value, pass by reference, and aliasing

In **pass by value**, the parameter receives its own independent object initialized as a copy of the argument **(S20)**. Modifications inside the function affect only the local copy, leaving the caller's variable unchanged — a clean default for small scalar types **(S20)**:

```cpp
void addOne(int x) { ++x; }
int a = 5;
addOne(a);
std::cout << a; // outputs 5
```

In **pass by reference** (`int&`), the parameter binds directly to the caller's object and can modify it **(S21)**. Use non-`const` references only when mutation is an explicit part of the function's contract, never as a hidden side effect **(S21)**:

```cpp
void addOne(int& x) { ++x; }
int a = 5;
addOne(a);
std::cout << a; // outputs 6
```

Because a reference creates an **alias** rather than a fresh object, two reference parameters can accidentally refer to the **same** underlying variable **(S22)**:

```cpp
void bump(int& x, int& y) { ++x; y += x; }
int a = 2, b = 2;
bump(a, b);
std::cout << a << " " << b << "\n";
int c = 2;
bump(c, c);
std::cout << c;
```

```mermaid
flowchart LR
  subgraph Case1["bump(a, b): distinct objects"]
    A1["a = 2"] --- X1["x (alias to a) -> 3"]
    B1["b = 2"] --- Y1["y (alias to b) -> 2 + 3 = 5"]
  end
  subgraph Case2["bump(c, c): aliased to one object"]
    C1["c = 2"] --- X2["x (alias to c)"]
    C1 --- Y2["y (alias to c)"]
    X2 --> S1["++x makes c = 3"]
    S1 --> S2["y += x computes c += c = 6"]
  end
```

> [!example] Supplementary — trace of `bump(a, b)` vs. `bump(c, c)`
> - In `bump(a, b)` with `a = 2, b = 2`: `++x` increments `a` to `3`; then `y += x` adds `3` to `b`, making `b = 5`. Output line 1 is `3 5`.
> - In `bump(c, c)` with `c = 2`: both `x` and `y` alias `c`. `++x` turns `c` into `3`. When `y += x` runs, `x` is now `3` and `y` is also `3`, so `c` becomes $3 + 3 = 6$ (not `5`!). Output line 2 is `6`.
> - **Aliasing precondition:** to make `x` and `y` behave independently, the contract must state as a precondition that `&x != &y` (the caller must pass two distinct objects).

### 3.3 Read-only string parameters with `const std::string&`

For larger read-only objects like `std::string`, passing by `const std::string&` avoids copying the characters while forbidding modification through the parameter, and the caller retains ownership **(S23)**:

```cpp
bool hasColon(const std::string& text) {
    return text.find(":") != std::string::npos;
}
```

Compared to an unconstrained non-`const` reference `std::string&`, `const std::string&` is easier to trust because the compiler enforces that `hasColon` cannot alter the caller's text (and also allows string literals or temporaries to bind to `text`) **(S23)**.

### 3.4 Preconditions, postconditions, and pure functions

Every interface rests on two halves of a contract **(S24)**:

- A **precondition** states what the caller must guarantee when calling the function **(S24)**.
- A **postcondition** states what the function guarantees upon returning **(S24)**.
- How invalid input is handled (e.g. undefined under precondition vs. returning an error sentinel) is an explicit interface decision **(S24)**.

Consider `int firstIndex(const int a[], int n, int x);` **(S24)**:

> [!note] Supplementary — specifying `firstIndex` and boundary tests for `clampScore`
> - **Contract for `firstIndex(const int a[], int n, int x)`** **(S24)**:
>   - *Preconditions:* `n >= 0`; if `n > 0`, `a` must point to a valid array of at least `n` initialized `int` elements (`a != nullptr`).
>   - *Postconditions:* returns the smallest index $i \in [0, n)$ such that `a[i] == x`, or `-1` if `x` does not appear in `a[0..n-1]`.
> - **Boundary tests for `clampScore`** **(S25)**:
>   - `clampScore(-1)` $\to 0$ (just below lower bound)
>   - `clampScore(0)` $\to 0$ (lower bound)
>   - `clampScore(100)` $\to 100$ (upper bound)
>   - `clampScore(101)` $\to 100$ (just above upper bound)

A **pure function** depends solely on its inputs, has no observable side effects (no I/O, no global mutation), and always produces the same result for the same arguments **(S25)**. Keeping I/O in `main` while helper functions like `clampScore` remain pure makes automated testing effortless **(S25)**:

```cpp
int clampScore(int x) {
    if (x < 0) return 0;
    if (x > 100) return 100;
    return x;
}
```

### 3.5 Return values, output parameters, and function decomposition

A single result usually reads clearest as a direct return value, whereas multiple outputs (such as status + extracted fields) may use documented output parameters **(S26)**:

```cpp
bool parseScore(const std::string& line, std::string& id, int& score);
```

Crucially, **avoid changing an output parameter when validation fails** **(S26)**. (Later in C++, returning a small result `struct` or `std::optional` is an alternative extension **(S26)**.)

Decompose programs so each small, intent-revealing function owns one responsibility — separating **reading**, **parsing**, **validating**, **computing**, and **displaying** **(S27)**:

```mermaid
flowchart LR
  R["readLine (I/O in main)"] --> P["parseScore (knows ID:score format)"]
  P -->|"valid record"| C["gradeBand / statistics (pure computation)"]
  C --> D["printSummary (presentation)"]
  P -->|"invalid line"| E["reportError (presentation)"]
```

Only `parseScore` needs to know the exact `ID:score` text format, allowing parsing to be unit-tested without keyboard input **(S27)**.

## 4. Reusable Score Parser, Bounded Conversion, and Refactoring

### 4.1 Lab 2: delayed-commit parser design

Lab 2 refines `parseScore` into a reusable module **(S28)**:

- **Core:** reject missing colon, empty fields, and out-of-range scores **(S28)**.
- **Explore:** reject extra colons and non-digit characters before numeric conversion; the caller handles printing accepted records or error messages **(S28)**.

To keep failure semantics clean, extract candidate fields into **local variables**, validate everything first, and commit to the output parameters `id` and `score` **only** once every check has succeeded **(S29)**:

```cpp
bool parseScore(const std::string& line,
                std::string& id, int& score) {
    // local parse and validation
    // commit outputs only on success
}
```

Delayed assignment guarantees that on failure, the caller's `id` and `score` keep their prior values — no half-parsed or corrupted state leaks out **(S29)**.

### 4.2 Numeric conversion policies: `std::stoi` vs. manual bounded parsing

Converting a token string into an `int` requires an explicit error policy **(S30)**:

1. `std::stoi` throws exceptions (`std::invalid_argument`, `std::out_of_range`) on malformed or overflowing input **(S30)**.
2. By default, `std::stoi` also silently accepts a valid numeric **prefix** (for example, `"87abc"` parses as `87`) unless you pass `&used` and check `used == token.size()` **(S30)**:

```cpp
std::size_t used = 0;
int x = std::stoi(token, &used);
if (used != token.size()) { /* reject */ }
```

3. Alternatively, for small bounded ranges such as scores in $[0, 100]$, a **manual digit loop** avoids exceptions and integer overflow altogether **(S30–S31)**:

```cpp
int x = 0;
for (char c : token) {
    int d = c - '0';
    if (x > /* missing bound */) return false;
    x = x * 10 + d;
}
```

The slides ask you to assume `token` is nonempty and contains only ASCII digits, and to prove the pre-multiplication guard keeping the loop invariant **(S31–S32)**:

$$
\text{Invariant: } x \text{ equals the decimal value of the processed prefix, with } 0 \le x \le 100.
$$

To guarantee that the next prefix value satisfies $x' = 10x + d \le 100$ **before** performing the multiplication and assignment, we require:

$$
10x + d \le 100 \iff x \le \frac{100 - d}{10} \quad (\text{using integer floor division, since } x \in \mathbb{Z}).
$$

Therefore, the exact failure guard before `x = x * 10 + d;` is:

$$
x > \lfloor (100 - d) / 10 \rfloor \quad \text{(equivalently, } x > 10 \text{ or } (x = 10 \text{ and } d > 0)\text{)}.
$$

> [!example] Supplementary — why `x > (100 - d) / 10` handles `100`, `101`, and a million `9`s
> - Notice why a constant check `x > 9` or `x > 10` without `d` is insufficient: `x > 9` would reject `"100"` on the third digit (`x = 10, d = 0`), while `x > 10` would allow `"101"` (`x = 10, d = 1`) to assign `x = 101` and violate the invariant!
> - With `if (x > (100 - d) / 10) return false;`:
>   - **Base case:** before the loop, `x = 0`, satisfying $0 \le x \le 100$ for the empty prefix.
>   - **Inductive step:** if `x` satisfies $0 \le x \le 100$ and the guard does not trigger, then $x \le (100 - d) / 10$, so $10x + d \le 100$. Because $x \ge 0$ and $0 \le d \le 9$, we also have $0 \le 10x + d \le 100$ and no signed `int` overflow can ever occur.
>   - **Traces:**
>     - `"100"`: digits `1, 0, 0` $\to x = 1 \to x = 10 \to (10 > (100 - 0)/10 = 10$ is `false`$) \to x = 100$. Succeeds!
>     - `"101"`: digits `1, 0, 1` $\to x = 1 \to x = 10 \to (10 > (100 - 1)/10 = 9$ is `true`$) \to$ returns `false` **before** assignment!
>     - A million `'9'`s: digits `9, 9, 9, ...` $\to x = 9 \to x = 99 \to (99 > (100 - 9)/10 = 9$ is `true`$) \to$ returns `false` on the **3rd digit** in $O(1)$ time and $O(1)$ space!
> - **Leading zeros (`"000100"`):** under the grammar "nonempty sequence of ASCII digits in $[0, 100]$", `"000100"` stays at `x = 0` for the leading zeros and reaches `100`, so it passes. If your specification forbids leading zeros (except `"0"` itself), add an explicit separate grammar rule `if (token.size() > 1 && token[0] == '0') return false;`. Note that character validity (`std::isdigit`) remains a separate check **(S32)**.

### 4.3 Testing without I/O and behavior-preserving refactoring

Because `parseScore` takes a `const std::string&` rather than reading from `std::cin`, it can be tested directly on string literals without prompts or files **(S33)**:

```cpp
std::string id = "keep";
int score = 42;
bool ok = parseScore("bad", id, score);
```

When failure promises unchanged outputs, tests should assert **both** `ok == false` and that `id == "keep"` and `score == 42` remain unmodified **(S33)**.

To refactor a monolithic `main` from Lab 1 safely without changing observable behavior **(S34)**:

1. Capture a baseline suite of tests for the existing program **(S34)**.
2. Extract one focused function at a time **(S34)**.
3. Rerun the exact same tests after every change **(S34)**.

## 5. Bytes, String Lifetime, and Interface Cost

### 5.1 Byte offsets in UTF-8 and ASCII delimiter parsing

`find` and `substr` operate on `char` (byte) indices inside `std::string` **(S35)**. Slicing at an arbitrary byte offset inside a multi-byte UTF-8 sequence can split a character in half **(S35)**. However, a parser looking strictly for ASCII delimiters such as `':'` still works safely on UTF-8 bytes, because in UTF-8 every ASCII byte (`0x00..0x7F`) has high bit `0`, whereas every byte belonging to a multi-byte character has high bit `1` (`0x80..0xFF`) — so `':'` (`0x3A`) can never appear inside a multi-byte Vietnamese letter **(S35)**. Counting visible letters in UTF-8, by contrast, requires decoding multi-byte code points (and even grapheme clusters) **(S35)**.

### 5.2 `std::string_view` lifetime and mutation vs. snapshot copies

`std::string_view` (C++17) refers to a contiguous sequence of characters without copying or owning them **(S36)**. Because it is non-owning, returning a `std::string_view` to a local `std::string` that is destroyed when the function returns creates a **dangling view** (undefined behavior) **(S36)**:

```cpp
std::string_view bad() {
    std::string s = "temporary";
    return s;
}
```

A `std::string` copy holds an independent **snapshot**, whereas a `std::string_view` **observes mutations** to the underlying owner (assuming no reallocation invalidates the buffer) **(S37)**:

```cpp
std::string owner = "cat";
std::string copy = owner;
std::string_view view = owner;
owner[0] = 'b';
std::cout << copy << " " << view;
```

This prints `cat bat` **(S37)**. Even though `std::string_view` provides read-only (`const`) access through `view`, that `const` prevents mutating characters *via `view`* — it does not freeze the underlying `owner` string **(S37)**.

```mermaid
flowchart LR
  O["owner: 'cat' -> mutated to 'bat'"] -->|"copies characters (snapshot)"| C["copy: 'cat' (independent memory)"]
  O -.->|"non-owning pointer + size"| V["view (string_view): observes 'bat'"]
  L["local string s in bad() (destroyed at return)"] -.->|"dangling pointer!"| D["returned string_view (undefined behavior)"]
```

### 5.3 Cost of repeated copies and API design guidelines

Passing a long `std::string` by value copies its characters on every call, whereas `const std::string&` avoids copying for read-only access **(S38)**. Still, prioritize **correctness and a clear interface first**, and measure performance before optimizing **(S38)**.

| Parameter / return type | Ownership & mutability | Copy cost | Typical use & lifetime rule **(S20–S23, S36–S38)** |
| --- | --- | --- | --- |
| `std::string` (by value) | Function gets independent copy | Copies characters (for long strings) | When the function needs its own owned, mutable copy or stores it |
| `const std::string&` | Caller owns; read-only alias | Zero copy | Default for read-only `std::string` parameters in CS160 **(S23, S38)** |
| `std::string&` | Caller owns; writable alias | Zero copy | Documented output / in-out parameter (watch aliasing!) **(S21–S22, S26)** |
| `std::string_view` | Non-owning read-only view | Zero copy (pointer + length) | Read-only slice without assuming `std::string`; **never** outlive owner **(S36–S37)** |

## 6. Course Record Cleaner, Review Checklist, and Synthesis

### 6.1 Mini-project: course record cleaner

The topic culminates in a **course record cleaner** **(S39)**:

- Read lines in the restricted `ID:score` format **(S39)**.
- Parse and validate each line with a dedicated function **(S39)**.
- Compute the accepted record count and mean score **(S39)**.
- Report rejected lines along with clear error reasons (core: over an in-memory sample list; explore: broader test suite and categorized errors) **(S39)**.

### 6.2 Code review checklist, exit ticket, and synthesis challenge

Before signing off on a parser implementation, verify four review questions **(S40)**:

1. Does every helper have a clear contract **(S40)**?
2. Are strings read with the intended whitespace rules **(S40)**?
3. Can an empty string or malformed number escape validation **(S40)**?
4. Are any Unicode claims strictly limited to byte behavior **(S40)**?

The **exit ticket** checks four core takeaways **(S41)**:

1. When does `getline` differ from `operator>>` **(S41)**?
2. What does `find` return if the target is absent **(S41)**?
3. How does pass by value differ from pass by reference **(S41)**?
4. What test catches partial numeric input (such as `"CS101:8x"` or `"87abc"` passed to `std::stoi`) **(S41)**?

Finally, the **synthesis challenge** asks you to take a classmate's monolithic function that reads, parses, computes, and prints, extract `bool parseScore(const std::string& line, std::string& id, int& score);` without changing program output, specify failure behavior, and prove preservation with targeted tests **(S42)**.

### 6.3 Preparation for Topic 6

Topic 6 moves from fixed buffers and `std::string` ownership to **runtime-sized arrays and dynamic memory ownership**; review pointer addresses from [[Courses/CS160/Topic-4-Arrays-and-Indexed-Data|Topic 4]] and consider what happens to pointers after `delete[]` **(S43)**.

## 7. Supplementary — Verified C++ Implementation and Python Simulation

### 7.1 Verified C++17 implementation (`parseScore`, bounded conversion, and tests)

Compiled and verified with `g++ -std=c++17 -Wall -Wextra`:

```cpp
#include <cctype>
#include <cstddef>
#include <iomanip>
#include <iostream>
#include <string>
#include <string_view>
#include <vector>

void bump(int& x, int& y) {
    ++x;
    y += x;
}

bool isAllAsciiDigits(const std::string& token) {
    if (token.empty()) return false;
    for (char c : token) {
        if (std::isdigit(static_cast<unsigned char>(c)) == 0) {
            return false;
        }
    }
    return true;
}

bool parseBoundedInt(const std::string& token, int minVal, int maxVal, int& out) {
    if (!isAllAsciiDigits(token)) return false;
    int x = 0;
    for (char c : token) {
        int d = c - '0';
        if (x > (maxVal - d) / 10) {
            return false;
        }
        x = x * 10 + d;
    }
    if (x < minVal) return false;
    out = x;
    return true;
}

bool parseScore(const std::string& line, std::string& id, int& score) {
    std::size_t colon = line.find(':');
    if (colon == std::string::npos) return false;
    if (line.find(':', colon + 1) != std::string::npos) return false;

    std::string candidateId = line.substr(0, colon);
    std::string scoreToken = line.substr(colon + 1);
    if (candidateId.empty() || scoreToken.empty()) return false;

    int candidateScore = 0;
    if (!parseBoundedInt(scoreToken, 0, 100, candidateScore)) return false;

    id = candidateId;
    score = candidateScore;
    return true;
}

int main() {
    std::string s = "CS101";
    auto p = s.find(':');
    std::cout << "npos_found=" << (p == std::string::npos)
              << " p_plus_1=" << (p + 1)
              << " substr=" << s.substr(0, p) << " / " << s.substr(p + 1) << "\n";

    std::string utf = "á";
    std::cout << "utf8_bytes=" << utf.size() << "\n";

    int a = 2, b = 2;
    bump(a, b);
    int c = 2;
    bump(c, c);
    std::cout << "bump_distinct=" << a << " " << b << " bump_aliased=" << c << "\n";

    std::string owner = "cat";
    std::string copy = owner;
    std::string_view view = owner;
    owner[0] = 'b';
    std::cout << "copy_view=" << copy << " " << view << "\n";

    std::string tok = "87abc";
    std::size_t used = 0;
    int x = std::stoi(tok, &used);
    std::cout << "stoi_val=" << x << " used=" << used << " size=" << tok.size() << "\n";

    std::string id = "keep";
    int score = 42;
    bool okBad = parseScore("CS101:8x", id, score);
    std::cout << "bad_ok=" << okBad << " preserved=" << id << ":" << score << "\n";

    std::string huge = "CS101:" + std::string(1000000, '9');
    bool okHuge = parseScore(huge, id, score);
    std::cout << "huge_ok=" << okHuge << " preserved=" << id << ":" << score << "\n";

    bool ok100 = parseScore("CS101:100", id, score);
    std::cout << "100_ok=" << ok100 << " parsed=" << id << ":" << score << "\n";

    id = "keep";
    score = 42;
    bool ok101 = parseScore("CS101:101", id, score);
    std::cout << "101_ok=" << ok101 << " preserved=" << id << ":" << score << "\n";

    std::vector<std::string> lines = {
        "CS101:87", "CS101:", ":87", "CS101:8x", "CS101:8:7", "CS102:100", "CS103:73"
    };
    int accepted = 0;
    long long sum = 0;
    for (const std::string& line : lines) {
        std::string recId;
        int recScore = 0;
        if (parseScore(line, recId, recScore)) {
            ++accepted;
            sum += recScore;
        }
    }
    double avg = accepted > 0 ? static_cast<double>(sum) / accepted : 0.0;
    std::cout << std::fixed << std::setprecision(2)
              << "accepted=" << accepted << " avg=" << avg << "\n";
    return 0;
}
```

Observed output:

```text
npos_found=1 p_plus_1=0 substr=CS101 / CS101
utf8_bytes=2
bump_distinct=3 5 bump_aliased=6
copy_view=cat bat
stoi_val=87 used=2 size=5
bad_ok=0 preserved=keep:42
huge_ok=0 preserved=keep:42
100_ok=1 parsed=CS101:100
101_ok=0 preserved=keep:42
accepted=3 avg=86.67
```

### 7.2 Runnable Python simulation of record parsing, precondition validation, and edge cases

The Python script below models C++ `npos` unsigned wrap-around, enforces the `parseScore` contract with bounded pre-multiplication validation (`x > (100 - d) // 10`), checks output preservation on failure, and categorizes edge cases over an in-memory record batch.

```python
# Simulate C++ npos wrap-around, strict ID:score parsing, bounded validation, and record cleaning

UINT64_MOD = 1 << 64
NPOS = UINT64_MOD - 1


def simulate_unchecked_find_bug(s: str, sep: str = ":") -> str:
    idx = s.find(sep)
    p = NPOS if idx == -1 else idx
    p_plus_1 = (p + 1) % UINT64_MOD  # unsigned wrap-around turns NPOS + 1 into 0
    left = s[:p] if p == NPOS else s[0:p]
    right = s[p_plus_1:]
    return f"p_plus_1={p_plus_1} -> {left} / {right}"


def parse_bounded_score(token: str, min_val: int = 0, max_val: int = 100) -> tuple[bool, int | None, str]:
    if not token:
        return False, None, "empty score"
    for ch in token:
        if not ("0" <= ch <= "9"):
            return False, None, "non-digit in score"
    x = 0
    for ch in token:
        d = ord(ch) - ord("0")
        if x > (max_val - d) // 10:
            return False, None, "score out of range"
        x = x * 10 + d
    if x < min_val:
        return False, None, "score below minimum"
    return True, x, "ok"


def parse_score_contract(line: str, state: dict) -> tuple[bool, str]:
    if not isinstance(line, str):
        raise TypeError("precondition violated: line must be str")
    colon = line.find(":")
    if colon == -1:
        return False, "missing colon"
    if line.find(":", colon + 1) != -1:
        return False, "extra colon"

    candidate_id = line[:colon]
    score_token = line[colon + 1 :]
    if not candidate_id:
        return False, "empty id"

    ok, candidate_score, reason = parse_bounded_score(score_token, 0, 100)
    if not ok:
        return False, reason

    # Commit outputs only after all checks succeed
    state["id"] = candidate_id
    state["score"] = candidate_score
    return True, "ok"


print(simulate_unchecked_find_bug("CS101"))

state = {"id": "keep", "score": 42}
edge_cases = [
    "CS101:87",
    "CS101:0",
    "CS101:100",
    "CS101:101",
    "CS101:",
    ":87",
    "CS101",
    "CS101:8x",
    "CS101:8:7",
    "CS101:" + "9" * 1000,
]

accepted_scores = []
for line in edge_cases:
    prev = dict(state)
    ok, reason = parse_score_contract(line, state)
    if ok:
        accepted_scores.append(state["score"])
        print(f"ACCEPT {line!r} -> {state['id']}:{state['score']}")
    else:
        assert state == prev, "output parameters mutated on failure!"
        label = "<1000-nines>" if len(line) > 30 else repr(line)
        print(f"REJECT {label} ({reason}) kept={state['id']}:{state['score']}")

avg = sum(accepted_scores) / len(accepted_scores)
print(f"SUMMARY accepted={len(accepted_scores)} avg={avg:.2f}")
# p_plus_1=0 -> CS101 / CS101
# ACCEPT 'CS101:87' -> CS101:87
# ACCEPT 'CS101:0' -> CS101:0
# ACCEPT 'CS101:100' -> CS101:100
# REJECT 'CS101:101' (score out of range) kept=CS101:100
# REJECT 'CS101:' (empty score) kept=CS101:100
# REJECT ':87' (empty id) kept=CS101:100
# REJECT 'CS101' (missing colon) kept=CS101:100
# REJECT 'CS101:8x' (non-digit in score) kept=CS101:100
# REJECT 'CS101:8:7' (extra colon) kept=CS101:100
# REJECT <1000-nines> (score out of range) kept=CS101:100
# SUMMARY accepted=3 avg=62.33
```

## Common misconceptions and important distinctions

- **Calling `substr(p + 1)` before checking `p != std::string::npos`:** because `npos` is an unsigned all-ones sentinel, `npos + 1` wraps around to `0` and silently returns the entire string **(S3)**.
- **`s[0]` on an empty string vs. `s.front()`:** `s[0]` reads `'\0'` on an empty `std::string`, whereas `s.front()` is undefined behavior; check `!s.empty()` first **(S6)**.
- **Mixing `operator>>` and `std::getline`:** `operator>>` stops before whitespace and leaves `'\n'` in the stream; an immediate `std::getline` reads an empty string unless the newline is consumed **(S8)**.
- **Passing raw `char` to `<cctype>`:** negative `char` values (such as UTF-8 continuation bytes on signed-`char` platforms) cause undefined behavior in `std::isdigit`; cast via `static_cast<unsigned char>(c)` **(S14)**.
- **Byte count vs. visible characters:** `std::string::size()` counts `char` bytes (`"á"` has `size() == 2` in UTF-8), not displayed letters **(S15, S35)**.
- **Aliasing reference parameters:** two non-`const` references like `bump(c, c)` refer to the same variable; `++x` changes `y` too **(S22)**.
- **Using `std::stoi(token)` without `&used`:** `std::stoi("87abc")` returns `87` instead of rejecting trailing non-digits unless `used == token.size()` is checked (and exceptions are caught) **(S30)**.
- **Pre-multiplication bound without `d`:** checking `x > 10` lets `"101"` assign `101`, whereas `x > 9` falsely rejects `"100"`; the exact guard is `x > (100 - d) / 10` **(S31–S32)**.
- **`const` in `std::string_view`:** prevents mutation *through the view*, not mutation through the owning `std::string` (nor dangling when the owner is destroyed) **(S36–S37)**.

## Summary

- Check `p != std::string::npos` before slicing `[0, p)` and `p + 1` with `substr`, check `!s.empty()` before indexing, and choose `operator>>` vs. `std::getline` deliberately **(S3–S11)**.
- Specify accepted grammars and error policies up front; cast bytes to `unsigned char` for `<cctype>` and keep UTF-8 byte counts distinct from visible characters **(S12–S17, S35)**.
- Express single-responsibility interfaces with clear preconditions, postconditions, pure helpers where possible, `const std::string&` for read-only strings, and delayed output commits on validation failure **(S18–S29)**.
- Guard bounded decimal conversion with `x > (100 - d) / 10`, test parsers in isolation without I/O, refactor incrementally under regression tests, and ensure `std::string_view` never outlives its owner **(S30–S42)**.

## Review questions

1. Why does `s.substr(0, p) << " / " << s.substr(p + 1)` print `"CS101 / CS101"` when `s = "CS101"` and `p = s.find(':')`?
2. When mixing `std::cin >> count;` and `std::getline(std::cin, name);`, what goes wrong if you do not clear the input buffer, and what two distinct conditions can `std::getline` encounter?
3. Why must we write `std::isdigit(static_cast<unsigned char>(c))` instead of `std::isdigit(c)`, and why does `std::string{"á"}.size()` equal `2` in UTF-8?
4. Trace `void bump(int& x, int& y) { ++x; y += x; }` for `bump(a, b)` (starting at `2, 2`) and `bump(c, c)` (starting at `2`), and state an aliasing precondition.
5. Derive the pre-multiplication guard for parsing an ASCII digit string into $[0, 100]$ and explain why `x > 10` alone fails on `"101"`.
6. Why does `std::string_view bad()` returning a local `std::string` fail, and why does a `std::string_view` observe `owner[0] = 'b'` while a `std::string` copy still prints `"cat"`?

> [!question]- Short answers
> 1. `find(':')` returns `std::string::npos`, an unsigned all-ones value; `s.substr(0, npos)` clamps to `"CS101"`, while `p + 1` wraps around to `0`, making `s.substr(p + 1)` extract `s.substr(0)` = `"CS101"` **(S3, S10–S11)**.
> 2. `operator>>` leaves the trailing `'\n'` in the stream, so `std::getline` reads an empty line. Distinctively, a failing `std::getline` return means EOF/stream error (missing line), whereas succeeding with `name.empty()` means an empty line **(S8–S9)**.
> 3. Non-ASCII bytes in signed `char` become negative integers other than `EOF`, causing undefined behavior in `<cctype>` **(S14)**. In UTF-8, `'á'` uses two bytes (`0xC3 0xA1`), and `size()` counts `char` bytes rather than visible letters **(S15)**.
> 4. `bump(a, b)` prints `3 5`; `bump(c, c)` prints `6` because `x` and `y` alias `c`, so `++x` updates `c` to `3` and `y += x` computes $3 + 3 = 6$. Precondition: `&x != &y` **(S22)**.
> 5. Requiring $10x + d \le 100$ gives the guard `x > (100 - d) / 10`. Checking only `x > 10` lets `"101"` pass at `x = 10, d = 1` and assign `x = 101` before failing **(S31–S32)**.
> 6. Local `s` is destroyed when `bad()` returns, leaving the non-owning `std::string_view` dangling **(S36)**. A `std::string` copy owns its own character snapshot (`"cat"`), whereas `view` points to `owner`'s buffer and therefore sees the mutation (`"bat"`) **(S37)**.

## References

- Lecture slides: `CS160_Topic5_Updated.pdf`, slides 1–43 (private course material, not published).
- Course syllabus: `APCS_CS160_Course syllabus_2025.pdf`, §5 and §7.
- Textbooks (syllabus §7): Stephen Prata, *C++ Primer Plus*, SAMS; Walter Savitch, *Absolute C++*, 6th ed., Addison Wesley.

---

Previous: [[Courses/CS160/Topic-4-Arrays-and-Indexed-Data|Topic 4]] | Course index: [[Courses/CS160/index|CS160]]
