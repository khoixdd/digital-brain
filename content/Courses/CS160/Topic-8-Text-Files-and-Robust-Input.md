---
title: "Topic 8 — Text Files, Streams, Validation, and Persistence"
note_id: cs160-topic-8
lang: en
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "T8"
order: 108
sources:
  - "CS160_Topic8_Updated.pdf (slides 1–42)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Prata, C++ Primer Plus, 6th ed., Chapter 6 (§6.8 Simple File Input/Output) and Chapter 17 (Input, Output, and Files); Savitch, Absolute C++, 6th ed., Chapter 12 (Streams and File I/O)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs160, streams, text-files, validation, persistence, lecture]
publish: true
---

> [!info] How to read this note
> **Source.** Lecture slides `CS160_Topic8_Updated.pdf` (42 slides). A reference such as **(S12)** points to slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture content with slide references. Blocks and sections titled **Supplementary** contain explanations, worked traces, edge-case analyses, C++ code, and Python simulations added for study; they are not part of the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Previous.** [[Courses/CS160/Topic-7-Linked-Lists-and-Invariants|Topic 7]] (linked lists and invariants; this topic also builds on Topic 4/5 arrays, strings, and parsers).

## Overview

In the CS160 syllabus teaching plan (§5), Topic 2 covers *"Inputs and outputs: formatting and text files"*. In the updated modern C++ slide series, **Topic 8** (`CS160_Topic8_Updated.pdf`, inferred from title) develops that material into a rigorous treatment of **text files, stream states, record validation, and persistence** **(S1)**. Rather than treating file I/O as a simple syntax wrapper, the lecture organizes the workflow around two tiers: a **core** goal of reading and writing a small text dataset, and an **explore** goal of reasoning about partial failure and explicit format contracts **(S1)**.

The lecture proceeds through five parts **(S4)**:

1. **Streams and file state** — why text files persist beyond process lifetime, opening `ifstream`/`ofstream`, and how `eofbit`, `failbit`, and boolean stream conversion work **(S3, S5–S7)**.
2. **Line reading and Lab 1** — `std::getline` vs. `operator>>`, the classic `!eof()` loop bug, mixed extraction hazards, and adversarial integer-file inputs **(S8–S14)**.
3. **Parsing and validation** — the restricted `ID:score` contract, separating splitting/validation from commit, `istringstream` prefix pitfalls, duplicate policies, and Lab 2 **(S15–S24)**.
4. **Output, failure, and persistence** — failure locations, tolerant vs. atomic commit policies, truncate vs. append, scope-based vs. explicit `close()`, flushing, UTF-8 vs. byte length, LF/CRLF endings, bounded-domain streaming median, and temporary-file replacement **(S25–S36)**.
5. **Review and synthesis** — Bug Court, test matrices, the persistent leaderboard mini-project, hand-computed oracles, reproducible defect reports, and an exit ticket **(S37–S42)**.

**Learning objectives.** After this lecture you should be able to **(S2)**:

- open text files with `std::ifstream` and `std::ofstream` and inspect stream state before and after I/O operations;
- read lines with `std::getline` without losing the final record or duplicating records via `!eof()` bugs;
- validate a deliberately restricted record format (`ID:score`) by checking boundaries, character rules, trailing junk, and numeric range before committing state;
- write persistent reports cleanly, choose between truncation and `ios::app`, handle close/flush/replacement boundaries, and reason about encodings, line endings, and streaming memory bounds.

## 1. Stream state, EOF semantics, and opening text files

### 1.1 Diagnostic preview: a successful line read can also reach EOF

The lecture opens with a diagnostic puzzle: suppose the final line of an input source has **no trailing newline character** **(S3)**. Predict the output after each successful `std::getline`, and decide whether `eof() == true` means the current line must be discarded **(S3)**:

```cpp
std::istringstream in("A\nB");
std::string line;
while (std::getline(in,line))
    std::cout << line << ":" << in.eof() << " ";
std::cout << "fail=" << in.fail();
```

> [!example] Supplementary — trace and verified output for Slide 3
> Compiling and running the snippet in C++17 produces:
>
> ```text
> A:0 B:1 fail=1
> ```
>
> Step-by-step state transitions:
>
> 1. **First call `std::getline(in, line)`:** reads `'A'`, consumes and discards `'\n'`, stops. Because it stopped at the delimiter `'\n'` without hitting the end of the stream, `eofbit = 0`, `failbit = 0`, and `bool(in)` is `true`. It prints `A:0 `.
> 2. **Second call `std::getline(in, line)`:** reads `'B'`, then attempts to read the next character to look for `'\n'` and encounters the end of `"A\nB"`. That sets **`eofbit = 1`**, **but** because `'B'` was extracted, the read **succeeded** (`failbit = 0`, `bool(in)` is `true`). Thus `in.eof()` is `1`, **and `"B"` must not be discarded**! It prints `B:1 `.
> 3. **Third call `std::getline(in, line)`:** immediately encounters EOF before extracting any character, so `getline` sets **`failbit = 1`** (alongside `eofbit = 1`). Now `bool(in)` becomes `false`, terminating the `while` loop, and `in.fail()` evaluates to `1`, printing `fail=1`.

### 1.2 Why text files?

Variables in main memory disappear once a process terminates **(S5)**. A **file** stores a sequence of bytes on persistent storage that another program — or a later run of the same program — can read **(S5)**. For that exchange to work, the **file format is a contract between writer and reader**: both sides must agree on delimiters, field order, types, encoding, and line-ending conventions **(S5)**.

### 1.3 Opening input and output files

- **Opening an input file (`std::ifstream`)** **(S6):** An `ifstream` object owns a file handle while the stream is open. Opening can fail because the path does not exist or permissions forbid reading, so code must check the stream before attempting to parse **(S6)**:

```cpp
std::ifstream in("scores.txt");
if(!in){
    std::cerr << "Cannot open file\n";
    return 1;
}
```

- **Opening an output file (`std::ofstream`)** **(S7):** An `ofstream` opens an output destination. By default, opening an existing file with `std::ofstream` **truncates** (clears) its previous contents, so you must choose both the file path and the open mode deliberately **(S7)**:

```cpp
std::ofstream out("report.txt");
if(!out) return 1;
```

> [!note] Supplementary — what happens if `scores.txt` is missing or `report.txt` already exists?
> - If `scores.txt` is missing (or unreadable), the constructor leaves `in` in a failed state (`failbit` set), so `!in` is `true`; the program prints `"Cannot open file\n"` to `std::cerr` and exits with status `1` without touching any records. Note that `ifstream` does **not** create a missing file.
> - If `report.txt` already exists and is writable, `std::ofstream out("report.txt")` opens it with implicit `std::ios::out | std::ios::trunc`, immediately erasing its prior contents to zero bytes before any `out << ...` executes. If the directory does not exist or permissions deny writing, `!out` is `true`.

## 2. Line reading, formatted extraction, and stream states

### 2.1 Reading complete lines with `std::getline`

`std::getline(in, line)` reads characters up to the newline delimiter, **removes** the newline delimiter from the stream without storing it in `line`, and returns the stream reference **(S8)**. Because an **empty line** (`"\n"`) yields an empty string `""` as a valid extracted line, it is distinct from EOF **(S8)**. Using `std::getline(in, line)` directly as the `while` condition ties the loop body strictly to read success **(S8)**:

```cpp
std::string line;
while(std::getline(in, line)){
    // process this line once
}
```

> [!example] Supplementary — empty file vs. one empty line
> - **Empty file (`""`, 0 bytes):** The very first `std::getline(in, line)` hits EOF before reading any characters, sets `eofbit` and `failbit`, evaluates to `false`, and executes the loop body **0 times**.
> - **File with one empty line (`"\n"`, 1 byte):** The first `std::getline` consumes `'\n'`, stores `line = ""`, leaves `failbit = 0`, and enters the loop body **1 time**. The second `std::getline` hits EOF immediately, sets `failbit = 1`, and exits.

### 2.2 The classic `!eof()` loop bug

`eof()` becomes `true` **only after** a read attempt actually reaches the end of the stream — it does not predict whether the *next* read will succeed **(S9)**. Checking `!in.eof()` at the top of a loop can therefore enter the body one extra time after the last real line, execute a failing `getline`, and process a stale or empty `line` as a spurious record **(S9)**:

```cpp
while(!in.eof()){
    std::getline(in,line);
    // buggy: may process an empty line
}
```

Making successful extraction the loop condition (`while(std::getline(in, line))`) eliminates this bug **(S9)**.

> [!example] Supplementary — verified one-line counterexample (`"A\n"`)
> Suppose a file contains `"A\n"`:
>
> 1. Before iteration 1: `in.eof()` is `false`, so `!in.eof()` is `true`. `getline` reads `"A"` and consumes `'\n'`. Because it stopped at `'\n'` without reading past end, `in.eof()` is **still `false`**. Record `"A"` is processed.
> 2. Before iteration 2: `in.eof()` is still `false`! The loop enters again, `getline` tries to read past EOF, sets `eofbit = 1` and `failbit = 1`, leaves `line` empty (`""`), and the loop **erroneously processes an extra empty record**.

### 2.3 Formatted extraction (`operator>>`) versus `getline`

`operator>>` skips leading whitespace and reads a single whitespace-delimited token, whereas `std::getline` preserves spaces within a line **(S10)**. You must choose between them based on the record grammar **(S10)**:

```cpp
std::string id; int score;
while(in >> id >> score){
    // token-based records
}
```

For instance, if an ID may contain internal spaces (such as `"CS 160"`), `in >> id` would stop at the space and fail when trying to parse `"160"` or the remainder as the next field; `getline` (paired with an explicit non-space delimiter such as `':'`) handles spaces inside fields cleanly **(S10)**.

### 2.4 Input stream states: `goodbit`, `eofbit`, `failbit`, and `badbit`

Four status bits describe a stream's condition **(S11)**:

- `goodbit`: no errors, ready for I/O;
- `eofbit`: end-of-file was reached during an extraction;
- `failbit`: a logical formatting or extraction failure occurred (e.g., non-digit text when reading an `int`, or no characters extracted before EOF);
- `badbit`: an unrecoverable low-level I/O error occurred (e.g., hardware/read error).

A failed read (`!in`) can represent either **normal EOF** or **malformed data** **(S11)**. Therefore, a loop such as `while(in >> score)` alone hides *why* it stopped: silently treating a mid-file formatting failure as normal end-of-file loses data without warning **(S11)**.

> [!note] Supplementary — stream state flags and member queries
> | Query | Meaning | Expression in terms of flags |
> | --- | --- | --- |
> | `s.good()` | Stream has no flags set | `rdstate() == goodbit` |
> | `s.eof()` | End-of-file encountered | `(rdstate() & eofbit) != 0` |
> | `s.fail()` | Extraction failed or low-level I/O failed | `(rdstate() & (failbit \| badbit)) != 0` |
> | `s.bad()` | Low-level stream integrity error | `(rdstate() & badbit) != 0` |
> | `bool(s)` | Last operation succeeded (not failed) | `!s.fail()` |
>
> After `while(in >> score)` exits, checking `if(in.eof() && !in.bad())` vs. `else if(in.fail())` distinguishes clean EOF from malformed input. Notice also that `bool(s)` checks `!s.fail()`, **not** `s.good()`: on Slide 3, after reading `"B"` at EOF, `eofbit` is set (`good()` is `false`), yet `fail()` is `false` so `bool(in)` is `true`!

### 2.5 Mixed extraction needs care

When `operator>>` extracts a number, it stops at the whitespace delimiter right after the digits — leaving the trailing newline `'\n'` unread in the buffer **(S12)**. Calling `std::getline` next immediately consumes that leftover `'\n'` and returns an empty remainder of the first line **(S12)**:

```cpp
int n; std::string line;
in >> n;
std::getline(in,line); // remainder of line
```

If the file begins with `"3\nCS160:87"`, then `in >> n` sets `n = 3` and leaves `"\nCS160:87"` in the stream; the subsequent `std::getline(in, line)` consumes `'\n'` and yields `line = ""` (length `0`) instead of `"CS160:87"` **(S12)**. Decide deliberately whether to discard the remainder (e.g., `std::getline(in, line)` or `in.ignore(...)`) or parse the whole input line-by-line **(S12)**.

### 2.6 Lab 1: file summary and adversarial files

**Lab 1** asks you to read one integer per line from a text file: the **core** task counts valid integers and computes their sum, while the **explore** task reports the line number of the first malformed line and explicitly specifies empty-file behavior **(S13)**.

To test whether a file reader is genuinely robust, construct **adversarial files** **(S14)**:

- empty file (0 bytes), blank line (`"\n"`), and spaces-only line (`"   \n"`);
- a valid integer followed by trailing junk (e.g., `"42abc"`);
- a huge integer outside the `int` range (overflow);
- a missing file and a file whose permissions deny reading.

## 3. Record parsing, validation, and policy

### 3.1 A restricted score record

To make validation unambiguous and fully testable, the lecture defines a deliberately simple record grammar **(S15)**:

- Format: `ID:score`
- Exactly **one colon** `:` separating the two fields
- **Nonempty** `ID` (no quoting, no embedded colon in `ID`)
- Decimal integer `score` in the closed interval $[0, 100]$

Valid examples: `CS160:87`, `CS163:95` **(S15)**. Invalid example: `CS160:8x` (contains non-digit `'x'`) **(S15)**.

### 3.2 Parsing pipeline and line-number tracking

Each line flows through a strict four-stage pipeline **(S16)**:

```mermaid
flowchart LR
    A["1. Read line (getline)"] --> B["2. Split on ':'"]
    B --> C["3. Validate ID and score in [0,100]"]
    C -- "valid" --> D["4. Commit to accepted totals"]
    C -- "invalid" --> E["Reject & log lineNo (totals unchanged)"]
```

- **Local staging:** Parse and validate into **local candidate variables** first; commit to shared accumulators or data structures only after all checks pass, so one rejected line never corrupts accepted totals **(S16)**.
- **Line numbering:** Increment `lineNo` immediately after every successful `std::getline`, and keep that count even when a record is rejected so error diagnostics pinpoint the exact physical line **(S17)**:

```cpp
std::string line; int lineNo=0;
while(std::getline(in,line)){
    ++lineNo;
    // parse or report lineNo
}
```

### 3.3 Validation before conversion and `istringstream` pitfalls

Check field boundaries and score characters **before** or **around** numeric conversion, because built-in conversion functions can either fail or silently accept only a prefix, and the parser's return value must clearly distinguish accepted from rejected lines **(S18)**.

- **Using `std::istringstream` carefully** **(S19):** An `istringstream` isolates one token or line for parsing, and checking an extra character detects trailing tokens — but whitespace policy must still be explicit **(S19)**:

```cpp
std::istringstream ss(token);
int score; char extra;
if(!(ss >> score) || (ss >> extra))
    return false;
```

> [!note] Supplementary — why `"87 "` passes Slide 19's check
> Because `operator>>` skips leading whitespace by default, after `ss >> score` reads `87` from `"87 "`, the remaining stream contains `" "`. Then `ss >> extra` skips that space, hits EOF, and evaluates to `false`! Thus `!(ss >> score) || (ss >> extra)` is `false` — meaning `"87 "` **is accepted** by this snippet, as is `" 87"` or `"+87"`. If your format contract forbids spaces or `+` signs, `istringstream` alone is too permissive unless you inspect the raw characters or disable `skipws`.

- **Prefix acceptance in numeric extraction** **(S20):** Extraction stops as soon as a non-digit is reached:

```cpp
std::istringstream in("87junk");
int score=0;
in >> score;
std::cout << bool(in) << " " << score;
```

Running this prints `1 87`: `in >> score` **succeeds** (`bool(in)` is `true`, `score` is `87`), leaving `"junk"` unread in the stream **(S20)**!

- **Full consumption and explicit whitespace/sign rules** **(S21):** A parser that extracts `87` from `"87x"` without checking the remainder silently accepts malformed input. A strict validator must require **full consumption** of the token and explicitly decide whether leading/trailing spaces (`" 87 "`) or signs (`"+87"`) are permitted **(S20–S21)**.

> [!example] Supplementary — verified strict `ID:score` parser in C++17
> Instead of relying on `operator>>` (which accepts `+87`, leading spaces, and overflows differently across calls), scanning the characters directly enforces the Slide 15–21 contract unambiguously and prevents `int` overflow on huge digit strings:
>
> ```cpp
> bool parseStrictRecord(const std::string& line, std::string& outId, int& outScore) {
>     size_t colonPos = line.find(':');
>     if (colonPos == std::string::npos) return false;
>     if (line.find(':', colonPos + 1) != std::string::npos) return false;
>
>     std::string id = line.substr(0, colonPos);
>     std::string scoreStr = line.substr(colonPos + 1);
>     if (id.empty() || scoreStr.empty()) return false;
>
>     for (unsigned char ch : id) {
>         if (std::isspace(ch)) return false;
>     }
>     for (unsigned char ch : scoreStr) {
>         if (!std::isdigit(ch)) return false;
>     }
>
>     int val = 0;
>     for (unsigned char ch : scoreStr) {
>         val = val * 10 + (ch - '0');
>         if (val > 100) return false;
>     }
>     outId = id;
>     outScore = val;
>     return true;
> }
> ```
>
> Tested with `g++ -std=c++17`, this accepts `"CS160:87"` and `"CS163:95"`, while rejecting `"CS160:8x"`, `"CS160:87 "`, `"CS160:+87"`, `":87"`, `"CS160:"`, `"CS160:101"`, `"CS160:999999999999999999"`, and `"A:B:80"`.

### 3.4 Duplicate keys, Lab 2, and the no-data case

- **Duplicate-ID policy** **(S22):** When the same `ID` appears more than once, a loader must choose one explicit rule before aggregating:
  1. **Correction (overwrite / latest wins):** replace the previous score for that ID;
  2. **Duplicate error:** accept the first occurrence and reject subsequent ones;
  3. **Separate records:** keep both entries independently.
  Always test a duplicate appearing *after* a valid record **(S22)**.
- **Lab 2 (leaderboard loader)** **(S23):** Read `ID:score` lines from `scores.txt` (building on Topic 5's parser and either Topic 4's array or [[Courses/CS160/Topic-7-Linked-Lists-and-Invariants|Topic 7]]'s linked list). The **core** goal computes accepted count and average; the **explore** goal detects duplicates, reports every rejected line with its line number, and writes a summary file **(S23)**.
- **No-data edge case** **(S24):** Both an empty file and a fully rejected file produce `accepted == 0`. Guard the average calculation against **division by zero**, while still reporting total lines read and all rejection reasons **(S24)**.

## 4. Failure boundaries, output persistence, and encodings

### 4.1 Failure locations and commit policies

Robust file code distinguishes **where** a failure occurs **(S25)**:

1. **Before the first read:** opening the input file fails.
2. **Midway through reading:** low-level stream error (`badbit`) vs. rejecting a single malformed line while the file remains readable.
3. **After input processing:** writing to the output file or closing the output stream fails.

**Commit policy** **(S26):** Suppose lines 1–100 are valid and line 101 is malformed:

- A **tolerant import** retains the 100 valid records and reports the rejection of line 101.
- An **atomic import** rejects the entire load and leaves the previous dataset unchanged.

Parsing each line into local candidate variables protects only **that single line**; achieving **whole-file atomicity** requires staging all new records in a temporary container before committing them to the live dataset **(S26)**.

### 4.2 Writing reports, truncate vs. append, close, and flushing

- **Writing a report** **(S27):** Output text needs stable labels and separators (`key=value`), and code must check the stream *after* writing because a successful `open` does not guarantee that every subsequent write succeeds (e.g., disk full):

```cpp
out << "accepted=" << accepted << "\n";
out << "rejected=" << rejected << "\n";
if(!out) std::cerr << "Write failed\n";
```

- **Truncate vs. append** **(S28):** Default `std::ofstream` replaces (truncates) an existing file, whereas `std::ios::app` appends at the end for an error or event log:

```cpp
std::ofstream log("errors.txt",std::ios::app);
if(!log) return 1;
```

Note that `ios::app` alone **does not prevent duplicate entries** if the same program runs twice on the same input **(S28)**.

- **Scope closes streams vs. explicit `close()`** **(S29):** File streams release their OS handles automatically when they go out of scope (RAII), so normal scope exit closes the file. However, calling `out.close()` explicitly lets code inspect **close-time failures**:

```cpp
out.close();
if(!out) std::cerr << "Close failed\n";
```

> [!note] Supplementary — why can a final write appear successful yet `close()` fail?
> Output streams buffer data in user-space memory for efficiency. Earlier `out << ...` calls may merely copy bytes into that in-memory buffer and return with `good()` state. When `out.close()` runs, it flushes remaining buffered bytes to the operating system and closes the file descriptor; if the disk is full or an I/O error occurs during that final flush, `close()` sets `failbit`/`badbit`! Checking `if(!out)` after `out.close()` catches these delayed failures that a destructor would silently ignore.

- **Flushing and performance** **(S30):** `std::endl` inserts a newline **and** forces a buffer flush, whereas `"\n"` inserts a newline without forcing a flush:

```cpp
out << value << "\n";
// out << value << std::endl;
```

Frequent flushing via `std::endl` can significantly slow down large outputs; reserve immediate flushing for interactive prompts or critical diagnostic logs where output must appear before a potential crash **(S30)**.

### 4.3 Encoding (`UTF-8`) and line endings (`LF` vs. `CRLF`)

- **Text encoding** **(S31):** A text file is a byte sequence interpreted under a chosen encoding. UTF-8 Vietnamese characters (such as `'Â'` or `'ệ'`) occupy **multiple bytes**, so `std::string::size()` / `length()` counts **bytes**, not visible characters (graphemes) **(S31)**. For example, in UTF-8, `"An"` has length `2` bytes, whereas `"Ân"` has length `3` bytes even though both display two letters.
- **Line endings** **(S32):** Files produced on Unix/Linux/macOS typically use `LF` (`\n`), while files produced on Windows often use `CRLF` (`\r\n`). Because `std::getline` strips only `\n` by default, reading a `CRLF` file leaves a stray carriage return `'\r'` (byte value `13`) at the end of `line` **(S32)**. A parser should explicitly state its newline assumption or strip a trailing `'\r'` when present **(S32)**.

### 4.4 Streaming, bounded-domain median, and partial output replacement

- **Streaming for large files** **(S33):** Reading one line at a time keeps memory usage bounded by the length of a single line ($O(L)$), whereas storing every record grows memory linearly with record count ($O(N)$). Aggregations such as count, sum, average, and maximum need no retained records at all **(S33)**.
- **Exact streaming median with a bounded domain** **(S34):** Because valid scores are integers in $\{0, 1, \dots, 100\}$ regardless of how many millions of lines are in the file, we can compute the exact **lower median** in $O(1)$ memory with respect to $N$ **(S34)**:
  1. Maintain an array of **101 frequency counters** `freq[0..100]` and an accepted-record count $n$.
  2. For $n > 0$, the lower median has 1-based rank:

$$
k = \left\lfloor \frac{n + 1}{2} \right\rfloor
$$

  3. Scan $s = 0, 1, \dots, 100$ accumulating $C = \sum_{j=0}^{s} \text{freq}[j]$; the first $s$ where $C \ge k$ is the lower median **(S34)**.

> [!example] Supplementary — Slide 34 trace on `10, 90, 10, 70`
> - Counts: `freq[10] = 2`, `freq[70] = 1`, `freq[90] = 1`, total $n = 4$.
> - Rank: $k = \lfloor (4 + 1) / 2 \rfloor = 2$.
> - Cumulative scan: at $s = 10$, cumulative count $C = 2 \ge 2$, so the lower median is **`10`** (matching the sorted list `[10, 10, 70, 90]`, whose 2nd element is `10`).
> - **Loop invariant:** before inspecting score $s$, `cum` equals the exact count of accepted scores strictly less than $s$, and all such scores had cumulative count $< k$. Therefore the first $s$ achieving `cum >= k` is the unique value occupying rank $k$ in sorted order. Memory depends only on the value domain size ($101$ counters), never on the file length.

- **Partial output failure and replacement boundary** **(S35–S36):** If writing directly to `report.txt` fails halfway, a corrupted partial file may remain **(S35)**. A common design option is to write the complete report to a separate **temporary path**, verify writing, flushing, and explicit `close()`, and only then replace the target path **(S35–S36)**. Even then, a failed replacement must preserve the old report, **atomic replacement depends on the filesystem and platform**, and **crash durability requires stronger OS guarantees** (such as `fsync` on file and directory) than C++ `flush()` alone **(S36)**.

## 5. Testing, review, and synthesis

### 5.1 Bug Court: repairing the `!eof()` loop

Slide 37 revisits the defective loop pattern **(S37)**:

```cpp
std::string line;
while(!in.eof()){
    std::getline(in,line);
    process(line);
}
```

- **Repair:** replace `while(!in.eof())` with `while(std::getline(in, line))` and remove the redundant `getline` inside the body **(S37)**.
- **One-line counterexample:** `"A\n"` (or even an empty file `""`!) causes `process(line)` to run on an extra empty string after the failing read **(S37)**.

### 5.2 Test matrix, mini-project, hand-computed oracle, and peer review

- **Test matrix for file code** **(S38):** Cover missing file; empty file; one valid line; blank and malformed lines; duplicate ID; trailing whitespace; large score (overflow); last line without newline; and output destination failure.
- **Mini-project (persistent leaderboard)** **(S39):** Load restricted `ID:score` records, reject malformed lines with line numbers, compute average and highest score, and write an auditable report (Core: fixed-capacity array; Explore: duplicate policy, streaming comparison, and partial output failure).
- **Hand-computed oracle** **(S40):** Always verify your program against a tiny dataset computed on paper first, such as:

```text
CS160:80
CS163:bad
CS202:100
```

Under the stated `ID:score` grammar: line 1 is accepted (`80`), line 2 is rejected (`bad` is not a decimal score), and line 3 is accepted (`100`). Thus `accepted = 2`, `rejected = 1` (line 2), and `average = (80 + 100) / 2 = 90.0` **(S40)**.

- **Peer review for reproducible defects** **(S41):** Report a defect with (1) the exact input file, expected report, and actual report; (2) the **first line** where behavior diverges; and (3) the specific format contract or stream-state rule that was violated **(S41)**.

## 6. Supplementary — Verified C++ implementation and Python stream-state simulation

### 6.1 End-to-end C++17 leaderboard loader

Compiled and verified with `g++ -std=c++17 -Wall -Wextra`, this complete program combines strict character-level `ID:score` parsing, line-number diagnostics, duplicate-ID rejection, no-data division-by-zero protection, and $O(1)$-memory bounded-domain streaming median.

```cpp
#include <cctype>
#include <iomanip>
#include <iostream>
#include <sstream>
#include <string>
#include <unordered_set>

bool parseStrictRecord(const std::string& line, std::string& outId, int& outScore) {
    size_t colonPos = line.find(':');
    if (colonPos == std::string::npos) return false;
    if (line.find(':', colonPos + 1) != std::string::npos) return false;

    std::string id = line.substr(0, colonPos);
    std::string scoreStr = line.substr(colonPos + 1);
    if (id.empty() || scoreStr.empty()) return false;

    for (unsigned char ch : id) {
        if (std::isspace(ch)) return false;
    }
    for (unsigned char ch : scoreStr) {
        if (!std::isdigit(ch)) return false;
    }

    int val = 0;
    for (unsigned char ch : scoreStr) {
        val = val * 10 + (ch - '0');
        if (val > 100) return false;
    }
    outId = id;
    outScore = val;
    return true;
}

int main() {
    std::istringstream in(
        "CS160:80\n"
        "CS163:bad\n"
        "CS202:100\n"
        "CS160:95\n"
        "CS204:87 \n"
    );

    int lineNo = 0;
    int accepted = 0;
    int rejected = 0;
    long long sum = 0;
    int highest = -1;
    int freq[101] = {0};
    std::unordered_set<std::string> seenIds;

    std::string line;
    while (std::getline(in, line)) {
        ++lineNo;
        std::string candId;
        int candScore = 0;
        if (!parseStrictRecord(line, candId, candScore)) {
            ++rejected;
            std::cout << "reject line " << lineNo << ": malformed\n";
            continue;
        }
        if (seenIds.count(candId) != 0) {
            ++rejected;
            std::cout << "reject line " << lineNo << ": duplicate ID\n";
            continue;
        }
        seenIds.insert(candId);
        ++accepted;
        sum += candScore;
        if (candScore > highest) highest = candScore;
        ++freq[candScore];
    }

    std::cout << "accepted=" << accepted << " rejected=" << rejected << "\n";
    if (accepted > 0) {
        int rank = (accepted + 1) / 2;
        int cum = 0;
        int median = 0;
        for (int s = 0; s <= 100; ++s) {
            cum += freq[s];
            if (cum >= rank) {
                median = s;
                break;
            }
        }
        double avg = static_cast<double>(sum) / accepted;
        std::cout << std::fixed << std::setprecision(1)
                  << "average=" << avg << " highest=" << highest
                  << " lower_median=" << median << "\n";
    } else {
        std::cout << "no accepted records\n";
    }
    return 0;
}
```

Output:

```text
reject line 2: malformed
reject line 4: duplicate ID
reject line 5: malformed
accepted=2 rejected=3
average=90.0 highest=100 lower_median=80
```

### 6.2 Runnable Python simulation of stream states, strict validation, and streaming median

The script below uses only the Python standard library to simulate C++ `std::getline` state flags (`eofbit`, `failbit`), the `!eof()` loop bug, strict `ID:score` validation on the Slide 40 oracle, and the Slide 34 bounded-domain streaming median.

```python
class SimStream:
    """Simulates C++ std::getline stream state flags (eofbit, failbit)."""
    def __init__(self, text: str):
        self.text = text
        self.pos = 0
        self.eofbit = False
        self.failbit = False

    def eof(self) -> bool:
        return self.eofbit

    def fail(self) -> bool:
        return self.failbit

    def getline(self) -> tuple[bool, str]:
        if self.pos >= len(self.text):
            self.eofbit = True
            self.failbit = True
            return False, ""
        nl = self.text.find("\n", self.pos)
        if nl == -1:
            line = self.text[self.pos:]
            self.pos = len(self.text)
            self.eofbit = True
            return True, line
        line = self.text[self.pos:nl]
        self.pos = nl + 1
        return True, line

def parse_strict_record(line: str):
    if line.count(":") != 1:
        return None
    rec_id, score_str = line.split(":", 1)
    if not rec_id or any(ch.isspace() for ch in rec_id):
        return None
    if not score_str or not all("0" <= ch <= "9" for ch in score_str):
        return None
    val = int(score_str)
    if val < 0 or val > 100:
        return None
    return rec_id, val

def load_leaderboard(lines: list[str], dup_policy: str = "reject"):
    seen = {}
    freq = [0] * 101
    accepted = 0
    rejected = 0
    rejected_lines = []
    for line_no, raw in enumerate(lines, start=1):
        parsed = parse_strict_record(raw)
        if parsed is None:
            rejected += 1
            rejected_lines.append((line_no, "malformed"))
            continue
        rec_id, score = parsed
        if rec_id in seen:
            if dup_policy == "reject":
                rejected += 1
                rejected_lines.append((line_no, "duplicate"))
                continue
            elif dup_policy == "overwrite":
                old = seen[rec_id]
                freq[old] -= 1
                seen[rec_id] = score
                freq[score] += 1
                continue
        seen[rec_id] = score
        freq[score] += 1
        accepted += 1

    total = sum(v * c for v, c in enumerate(freq))
    avg = (total / accepted) if accepted > 0 else None
    median = None
    if accepted > 0:
        rank = (accepted + 1) // 2
        cum = 0
        for v, c in enumerate(freq):
            cum += c
            if cum >= rank:
                median = v
                break
    return accepted, rejected, avg, median, rejected_lines

s = SimStream("A\nB")
out = []
while True:
    ok, line = s.getline()
    if not ok:
        break
    out.append(f"{line}:{int(s.eof())}")
print("S3:", " ".join(out), f"fail={int(s.fail())}")

b = SimStream("A\n")
buggy_records = []
while not b.eof():
    ok, line = b.getline()
    buggy_records.append(f"'{line}'(eof={int(b.eof())},fail={int(b.fail())})")
print("Buggy !eof on A\\n:", " -> ".join(buggy_records))

acc, rej, avg, med, rlines = load_leaderboard(["CS160:80", "CS163:bad", "CS202:100"])
print(f"Oracle: accepted={acc} rejected={rej} avg={avg:.1f} median={med} bad={rlines}")

_, _, avg34, med34, _ = load_leaderboard(["A:10", "B:90", "C:10", "D:70"])
print(f"S34 (10,90,10,70): avg={avg34:.1f} lower_median={med34}")
# S3: A:0 B:1 fail=1
# Buggy !eof on A\n: 'A'(eof=0,fail=0) -> ''(eof=1,fail=1)
# Oracle: accepted=2 rejected=1 avg=90.0 median=80 bad=[(2, 'malformed')]
# S34 (10,90,10,70): avg=45.0 lower_median=10
```

## Common misconceptions and important distinctions

- **"`eof() == true` means the line just read failed."** False: when the last line has no trailing `'\n'`, `std::getline` extracts that line successfully (`fail() == false`, `bool(in) == true`) **and** sets `eofbit = 1`. Only a subsequent read that extracts zero characters sets `failbit = 1` **(S3)**.
- **"`while(!in.eof())` stops cleanly at the last line."** False: `eof()` lags behind until a read actually hits the end. After reading `"A\n"`, `eof()` is still `false`, so the loop enters again and processes an extra empty/stale record **(S9, S37)**.
- **"`in >> score` returning `true` validates the whole token."** False: `in >> score` on `"87junk"` succeeds (`true`, `score = 87`) and leaves `"junk"` unread; likewise, `ss >> extra` skips trailing spaces, so `"87 "` passes `!(ss >> score) || (ss >> extra)` **(S19–S21)**.
- **"An empty line and EOF are the same."** False: an empty line `"\n"` is a valid empty string extracted by `getline`; EOF terminates the loop **(S8)**.
- **"`std::ofstream` with `ios::app` deduplicates reruns."** False: `ios::app` only appends to the end of the file; rerunning on the same input writes duplicate log lines **(S28)**.
- **"`flush()` or `std::endl` guarantees crash durability and atomic replacement."** False: `flush()` only pushes user-space buffers to the OS; atomic file replacement and crash durability depend on platform and filesystem semantics **(S30, S35–S36)**.
- **"`std::string::size()` equals the number of displayed Vietnamese characters."** False: `std::string::size()` counts bytes, and UTF-8 Vietnamese characters often occupy 2–3 bytes **(S31)**.

## Summary

- **Files as contracts:** Text files persist byte sequences across process lifetimes; reliable I/O depends on an explicit format contract covering delimiters, types, duplicate rules, encoding (UTF-8), and line endings (LF vs. CRLF) **(S5, S31–S32)**.
- **Stream-state discipline:** Always check `!in` / `!out` on open, use `while(std::getline(in, line))` rather than `!in.eof()`, distinguish normal EOF from `failbit`/`badbit` errors, and check `!out` after writing and explicit `out.close()` **(S6–S11, S27, S29)**.
- **Stage, validate, then commit:** Parse into local candidate fields, validate boundaries, exact digit characters, trailing content, and range `[0, 100]` before committing to aggregates; track physical `lineNo` for every line **(S15–S21)**.
- **Policy and scale:** Handle `accepted == 0` without dividing by zero, decide explicitly between tolerant vs. atomic import and duplicate policies, use streaming ($O(1)$ domain counters for bounded-domain median) for large files, and stage temporary output before replacement **(S22–S26, S33–S36)**.

## Review questions

1. **(Exit ticket 1)** Why should a line-reading loop be written as `while(std::getline(in, line))` instead of `while(!in.eof())`? Give a concrete input that exposes the bug **(S9, S37, S42)**.
2. **(Exit ticket 2)** How do normal EOF and malformed data differ in C++ stream state, and why does `while(in >> score)` alone hide the difference **(S11, S42)**?
3. **(Exit ticket 3)** What does opening an `std::ofstream` with `std::ios::app` change compared to the default mode, and what problem does it *not* solve **(S7, S28, S42)**?
4. **(Exit ticket 4)** Design a strict test suite for `ID:score` parsing (including the Slide 40 hand-computed oracle and edge cases for whitespace, prefix junk, sign, overflow, and duplicates) **(S15, S19–S22, S38, S40, S42)**.
5. Why can `out.close()` fail even when every `out << ...` statement before it appeared to succeed **(S29)**?
6. How can you compute the exact lower median of 10 million integer scores in `[0, 100]` without storing all records in memory **(S34)**?

> [!question]- Short answers
> 1. `std::getline(in, line)` evaluates to `true` only when a line was actually extracted, preventing an extra iteration at EOF. With input `"A\n"`, after reading `"A"`, `eof()` is still `false`, so `while(!in.eof())` enters a second iteration where `getline` fails and `process(line)` runs on an empty line.
> 2. At normal EOF, `eofbit` is set (and `failbit` is set once an extraction tries to read past EOF); on malformed data, `failbit` is set while `eofbit` is `false`. Because `while(in >> score)` only tests `!fail()`, it exits in both cases without telling you whether all records were read or parsing failed mid-file.
> 3. Default `ofstream` truncates an existing file (`ios::trunc`), replacing its contents; `ios::app` preserves existing contents and appends writes to the end. It does *not* prevent duplicate entries if the program is run multiple times on the same input.
> 4. Include valid records (`CS160:80`, `CS202:100`), malformed score (`CS163:bad`), trailing junk (`CS160:87x`), trailing/leading space (`CS160:87 `), explicit sign (`CS160:+87`), missing colon (`CS16080`), two colons (`A:B:80`), empty ID (`:80`), overflow (`CS160:999999999999999999`), out-of-range (`CS160:101`), and a duplicate ID after a valid record. On the Slide 40 oracle (`CS160:80`, `CS163:bad`, `CS202:100`), `accepted = 2`, `rejected = 1` (line 2), `average = 90.0`.
> 5. Stream output is buffered in memory; earlier `<<` operations may only fill the buffer. `out.close()` flushes the remaining buffered bytes to the OS/disk and closes the handle, so disk-full or I/O errors during that final flush appear only at `close()` time.
> 6. Maintain a 101-element frequency array `freq[0..100]` and accepted count $n$. After reading all lines in one pass ($O(1)$ space), compute $k = \lfloor (n + 1)/2 \rfloor$ and scan $s = 0 \dots 100$ accumulating `freq[s]` until the cumulative count reaches or exceeds $k$.

## References

- Lecture slides: `CS160_Topic8_Updated.pdf` (slides 1–42, private course material, not published).
- Course syllabus: `APCS_CS160_Course syllabus_2025.pdf` (§5 teaching plan, Topic 2).
- Stephen Prata, *C++ Primer Plus*, 6th ed., Chapter 6 (§6.8 Simple File Input/Output) and Chapter 17 (Input, Output, and Files).
- Walter Savitch, *Absolute C++*, 6th ed., Chapter 12 (Streams and File I/O).

---

**Previous:** [[Courses/CS160/Topic-7-Linked-Lists-and-Invariants|Topic 7]] · **Course:** [[Courses/CS160/index|CS160]]
