---
title: "Topic 10 — Binary Files and Portable Formats"
note_id: cs160-topic-10
lang: en
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "T10"
order: 110
sources:
  - "CS160_Topic10_Updated.pdf (slides 1–43)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Stephen Prata, C++ Primer Plus (chapter on Input, Output, and Files); Walter Savitch, Absolute C++ (chapter on File I/O)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs160, binary-files, serialization, endianness, varint, external-sort, lecture]
publish: true
---

> [!info] How to read this note
> **Source.** Lecture slides `CS160_Topic10_Updated.pdf` (slides 1–43). A reference such as **(S12)** points to slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture content with slide references. Blocks titled **Supplementary** add explanations, worked answers to in-class questions, memory/byte diagrams, and verified C++17 and Python code that are not on the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Prerequisite.** [[Courses/CS160/Topic-9-Stacks-and-Queues|Topic 9]]: FIFO queues and undo stacks that will later combine with binary `SCOR` records in the integration project (S43).

## Overview

In the CS160 syllabus (§5), Topic 10 covers **Binary File; Review** (mapped by title to `CS160_Topic10_Updated.pdf`, an updated modern C++ deck on binary files and portable formats). Rather than treating binary I/O as dumping raw structs onto disk, this lecture develops a disciplined, portable contract: **bytes only have meaning through an explicit schema**, fixed-width little-endian codecs and canonical variable-length integers encode numbers deterministically, validation boundaries protect against truncation, overflow, and corruption, and bounded-memory external merging sorts files larger than RAM (S1–S4, S40–S43).

**Learning objectives.** After this lecture you should be able to (S2):

- use checked binary-mode reads and writes (`std::ios::binary`, `read`, `write`, `gcount`);
- encode values with a portable, versioned schema (`SCOR` v1) instead of dumping `sizeof(T)` memory bytes;
- distinguish fixed-width fields from canonical variable-length integers (varints);
- compare strict all-or-nothing decoding with a crash-recovery log policy (`[length][payload][CRC32]`);
- explain how external $k$-way merging sorts data that exceeds a fixed memory budget.

## 1. Motivation, bytes, and binary streams

### 1.1 Why `sizeof(std::string)` is not the stored text

(S1–S4)

Binary files allow programs to write, read, and locate structured records compactly, and well-designed formats survive across different machines and reject malformed input (S1). A classic pitfall appears immediately when trying to save a C++ `std::string` (S3):

- Two strings can have very different lengths, yet their C++ object type and `sizeof` remain identical (S3):

```cpp
std::string a = "A", b(1000, 'B');
std::cout << (sizeof(a) == sizeof(b)) << " "
          << a.size() << " " << b.size();
```

Writing `sizeof(s)` bytes does **not** save the text: it writes the internal `std::string` object machinery (such as a pointer, length, capacity, or small-string buffer), not the character sequence owned on the heap (S3).

> [!example] Supplementary — predicting the `sizeof(std::string)` output (S3)
> On a typical 64-bit standard library (where `sizeof(std::string)` is 24 or 32 bytes regardless of string length), the snippet prints:
>
> ```text
> 1 1 1000
> ```
>
> Here `1` means `sizeof(a) == sizeof(b)` is `true` (both objects occupy 32 bytes in our verified `g++ -std=c++17` test on x86-64 Linux), while `a.size()` is `1` and `b.size()` is `1000`. To persist `b` in a file, you must write its **logical length** (`1000`) plus its **1,000 character bytes** — never `sizeof(b)` raw object bytes. (As an everyday example for S2's prompt, PNG images, MP3 audio, PDF documents, and compiled executables all require binary byte layouts rather than plain text.)

### 1.2 Bytes, `CHAR_BIT`, and transport vs. schema

(S5–S6)

A raw byte carries meaning only through an agreed **format**, which assigns semantics to byte positions and bit patterns: the exact same byte value can represent a character, a number, or part of a header (S5). Throughout this topic, examples assume one byte equals 8 bits, which should be enforced explicitly at compile time (S5):

```cpp
#include <climits>
static_assert(CHAR_BIT == 8);
```

Opening a stream with `std::ios::binary` controls **transport**, not the **schema** (S6):

- `std::ios::binary` requests binary file handling and avoids text-mode translations where the platform performs them (such as newline conversion) (S6).
- It does **not** encode integers, string lengths, byte order, or format versions for you — the byte contract for every read and write remains the programmer's responsibility (S6).

> [!note] Supplementary — byte `65` and `sizeof(int)` (S5–S6)
> - **How byte `65` (`0x41`) changes meaning (S5):** under an ASCII text contract, `0x41` means the letter `'A'`; inside a 1-byte unsigned score field, `0x41` means the integer `65`; as the first byte of a 4-byte little-endian integer `41 00 00 00`, it is the least significant octet of `65`.
> - **Does `std::ios::binary` make `sizeof(int)` portable? (S6):** No. `std::ios::binary` only stops text-mode character translations (e.g., `\n` $\leftrightarrow$ `\r\n` on Windows). Different compilers and architectures can still disagree on `sizeof(int)` (2 vs. 4 bytes), endianness, and struct padding.

### 1.3 Opening, writing, and reading exact byte counts

(S7–S10)

When opening a binary output file, specify the filename and an explicit overwrite policy, and always check that the stream opened before writing — noting that a write can still fail after a successful open (S7):

```cpp
std::ofstream out("bytes.bin", std::ios::binary | std::ios::trunc);
if (!out) { /* report open failure */ }
```

`ostream::write` takes a `const char*` pointer and an exact byte count (S8). Unlike NUL-terminated C-strings, a zero byte (`0x00`) inside that byte count is ordinary binary data (S8):

```cpp
const unsigned char b[4]{0, 127, 128, 255};
out.write(reinterpret_cast<const char*>(b), 4);
if (!out) { /* report write failure */ }
```

Symmetrically, `istream::read` requests a specific byte count, and `in.gcount()` reports how many bytes were actually extracted; code may inspect only the prefix of length `gcount()` (S9):

```cpp
unsigned char b[4]{};
in.read(reinterpret_cast<char*>(b), 4);
std::cout << in.gcount();
```

An **exact read** acts as a format boundary (S10):

- A 4-byte field succeeds **only** when all 4 bytes arrive; a 3-byte file is a **truncated field** (S10).
- A complete read that stops right at the physical end of the file need not set `eofbit` yet (S10).
- Therefore, classify the operation immediately after attempting it rather than looping on `while (!in.eof())` (S10):

```cpp
if (!in.read(reinterpret_cast<char*>(b), 4))
    return false;
// Only now decode all four bytes.
```

> [!tip] Supplementary — `trunc`, `gcount()`, and why `while (!in.eof())` fails (S7–S10)
> - **`std::ios::trunc` (S7):** discards any existing contents of `bytes.bin` when opened, reducing the file to length `0` before writing.
> - **Byte count in `bytes.bin` (S8):** writing `b[4] = {0, 127, 128, 255}` produces **exactly 4 bytes** (`00 7F 80 FF`); the leading `0` does **not** stop `write`.
> - **Predicting `gcount()` (S9):** for a 0-byte file, `gcount()` is `0` (and `failbit`/`eofbit` are set); for a 3-byte file, `gcount()` is `3` (and `failbit`/`eofbit` are set because fewer than 4 bytes arrived); for a 4-byte file, `gcount()` is `4` and `bool(in)` is `true`.
> - **Why `while (!in.eof())` is wrong (S10):** `eofbit` is set only *after* a read attempts to read past the end. After reading the last valid 4-byte packet, `in.eof()` can still be `false`, causing the loop to enter one extra iteration, fail the next `read`, and decode stale buffer bytes if the read result is not checked directly.

### 1.4 Lab 1: a four-byte packet and failure classification

(S11–S12)

Lab 1 exercises exact binary I/O on a minimal 4-byte packet (S11–S12):

- **Core task:** write the bytes `0, 127, 128, 255` to a binary file, reopen it, read exactly 4 bytes, and print their decimal values, checking open, write, read, and close outcomes (S11).
- **Explore task:** reject both a 3-byte truncated file and a 5-byte file with a trailing extra byte (S11).
- **Expected artifacts (S12):**
  - File contents in hexadecimal: `00 7F 80 FF`.
  - Printed decimal output: `0 127 128 255`.
- **Failure classification (S12):**
  - Empty (0-byte) and 3-byte files are **truncated packets** (format error).
  - A 5th trailing byte violates the exact-4-byte packet contract (format error).
  - Failure to open the file (missing path, permissions) is an **I/O (environment) error**, not an empty packet.

> [!tip] Supplementary — detecting a trailing byte without altering packet size (S11–S12)
> After reading the 4 bytes with `if (!in.read(reinterpret_cast<char*>(b), 4)) return false;`, attempt one more 1-byte read (`char extra; if (in.get(extra)) return false;`). If `in.get(extra)` succeeds, a 5th byte exists (trailing-byte format error). Only if `in.get(extra)` fails **and** `in.eof()` is `true` (as opposed to a disk I/O `badbit`) did the file contain an exact 4-byte packet.

## 2. Memory layout, ownership, and the SCOR version 1 schema

### 2.1 Struct padding and the limits of byte copying

(S13–S14)

Writing a C++ `struct` directly with `write(reinterpret_cast<const char*>(&item), sizeof(item))` fails portability for two independent reasons (S13–S14):

1. **Alignment padding (S13):** member sizes do not always sum to `sizeof(Struct)` because the compiler inserts unused alignment bytes between or after members. Those padding bytes are not part of the logical file schema (and can even hold uninitialized stack/heap garbage) (S13):

```cpp
struct Item {
    char tag;
    std::uint32_t id;
};
std::cout << sizeof(Item);
```

2. **Narrow guarantee of `std::is_trivially_copyable` (S14):** trivially copyable objects support byte-copy operations such as `std::memcpy` within a running program, **not** an interoperable file format (S14):
   - Pointers store process-specific virtual addresses that are invalid in another run or on another machine (S14).
   - Arbitrary bytes loaded from an untrusted file may not even form a valid value representation for a C++ type (S14).

> [!note] Supplementary — why `sizeof(Item)` is neither guaranteed `5` nor guaranteed `8` (S13–S14)
> - **Slide 13 (`Item`):** `char` is 1 byte and `uint32_t` is 4 bytes (sum = 5). On common 32/64-bit ABIs where `uint32_t` has 4-byte alignment, the compiler inserts 3 padding bytes after `tag`, making `sizeof(Item) == 8`. However, the C++ standard does not promise `5` or `8` across all platforms or `#pragma pack` settings, so binary file layouts must never depend on compiler struct padding.
> - **Slide 14 (pointer inside a trivially copyable struct):** A struct `struct NodeView { int key; int* next; };` *is* trivially copyable in C++, yet writing it to disk writes the raw pointer address `next`, which becomes a dangling/meaningless address once the process exits.

### 2.2 Logical serialization of owned objects

(S15)

Objects that own heap memory or linked nodes must be converted to a **logical serialization** (S15):

- A **string** serializes as its **length** followed by its **character bytes** (S15).
- A **vector** serializes as its **element count** followed by its **encoded elements** (S15).
- A **linked list** serializes as its **values** together with a **structural reconstruction rule**, never raw `Node*` memory addresses (S15).

Dumping ownership machinery (`size`, `capacity`, data pointers) cannot reconstruct those values upon reading (S15).

> [!example] Supplementary — saving a linked list without `Node*` addresses (S15)
> Walk the list from `head` to `nullptr`, first writing the integer `count` of nodes, then writing each node's value (or record) in traversal order. On load, read `count`, allocate `count` fresh nodes, populate each node's value, and re-link `next` pointers sequentially (or push into the list tail). For a doubly linked or arbitrary graph structure, serialize integer node indices instead of memory addresses.

### 2.3 The SCOR version 1 binary format

(S16)

To replace ad-hoc memory dumps with a portable contract, the lecture defines the **SCOR version 1** binary format (S16):

- **Header (9 bytes total):**
  - magic `SCOR` — 4 bytes (`53 43 4F 52` in ASCII/hex);
  - version `1` — 1 byte (`01`);
  - record `count` — 4 bytes (`uint32_t`, little-endian).
- **Each record (6 bytes total):**
  - numeric `ID` — 4 bytes (`uint32_t`, little-endian);
  - `score` — 2 bytes (`uint16_t`, little-endian).
- **Encoding & invariants:**
  - All integer fields use **little-endian** encoding.
  - `ID` must be **nonzero** (`ID != 0`), `score` must be in **`0–100`**, and `count` is **at most `1,000,000`**.
  - **Exact framing:** the file must contain **exactly** the declared `count` records with **no trailing bytes** (S16).

```mermaid
flowchart LR
    H["Header (9B): 'SCOR' (4B) | version=1 (1B) | count (4B LE)"] --> R0["Record 0 (6B): id (4B LE) | score (2B LE)"]
    R0 --> R1["Record 1 (6B): id (4B LE) | score (2B LE)"]
    R1 --> RN["... Record count-1 (6B)"]
```

> [!example] Supplementary — size of a two-record SCOR v1 file (S16)
> For `count = 2`:
>
> $$
> \text{total size} = 9 + 2 \times 6 = 21\text{ bytes}
> $$
>
> This 21-byte layout becomes the golden test file verified byte-for-byte on Slide 38.

## 3. Endianness, explicit integer codecs, and canonical varints

### 3.1 Byte order: little-endian vs. big-endian

(S17)

A multi-byte integer such as `0x01020304` consists of four octets (`0x01`, `0x02`, `0x03`, `0x04`) (S17):

- **Little-endian** writes the **least significant byte (LSB) first**: `04 03 02 01` (S17).
- **Big-endian** writes the **most significant byte (MSB) first**: `01 02 03 04` (S17).

A portable reader always decodes according to the **file schema**, regardless of the host CPU's native byte order (S17).

> [!example] Supplementary — decoding `64 00` as a two-byte little-endian score (S17)
> In little-endian order, byte `0` (`0x64`) is multiplied by $256^0 = 1$ and byte `1` (`0x00`) is multiplied by $256^1 = 256$:
>
> $$
> \text{score} = \text{0x64} \times 1 + \text{0x00} \times 256 = (6 \times 16 + 4) = 100
> $$

### 3.2 Explicit `writeU32LE` and `readU32LE` codecs

(S18–S20)

Explicit byte-by-byte codecs guarantee little-endian layout on every CPU (S18–S19):

**Encoding a 32-bit unsigned integer (`writeU32LE`)** extracts the four octets from LSB ($i=0$) to MSB ($i=3$), writes them, and returns `bool(out)` (S18):

```cpp
bool writeU32LE(std::ostream& out, std::uint32_t x) {
    unsigned char b[4];
    for (int i = 0; i < 4; ++i)
        b[i] = static_cast<unsigned char>(x >> (8 * i));
    out.write(reinterpret_cast<const char*>(b), 4);
    return bool(out);
}
```

**Decoding without signed-shift surprises (`readU32LE`)** reads 4 raw bytes into an `unsigned char` buffer and explicitly casts each byte to `std::uint32_t` *before* shifting left (S19):

```cpp
bool readU32LE(std::istream& in, std::uint32_t& value) {
    unsigned char b[4];
    if (!in.read(reinterpret_cast<char*>(b), 4))
        return false;
    std::uint32_t x = 0;
    for (int i = 0; i < 4; ++i)
        x |= std::uint32_t(b[i]) << (8 * i);
    value = x;
    return true;
}
```

Mathematically, this codec is a unique **base-256 decomposition** (S20):

$$
b_i = \left\lfloor \frac{x}{256^i} \right\rfloor \bmod 256, \qquad x = \sum_{i=0}^{3} b_i \cdot 256^i \quad (i = 0, 1, 2, 3)
$$

Every `uint32_t` value has exactly one 4-byte encoding under this decomposition (S20). Notice the testing distinction on Slide 20: a **round-trip test** (`decode(encode(x)) == x`) checks only internal agreement between encoder and decoder, whereas **known golden bytes** test whether the chosen byte order matches the specification (S20).

> [!note] Supplementary — hand trace of `0x01020304`, signed-shift UB, and buggy round-trips (S18–S20)
> - **Hand trace of `x = 0x01020304` (S18):**
>   - `i = 0`: `(0x01020304 >> 0) & 0xFF = 0x04`
>   - `i = 1`: `(0x01020304 >> 8) & 0xFF = 0x03`
>   - `i = 2`: `(0x01020304 >> 16) & 0xFF = 0x02`
>   - `i = 3`: `(0x01020304 >> 24) & 0xFF = 0x01`
>   Output bytes: `04 03 02 01`.
> - **Why `b[i] << (8 * i)` without casting is dangerous (S19):** In C++, integer promotion widens `unsigned char` to `int` (typically signed 32-bit) before `<<`. When `i == 3` and `b[3] >= 0x80` (bit 7 is 1), shifting into or past the sign bit of a signed 32-bit `int` is **undefined behavior** in C++17. Casting `std::uint32_t(b[i])` first keeps the shift unsigned and well-defined.
> - **Can two buggy big-endian functions pass a round-trip test? (S20):** Yes! If both `writeU32LE` and `readU32LE` accidentally swap the loop order to big-endian (`01 02 03 04`), `read(write(x))` still equals `x` for every `uint32_t`, even though both violate the little-endian schema. Only comparing against known byte vectors catches the bug.

### 3.3 Lab 2 and canonical variable-length integers (varints)

(S21–S22)

**Lab 2** splits into two tracks (S21):

- **Core:** implement and test `uint32_t` little-endian helpers against golden byte sequences, ensuring the output parameter `value` stays **unchanged** on a short read (S21).
- **Explore:** encode `0, 127, 128, 300` with **canonical varints** and reject overlong, truncated, and overflowing varints — while keeping SCOR version 1 fixed-width and unchanged (S21).

A **varint** (unsigned LEB128) encodes an integer using **7 payload bits per byte** in little-endian group order; the high bit (`0x80`, bit 7) is a continuation flag meaning another byte follows (S22):

- For example, $300 = 44 + 2 \times 128$:
  - Low 7 bits: $44 = \text{0x2C}$, plus continuation bit `0x80` $\rightarrow$ `0xAC`.
  - Next 7 bits: $2 = \text{0x02}$, continuation bit `0` $\rightarrow$ `0x02`.
  - Encoded bytes: `AC 02` (S22).

| Byte sequence | Decoded / Status | Contract decision (canonical `uint32_t`) |
| --- | --- | --- |
| `00` | `0` | Valid (1 byte) (S22) |
| `7F` | `127` | Valid (1 byte) (S22) |
| `80 01` | `128` | Valid (2 bytes) (S22) |
| `AC 02` | `300` | Valid (2 bytes) (S22) |
| `80 00` | Overlong zero | **Reject** under canonical contract (S22) |
| `80 80 80 80 10` | $2^{32}$ (`uint32_t` overflow) | **Reject** (`uint32` overflow) (S22) |

> [!note] Supplementary — why canonical varints reject `80 00` and bound length to 5 bytes (S22)
> - **Encoding `128`:** $128 = 0 + 1 \times 128$. Low 7 bits are `0x00` with continuation bit `0x80` $\rightarrow$ `0x80`; high 7 bits are `0x01` with continuation bit `0` $\rightarrow$ `0x01`, giving `80 01`.
> - **Why `80 00` is non-canonical:** Both `00` and `80 00` evaluate to $0 + 0 \times 128 = 0$. Allowing trailing zero-payload bytes (`0x00` when `byte_index > 0`) creates infinitely many encodings (`80 00`, `80 80 00`, ...) for the same integer, breaking uniqueness, byte-for-byte equality checks, and length bounds. A canonical encoder never emits an unnecessary continuation byte, and a canonical decoder rejects any multi-byte varint whose final byte is `0x00`.
> - **Length and overflow bounds for `uint32_t`:** Since each byte carries 7 bits, 4 bytes hold up to $28$ bits ($2^{28}-1$) and 5 bytes hold up to $35$ bits. For `uint32_t` (32 bits), a valid varint has **at most 5 bytes**, and the 5th byte (covering bits 28–31) must have bit 7 clear (`< 0x80`) and payload $\le \text{0x0F}$ (`15`, i.e. 4 bits). Thus `80 80 80 80 10` represents $16 \times 2^{28} = 2^{32}$, which overflows `uint32_t` and must be rejected.

## 4. Header boundaries, framing checks, and candidate validation

### 4.1 Writing and validating the SCOR header

(S23–S24)

When writing the SCOR v1 header, fields must appear in exact specification order — `"SCOR"`, version `1`, and `count` (which counts **records**, not bytes) — checking stream state after each stage (S23):

```cpp
out.write("SCOR", 4);
out.put(char(1));
if (!out || !writeU32LE(out, 2))
    return false;
```

Symmetrically, the header serves as an **input validation boundary** when reading (S24):

1. Read and compare all 4 magic bytes (`"SCOR"`).
2. Reject any unsupported version **before** interpreting record bytes.
3. Read `count` with `readU32LE`.
4. Apply the maximum count limit (`count <= 1,000,000`) **before** allocating memory or iterating.
5. Only after all four checks pass, accept the header as version 1 (S24).

> [!example] Supplementary — 9 header bytes and version `2` behavior (S23–S24)
> - **Header bytes for `count = 2` (S23):** `'S'` (`53`), `'C'` (`43`), `'O'` (`4F`), `'R'` (`52`), version `1` (`01`), `count = 2` in 4-byte LE (`02 00 00 00`) $\rightarrow$ `53 43 4F 52 01 02 00 00 00`.
> - **Valid magic `SCOR` with version byte `2` (S24):** The reader must immediately reject the file as an unsupported version **without** reading `count` or records, because version 2 may have a different header length, record width, or field encoding.

### 4.2 Overflow-safe length checks

(S25)

In SCOR v1, the header size is `9` bytes and each record is `6` bytes (S25). Naively computing `9 + 6 * count` in narrow unsigned arithmetic can wrap around and defeat validation checks (S25). Instead, validate file size safely in order:

1. Before subtracting, require $\text{fileSize} \ge 9$ (avoiding unsigned underflow).
2. Require $\text{count} \le (\text{fileSize} - 9) / 6$ (division avoids multiplication overflow).
3. For exact framing, also require that the declared total equals `fileSize` (i.e., $(\text{fileSize} - 9) \bmod 6 = 0$ and $\text{count} = (\text{fileSize} - 9)/6$).
4. Enforce the classroom cap ($\text{count} \le 1{,}000{,}000$), which bounds every expected offset well inside 32-bit range (S25).

> [!note] Supplementary — why `9 + 6 * UINT32_MAX` becomes `3` in `uint32_t` (S25)
> In 32-bit unsigned arithmetic ($\bmod\; 2^{32}$), $\text{UINT32\_MAX} = 2^{32} - 1 \equiv -1 \pmod{2^{32}}$. Therefore:
>
> $$
> 9 + 6 \times (2^{32} - 1) \equiv 9 - 6 = 3 \pmod{2^{32}}
> $$
>
> A naive check `if (fileSize < 9 + 6 * count)` with `count = UINT32_MAX` would test `fileSize < 3` and falsely pass on any 21-byte file — right before trying to allocate or loop four billion times! Checking `count <= 1,000,000` and using `(fileSize - 9) / 6` completely prevents this wraparound bug.

### 4.3 Writing, validating, and committing records

(S26–S28)

Each logical record is written field by field — never via struct padding or `sizeof(Record)` — and validated **before** emitting any bytes (S26):

```cpp
if (id == 0 || score > 100) return false;
if (!writeU32LE(out, id)) return false;
if (!writeU16LE(out, score)) return false;
```

When reading, decode into temporary candidate variables, validate `id`, `score`, and the duplicate-ID policy, and **commit** to the target dataset only after all declared records and exact end-of-file checks succeed (S27):

```cpp
std::uint32_t id; std::uint16_t score;
if (!readU32LE(in, id)) return false;
if (!readU16LE(in, score)) return false;
if (id == 0 || score > 100) return false;
// duplicate check, then commit the candidate
```

Slide 28 distinguishes two distinct framing failures (S28):

- **Truncation:** header declares 2 records, but fewer bytes exist (e.g. only 1 complete record) — this is a **truncated file**, never a valid 1-record dataset (S28).
- **Trailing bytes:** 2 complete records followed by extra byte(s) — violates exact framing (S28).
- **I/O error:** a read failure when physical EOF was not expected indicates an underlying stream/device failure (S28).

> [!example] Supplementary — record bytes, transactional state, and file-size classification (S26–S28)
> - **6 bytes for ID `7`, score `100` (S26):** `7` in U32LE is `07 00 00 00`; `100` (`0x0064`) in U16LE is `64 00` $\rightarrow$ `07 00 00 00 64 00`.
> - **Old dataset after a truncated final record (S27):** By decoding into a temporary container and swapping only upon full success, the old dataset remains **completely unchanged** (rollback / strong exception-like guarantee).
> - **Classifying file sizes when header declares `count = 2` (expected size = $9 + 2 \times 6 = 21$ bytes) (S28):**
>   - `8` bytes: truncated header.
>   - `9` bytes: truncated data (0 records present, 2 declared).
>   - `15` bytes: truncated data (1 record present, 2 declared).
>   - `20` bytes: truncated final record (missing last byte of record 1's score).
>   - `21` bytes: exact framing (valid size, subject to field/duplicate validation).
>   - `22` bytes: trailing-data error (1 extra byte after 2 complete records).

## 5. Integrity, crash recovery, seeking, and variable-length text

### 5.1 Checksums vs. authentication

(S29)

A checksum (such as CRC32) helps detect **accidental byte corruption**, provided both its field placement and the exact byte range it covers are specified (S29). However, an unkeyed checksum **does not authenticate** data: an attacker who modifies a score can simply recompute the matching checksum (S29). True authenticity requires a trusted secret key (such as an HMAC) or a digital signature. SCOR version 1 deliberately omits a checksum field (S29).

> [!note] Supplementary — why CRC32 fails against intentional tampering (S29)
> If a student opens a SCOR file in a hex editor, changes score `50` (`32 00`) to `100` (`64 00`), and updates the trailing CRC32 using a standard public CRC32 tool, any CRC check will pass. CRC detects random bit flips or disk/network glitches, not malicious edits.

### 5.2 Crash recovery with an explicit log contract

(S30)

Strict SCOR readers reject the entire file on any truncation. By contrast, an append-only **log** extension format uses framed entries `[length][payload][CRC32]` and defines an explicit crash-recovery contract (S30):

- A power loss or crash during append may leave **one incomplete final frame** at the tail (`Complete F1 | Complete F2 | Partial F3`) $\rightarrow$ recovery accepts the verified complete prefix **`F1, F2`** (S30).
- **Interior corruption** (`Bad CRC inside F2`) must **stop recovery and report corruption** rather than skipping over `F2` to salvage later frames (S30).

```mermaid
flowchart LR
    F1["F1: [len][payload][CRC32 OK]"] --> F2["F2: [len][payload][CRC32 OK]"]
    F2 --> F3["F3: [len][partial payload...] (crash tail)"]
    F3 --> R["Recover prefix: F1, F2"]
```

> [!note] Supplementary — why magic-byte scanning for recovery is unsafe (S30)
> Scanning forward after a bad CRC for the next occurrence of a magic byte sequence ("resynchronizing") can latch onto arbitrary bytes inside compressed/binary payloads that happen to match the magic bytes, or onto stale unzeroed disk blocks from a previous file, fabricating corrupted records with potentially valid-looking lengths. Sequential frame-by-frame validation from byte 0 guarantees every accepted prefix byte was cleanly written.

### 5.3 Random access in fixed-size vs. variable-length files

(S31–S32)

Fixed record widths allow $O(1)$ **random access** (S31). With zero-based record index $0 \le i < \text{count}$, the byte offset in SCOR v1 is:

$$
\text{offset}(i) = \text{headerSize} + \text{recordSize} \times i = 9 + 6i
$$

Always validate the index $i$ and compute the offset in `std::streamoff` before calling `seekg`, check that the seek itself succeeded, and still perform a checked record read afterward (S31):

```cpp
auto offset = std::streamoff(9) + std::streamoff(6) * i;
in.seekg(offset, std::ios::beg);
if (!in) return false;
```

When records have **variable length** (for instance, containing variable-length strings), record $i$ no longer starts at $9 + 6i$ (S32). Locating record $i$ requires either scanning record lengths sequentially from the start or storing a validated **offset index** (whose offsets and lengths must all stay within file bounds) (S32).

> [!example] Supplementary — second record offset and portable offset indices (S31–S32)
> - **Where does the second record begin? (S31):** Using zero-based indexing, the second record is `i = 1`, starting at byte offset $9 + 6 \times 1 = 15$ (bytes 15–20).
> - **Accelerating variable-length lookup without raw pointers (S32):** Store a separate index table of fixed-width 64-bit (or 32-bit) **file byte offsets** `[off_0, off_1, ..., off_{n-1}]` (relative to the start of the file, not RAM pointers). Every entry must satisfy `dataStart <= off_i < fileSize` (and monotonically increasing offsets if records are stored in order), giving $O(1)$ lookup by seeking first to `indexOffset + 8 * i` and then seeking to `off_i`.

### 5.4 Length-prefixed text with embedded zero bytes

(S33)

To store strings portably — including strings containing embedded `'\0'` bytes or multi-byte UTF-8 characters — write an explicit byte length followed by exactly that many raw bytes (S33):

- UTF-8 byte count (`s.size()`) differs from visible-character count (S33).
- Always validate the decoded length against a sensible maximum before allocating a buffer (S33).
- Embedded zero bytes do **not** terminate a length-prefixed field (S33):

```cpp
std::string s("A\0B", 3);
writeU32LE(out, 3);
out.write(s.data(), 3);
```

> [!example] Supplementary — exact bytes written for `std::string s("A\0B", 3)` (S33)
> `writeU32LE(out, 3)` writes `03 00 00 00`, and `out.write(s.data(), 3)` writes `'A'` (`41`), `'\0'` (`00`), `'B'` (`42`). Total 7 bytes:
>
> ```text
> 03 00 00 00 41 00 42
> ```

## 6. Defensive reading, testing, versioning, and external merge

### 6.1 Lab 3, corruption matrix, and testing claims

(S34–S36)

**Lab 3** builds a defensive SCOR v1 reader (S34):

- Load into a temporary dataset.
- **Core:** validate header, fields, count, and exact file end.
- **Explore:** reject duplicate IDs, keep the old dataset untouched on every failure, and compute accepted count and maximum score **only after** successful loading (S34).

Slide 35 defines a **corruption matrix** with deterministic failure outcomes (S35):

| Corruption / Malformed Input | Expected Reader Outcome |
| --- | --- |
| Wrong magic (`"ABCD"`) or unsupported version (`2`) | Reject the header (S35) |
| Huge `count` (e.g. `2,000,000` or `0xFFFFFFFF`) | Reject **before** allocation (S35) |
| Missing final score byte (e.g. 20 bytes for `count = 2`) | Report truncation (S35) |
| Score `101`, `ID = 0`, or duplicate `ID` | Reject invalid data (S35) |
| Extra final byte (e.g. 22 bytes for `count = 2`) | Reject trailing data (S35) |

Slide 36 contrasts four verification techniques, each proving a different claim (S36):

- **Round trip** (`decode(encode(x)) == x`): checks internal consistency between your encoder and decoder (two matching bugs can still pass every round trip!) (S36).
- **Golden bytes**: checks agreement with an external byte-level specification (S36).
- **Mutations**: tests malformed-input rejection and verifies old state remains unchanged (S36).
- **Canonical encoding check**: verifies there is only **one** permitted byte representation per value (S36).

> [!note] Supplementary — single-byte mutation order and matching codec bugs (S35–S36)
> - **Changing one byte at a time in the 21-byte golden file (S35):** flipping byte `0` (`'S'` $\rightarrow$ `'X'`) triggers *bad magic*; flipping byte `4` (`01` $\rightarrow$ `02`) triggers *unsupported version*; flipping byte `5` (`02` $\rightarrow$ `FF`) triggers *count/framing mismatch or truncation*; changing byte `9` (`07` $\rightarrow$ `00`) triggers *zero ID*; changing byte `13` (`64` $\rightarrow$ `65`) triggers *score > 100*; changing byte `15` (`2A` $\rightarrow$ `07`) triggers *duplicate ID*.
> - **Pair of wrong codecs that pass round-trip tests (S36):** besides big-endian vs. little-endian swapping, an encoder that XORs every byte with `0xFF` (or adds `+1` before encoding and subtracts `-1` after decoding) passes every round-trip test while failing golden-byte interoperability.

### 6.2 Schema versioning and the 21-byte golden file

(S37–S38)

**Versioning** makes layout changes explicit (S37):

- Changing any field width shifts every subsequent byte offset.
- Adding a field requires a newly declared version number or an explicit extension rule.
- An old reader must reject any layout version it does not understand, because compatibility governs field semantics as well as byte offsets (S37).

> [!example] Supplementary — adding a 4-byte timestamp in SCOR version 2 (S37)
> If SCOR v2 adds a 4-byte timestamp to every record, record size grows from 6 bytes to $6 + 4 = 10$ bytes, so record $i$ begins at `headerSize + 10 * i`. A v1 reader that did not check `version == 1` would misinterpret bytes of the timestamp as the next record's `ID` or `score` and fail or corrupt data silently.

Slide 38 provides the complete **21-byte golden file** for `count = 2`, Record 0 `(ID = 7, score = 100)`, and Record 1 `(ID = 42, score = 87)` (S38):

```text
53 43 4F 52 01 02 00 00 00
07 00 00 00 64 00
2A 00 00 00 57 00
```

> [!example] Supplementary — byte-by-byte offset map of the 21-byte golden file (S38)
> | Byte offsets | Length | Hex bytes | Meaning |
> | --- | --- | --- | --- |
> | `0..3` | 4 | `53 43 4F 52` | Magic `"SCOR"` |
> | `4` | 1 | `01` | Format version `1` |
> | `5..8` | 4 | `02 00 00 00` | Record count `2` (U32LE) |
> | `9..12` | 4 | `07 00 00 00` | Record 0 ID `7` (U32LE) |
> | `13..14` | 2 | `64 00` | Record 0 score `100` (U16LE) |
> | `15..18` | 4 | `2A 00 00 00` | Record 1 ID `42` (U32LE) |
> | `19..20` | 2 | `57 00` | Record 1 score `87` (U16LE) |

### 6.3 Buffering vs. format and bounded-memory external merge

(S39–S40)

**Buffering** changes runtime cost without altering the binary format (S39):

- Issuing many tiny writes incurs function/system-call overhead; streams buffer writes in user space before flushing to the OS, and batching validated records or blocks reduces call overhead (S39).
- Always verify that two implementations produce **complete, equivalent outputs** before timing them; binary representation alone does not automatically guarantee faster end-to-end processing (S39).

**External sorting** handles datasets larger than available RAM (S40). In Slide 40's example:

- Memory budget (working array): **4 integers**; file size: **8 integers** `[9, 1, 7, 3, 8, 2, 6, 4]` (S40).
- **Phase 1 (run generation):** read 4 integers at a time, sort in RAM, and write sorted runs to disk: Run 0 = `[1, 3, 7, 9]` and Run 1 = `[2, 4, 6, 8]` (S40).
- **Phase 2 (streaming merge):** keep both source streams open, hold **one current value per run** in RAM, repeatedly emit the smaller value and refill from that run, and check every read:
  - Merged output: `1 2 3 4 6 7 8 9` (S40).

```mermaid
flowchart LR
    In["Input file (8 ints): [9, 1, 7, 3, 8, 2, 6, 4]"] --> R0["Run 0 (RAM sort 4): [1, 3, 7, 9]"]
    In --> R1["Run 1 (RAM sort 4): [2, 4, 6, 8]"]
    R0 --> M["2-way stream merge (1 current value per run)"]
    R1 --> M
    M --> Out["Sorted output: [1, 2, 3, 4, 6, 7, 8, 9]"]
```

> [!note] Supplementary — fair benchmarking, trace of first 6 outputs, and $k$-way merge pass count (S39–S40)
> - **Controlling a fair text-vs-binary benchmark (S39):** both versions must read/write the same dataset, use equivalent buffering and compiler optimization flags (`-O2`), include full parsing/formatting and validation cost, warm caches consistently, and verify byte-exact equivalence of the decoded dataset.
> - **Step-by-step trace of the first 6 merged outputs (S40):**
>   1. Heads `(1, 2)` $\rightarrow$ emit `1`, advance Run 0 to `3`.
>   2. Heads `(3, 2)` $\rightarrow$ emit `2`, advance Run 1 to `4`.
>   3. Heads `(3, 4)` $\rightarrow$ emit `3`, advance Run 0 to `7`.
>   4. Heads `(7, 4)` $\rightarrow$ emit `4`, advance Run 1 to `6`.
>   5. Heads `(7, 6)` $\rightarrow$ emit `6`, advance Run 1 to `8`.
>   6. Heads `(7, 8)` $\rightarrow$ emit `7`, advance Run 0 to `9`.
>   First six outputs: `1, 2, 3, 4, 6, 7` (remaining: `8, 9`).
> - **Pass count with $k$-way merging (S40):** Suppose Phase 1 produces $R = \lceil N / M \rceil$ sorted runs (where $N$ is total records and $M$ is the RAM sort budget). If Phase 2 merges $k$ runs at once using $O(k)$ memory (one current element/buffer per open run plus a min-heap of size $k$), the number of merge passes is $\lceil \log_k R \rceil$, giving $1 + \lceil \log_k R \rceil$ total disk passes over the data.

### 6.4 Mini-project, exit ticket, and course integration

(S41–S43)

**Mini-project: text-to-SCOR converter (S41):**

- **Core:** build a checked numeric-text to SCOR v1 converter that produces the exact 21-byte golden file and rejects corrupt inputs.
- **Expert A:** add a standalone canonical-varint codec with tests.
- **Expert B:** stream-merge two sorted integer run files while explaining memory and failure limits (S41).

**Exit ticket diagnostic questions (S42)** (see Supplementary below and Review questions for worked answers):

1. Why does binary mode leave encoding to the program?
2. Encode `300` as fixed `uint32_t` LE and as a varint.
3. Why reject overlong zero under a canonical contract?
4. Contrast strict SCOR rejection with log-tail recovery.
5. What memory does a two-run streaming merge need? (S42)

**Course roadmap (S43):** Topic 9 supplied FIFO jobs and undo stacks; Topic 10 supplied checked, portable `SCOR` records; Topic 11 combines both in the text-results project (keeping string IDs in text format while `SCOR` IDs are numeric); Topic 12 tests and refactors the complete system (S43).

> [!example] Supplementary — exit ticket answers and why `"CS160"` cannot be a SCOR ID (S42–S43)
> - **Exit ticket summary (S42):** (1) `std::ios::binary` only disables text translations; it defines no integer widths, endianness, or framing. (2) `300 = 0x0000012C` is `2C 01 00 00` in U32LE and `AC 02` as a canonical varint. (3) Rejecting `80 00` preserves a unique 1-to-1 encoding per value and enforces length bounds. (4) Strict SCOR rejects the entire file on any error/truncation; log-tail recovery accepts a CRC-verified complete prefix before an incomplete tail while still stopping on interior corruption. (5) Two-run streaming merge needs $O(1)$ record memory — one active element per run (plus fixed I/O stream buffers) — independent of file length.
> - **Why `"CS160"` cannot be exported as a SCOR numeric ID (S43):** SCOR v1 specifies a 4-byte unsigned integer (`uint32_t`) ID field (`ID != 0`). `"CS160"` contains alphabetic characters `'C'` and `'S'` and is not a valid positive integer, so a text-to-SCOR exporter must reject non-numeric IDs (or map them to numeric IDs via a separate lookup table).

## 7. Supplementary — verified C++17 codecs and Python simulation

The C++17 reference routines below were compiled and executed with `g++ -std=c++17 -Wall -Wextra` to verify `sizeof(std::string)`, `sizeof(Item)`, the 21-byte SCOR v1 golden file, random-access `seekg`, canonical `uint32_t` varints (including rejecting `80 00` and `80 80 80 80 10`), strict candidate validation, and two-run streaming merge.

```cpp
#include <climits>
#include <cstdint>
#include <cstring>
#include <iostream>
#include <unordered_set>
#include <vector>

static_assert(CHAR_BIT == 8, "Requires 8-bit bytes");

struct ScorRecord {
    std::uint32_t id;
    std::uint16_t score;
};

bool writeU16LE(std::ostream& out, std::uint16_t x) {
    unsigned char b[2]{
        static_cast<unsigned char>(x & 0xFFu),
        static_cast<unsigned char>((x >> 8) & 0xFFu),
    };
    out.write(reinterpret_cast<const char*>(b), 2);
    return static_cast<bool>(out);
}

bool readU16LE(std::istream& in, std::uint16_t& value) {
    unsigned char b[2];
    if (!in.read(reinterpret_cast<char*>(b), 2)) return false;
    value = static_cast<std::uint16_t>(std::uint16_t(b[0]) | (std::uint16_t(b[1]) << 8));
    return true;
}

bool writeU32LE(std::ostream& out, std::uint32_t x) {
    unsigned char b[4];
    for (int i = 0; i < 4; ++i)
        b[i] = static_cast<unsigned char>(x >> (8 * i));
    out.write(reinterpret_cast<const char*>(b), 4);
    return static_cast<bool>(out);
}

bool readU32LE(std::istream& in, std::uint32_t& value) {
    unsigned char b[4];
    if (!in.read(reinterpret_cast<char*>(b), 4)) return false;
    std::uint32_t x = 0;
    for (int i = 0; i < 4; ++i)
        x |= std::uint32_t(b[i]) << (8 * i);
    value = x;
    return true;
}

bool writeVarintU32(std::ostream& out, std::uint32_t x) {
    do {
        unsigned char byte = static_cast<unsigned char>(x & 0x7Fu);
        x >>= 7;
        if (x != 0) byte |= 0x80u;
        out.put(static_cast<char>(byte));
        if (!out) return false;
    } while (x != 0);
    return true;
}

bool readVarintU32(std::istream& in, std::uint32_t& value) {
    std::uint32_t result = 0;
    int shift = 0;
    for (int count = 0; count < 5; ++count) {
        char ch = 0;
        if (!in.get(ch)) return false;
        unsigned char byte = static_cast<unsigned char>(ch);
        unsigned char payload = byte & 0x7Fu;
        if (count == 4 && (byte & 0x80u) != 0) return false; // > 5 bytes
        if (count == 4 && payload > 0x0Fu) return false;     // uint32 overflow
        if (count > 0 && (byte & 0x80u) == 0 && payload == 0) return false; // non-canonical
        result |= std::uint32_t(payload) << shift;
        if ((byte & 0x80u) == 0) {
            value = result;
            return true;
        }
        shift += 7;
    }
    return false;
}

bool readScorV1(std::istream& in, std::vector<ScorRecord>& dataset) {
    char magic[4]{};
    if (!in.read(magic, 4) || std::memcmp(magic, "SCOR", 4) != 0) return false;
    char verChar = 0;
    if (!in.get(verChar) || static_cast<unsigned char>(verChar) != 1) return false;
    std::uint32_t count = 0;
    if (!readU32LE(in, count) || count > 1000000u) return false;

    std::vector<ScorRecord> temp;
    temp.reserve(count);
    std::unordered_set<std::uint32_t> seen;
    for (std::uint32_t i = 0; i < count; ++i) {
        ScorRecord rec{};
        if (!readU32LE(in, rec.id) || !readU16LE(in, rec.score)) return false;
        if (rec.id == 0 || rec.score > 100 || !seen.insert(rec.id).second) return false;
        temp.push_back(rec);
    }
    char extra = 0;
    if (in.get(extra) || !in.eof()) return false;
    dataset = std::move(temp);
    return true;
}
```

The runnable standard-library Python script below implements canonical LEB128/varint encoding and decoding, binary `SCOR` v1 record framing with `struct`, random-access offset seeking, and bounded-memory $k$-way external merging (both Slide 40's 2-run trace and a 3-run example):

```python
import heapq
import io
import struct


def encode_varint_u32(x: int) -> bytes:
    if not (0 <= x <= 0xFFFFFFFF):
        raise ValueError("uint32 out of range")
    out = bytearray()
    while True:
        byte = x & 0x7F
        x >>= 7
        if x:
            byte |= 0x80
        out.append(byte)
        if not x:
            return bytes(out)


def decode_varint_u32(data: bytes) -> int:
    result = 0
    shift = 0
    for count in range(5):
        if count >= len(data):
            raise ValueError("truncated varint")
        byte = data[count]
        payload = byte & 0x7F
        if count == 4 and (byte & 0x80):
            raise ValueError("varint exceeds 5 bytes")
        if count == 4 and payload > 0x0F:
            raise ValueError("varint overflows uint32")
        if count > 0 and (byte & 0x80) == 0 and payload == 0:
            raise ValueError("non-canonical overlong varint")
        result |= payload << shift
        if (byte & 0x80) == 0:
            if count + 1 != len(data):
                raise ValueError("trailing bytes after varint")
            return result
        shift += 7
    raise ValueError("varint too long")


HEADER_FMT = "<4sBI"  # magic (4B), version (1B), count (4B) = 9 bytes
RECORD_FMT = "<IH"   # id (4B), score (2B) = 6 bytes
MAX_COUNT = 1_000_000


def encode_scor_v1(records: list[tuple[int, int]]) -> bytes:
    if len(records) > MAX_COUNT:
        raise ValueError("count exceeds limit")
    buf = bytearray(struct.pack(HEADER_FMT, b"SCOR", 1, len(records)))
    for rec_id, score in records:
        if rec_id == 0 or not (0 <= score <= 100):
            raise ValueError("invalid record field")
        buf.extend(struct.pack(RECORD_FMT, rec_id, score))
    return bytes(buf)


def decode_scor_v1(blob: bytes) -> list[tuple[int, int]]:
    header_size = struct.calcsize(HEADER_FMT)
    record_size = struct.calcsize(RECORD_FMT)
    if len(blob) < header_size:
        raise ValueError("truncated header")
    magic, version, count = struct.unpack_from(HEADER_FMT, blob, 0)
    if magic != b"SCOR":
        raise ValueError("bad magic")
    if version != 1:
        raise ValueError("unsupported version")
    if count > MAX_COUNT:
        raise ValueError("count exceeds limit")
    if count > (len(blob) - header_size) // record_size:
        raise ValueError("truncated records")
    if len(blob) != header_size + count * record_size:
        raise ValueError("trailing bytes")

    seen: set[int] = set()
    out: list[tuple[int, int]] = []
    for i in range(count):
        offset = header_size + i * record_size
        rec_id, score = struct.unpack_from(RECORD_FMT, blob, offset)
        if rec_id == 0 or score > 100:
            raise ValueError("invalid field")
        if rec_id in seen:
            raise ValueError("duplicate id")
        seen.add(rec_id)
        out.append((rec_id, score))
    return out


def k_way_external_merge(run_streams: list[io.BytesIO], out_stream: io.BytesIO) -> int:
    """Merge k sorted binary uint32-LE streams using O(k) heap memory."""
    heap: list[tuple[int, int]] = []
    for run_idx, stream in enumerate(run_streams):
        chunk = stream.read(4)
        if len(chunk) == 4:
            (val,) = struct.unpack("<I", chunk)
            heapq.heappush(heap, (val, run_idx))
        elif len(chunk) != 0:
            raise ValueError("truncated run entry")

    written = 0
    while heap:
        val, run_idx = heapq.heappop(heap)
        out_stream.write(struct.pack("<I", val))
        written += 1
        nxt = run_streams[run_idx].read(4)
        if len(nxt) == 4:
            (nxt_val,) = struct.unpack("<I", nxt)
            heapq.heappush(heap, (nxt_val, run_idx))
        elif len(nxt) != 0:
            raise ValueError("truncated run entry")
    return written


for v in (0, 127, 128, 300):
    enc = encode_varint_u32(v)
    print(f"varint {v}: {enc.hex(' ').upper()} -> {decode_varint_u32(enc)}")
for bad_hex in ("80 00", "80 80 80 80 10", "80"):
    try:
        decode_varint_u32(bytes.fromhex(bad_hex))
    except ValueError as err:
        print(f"rejected [{bad_hex}]: {err}")

golden = encode_scor_v1([(7, 100), (42, 87)])
print(f"SCOR bytes ({len(golden)}): {golden.hex(' ').upper()}")
print(f"SCOR decoded: {decode_scor_v1(golden)}")
rec1_offset = 9 + 6 * 1
print(f"seek record[1] at offset {rec1_offset}: {struct.unpack_from(RECORD_FMT, golden, rec1_offset)}")

for label, raw, budget in (
    ("2-way", [9, 1, 7, 3, 8, 2, 6, 4], 4),
    ("3-way", [9, 1, 7, 3, 8, 2, 6, 4, 5], 3),
):
    runs = [
        io.BytesIO(b"".join(struct.pack("<I", x) for x in sorted(raw[i : i + budget])))
        for i in range(0, len(raw), budget)
    ]
    merged_buf = io.BytesIO()
    n_out = k_way_external_merge(runs, merged_buf)
    merged_vals = [x for (x,) in struct.iter_unpack("<I", merged_buf.getvalue())]
    print(f"external merge {label} ({len(runs)} runs, {n_out} ints): {merged_vals}")

# varint 0: 00 -> 0
# varint 127: 7F -> 127
# varint 128: 80 01 -> 128
# varint 300: AC 02 -> 300
# rejected [80 00]: non-canonical overlong varint
# rejected [80 80 80 80 10]: varint overflows uint32
# rejected [80]: truncated varint
# SCOR bytes (21): 53 43 4F 52 01 02 00 00 00 07 00 00 00 64 00 2A 00 00 00 57 00
# SCOR decoded: [(7, 100), (42, 87)]
# seek record[1] at offset 15: (42, 87)
# external merge 2-way (2 runs, 8 ints): [1, 2, 3, 4, 6, 7, 8, 9]
# external merge 3-way (3 runs, 9 ints): [1, 2, 3, 4, 5, 6, 7, 8, 9]
```

## Common misconceptions and important distinctions

- **"`std::ios::binary` makes `write(&obj, sizeof(obj))` portable."** False: `std::ios::binary` only disables text-mode translations; it does not eliminate struct padding, platform `int` widths, endianness differences, or pointer addresses inside `std::string` and linked nodes (S3, S6, S13–S15).
- **"`while (!in.eof())` safely reads until end-of-file."** False: `eofbit` is not guaranteed to be set right after reading the final complete field; always test the read operation itself (`if (!in.read(...))`) and inspect `gcount()` for partial reads (S9–S10).
- **"Round-trip tests prove the codec obeys the format."** False: two matching bugs (such as both functions writing and reading big-endian) still pass `decode(encode(x)) == x`; golden byte vectors are required to verify the wire encoding (S20, S36).
- **"A CRC32 prevents tampering."** False: an unkeyed checksum detects accidental corruption, whereas an attacker can recompute a valid CRC32 after modifying payload bytes (S29).
- **"Strict file readers and crash-recovery logs should behave the same on truncation."** False: strict `SCOR` readers reject any truncated file and keep the old dataset intact, while a framed append-only log (`[length][payload][CRC32]`) may recover the verified complete prefix prior to an incomplete crash tail — yet must still stop on interior CRC corruption (S28, S30).
- **"`count <= (fileSize - 9) / 6` is equivalent to `9 + 6 * count <= fileSize`."** False in finite-width integer arithmetic: multiplying `6 * UINT32_MAX` overflows `uint32_t` before the comparison can protect you (S25).

## Summary

- Binary files assign meaning through an **explicit schema**, never through `sizeof(std::string)`, struct padding, or raw pointers (S3, S5, S13–S15).
- Always open streams with `std::ios::binary`, check open/write/read/close status, treat `0x00` as ordinary data within counted writes, and classify `read` failures immediately rather than looping on `!in.eof()` (S6–S12).
- **SCOR version 1** uses a 9-byte header (`SCOR`, version `1`, `count` $\le 1{,}000{,}000$) and 6-byte records (`ID != 0`, `0 <= score <= 100`) in **little-endian** base-256 order, requiring exact framing with no trailing bytes (S16–S20, S23–S28, S38).
- **Canonical varints** pack 7 bits per byte with continuation bit `0x80` and reject truncated, overlong (`80 00`), and overflowing (`80 80 80 80 10`) byte sequences (S21–S22).
- Validation boundaries require overflow-safe bounds checks before allocation, candidate validation before committing, strict rejection of magic/version/field/framing errors, and versioned schemas for layout evolution (S24–S28, S34–S37).
- Unkeyed checksums detect corruption without authentication; framed logs recover verified complete prefixes while halting on interior corruption; fixed record sizes allow $O(1)$ seeking (`9 + 6i`) while variable-length fields require length scanning or validated offset indices (S29–S33).
- External $k$-way merging sorts files larger than RAM by sorting RAM-sized runs first and streaming one active element per run through open streams (S39–S40).

## Review questions

1. Why does `std::string a = "A", b(1000, 'B');` yield `sizeof(a) == sizeof(b)`, and how should a portable format store a string that may contain `'\0'`?
2. After calling `in.read(buf, 4)` on a 3-byte file and on a 4-byte file, what are `in.gcount()`, `bool(in)`, and `in.eof()`?
3. Why must `readU32LE` cast `std::uint32_t(b[i])` before computing `<< (8 * i)`?
4. Encode `128` and `300` as canonical unsigned varints, and explain why `80 00` and `80 80 80 80 10` must be rejected.
5. In `uint32_t` arithmetic, why is `9 + 6 * count <= fileSize` unsafe when `count = UINT32_MAX`, and how should a SCOR v1 reader check file size instead?
6. Suppose a SCOR v1 header declares `count = 2`. Classify file sizes `8`, `15`, `20`, `21`, and `22` bytes.
7. Contrast how a strict SCOR v1 reader and a `[length][payload][CRC32]` crash-recovery log respond to (a) a truncated tail and (b) a corrupted byte inside record/frame 1 of 3.
8. How does random access differ between fixed-size SCOR records and variable-length string records?
9. Given a RAM budget of 4 integers and an 8-integer file `[9, 1, 7, 3, 8, 2, 6, 4]`, trace the two sorted runs and the first four values emitted during streaming merge.
10. Why can a student score `100` be exported in SCOR v1 while course code `"CS160"` cannot be used directly as a SCOR numeric ID?

> [!question]- Short answers
> 1. `sizeof(std::string)` measures the fixed-size control object (pointer/SSO buffer, size, capacity), not its heap text. Store a validated byte length (e.g., `writeU32LE`) followed by `s.size()` raw bytes via `s.data()` (S3, S15, S33).
> 2. On a 3-byte file: `gcount() == 3`, `bool(in) == false`, `in.eof() == true`. On a 4-byte file: `gcount() == 4`, `bool(in) == true`, and `in.eof()` may still be `false` until a subsequent read passes EOF (S9–S10).
> 3. Without the cast, `unsigned char` promotes to signed `int`; shifting into or past bit 31 when `i == 3` and `b[3] >= 0x80` causes signed-shift undefined behavior in C++17 (S19).
> 4. `128` encodes as `80 01`; `300` encodes as `AC 02`. `80 00` is a non-canonical overlong encoding of `0`, and `80 80 80 80 10` represents $2^{32}$, overflowing `uint32_t` (S22).
> 5. `9 + 6 * UINT32_MAX` wraps modulo $2^{32}$ to `3`. Check `fileSize >= 9`, enforce `count <= 1000000`, verify `count <= (fileSize - 9) / 6`, and verify `(fileSize - 9) % 6 == 0` with `count == (fileSize - 9) / 6` (S25).
> 6. `8` = truncated header; `15` = truncated data (only 1 record); `20` = truncated final record; `21` = exact framing; `22` = trailing-data error (S28).
> 7. On a truncated tail, strict SCOR rejects the whole file and preserves old data, whereas the recovery log recovers the CRC-verified complete prefix; on interior corruption in frame/record 1, **both** stop and reject/report corruption (S27–S28, S30).
> 8. Fixed 6-byte SCOR records support $O(1)$ seeking directly to `9 + 6 * i`; variable-length records require scanning lengths sequentially or consulting a validated byte-offset index (S31–S32).
> 9. Sorted runs: `[1, 3, 7, 9]` and `[2, 4, 6, 8]`. First four outputs: `1, 2, 3, 4` (S40).
> 10. SCOR v1 defines `ID` as a nonzero 4-byte unsigned integer (`uint32_t`); `"CS160"` is alphanumeric text rather than a numeric ID (S16, S43).

## References

- Lecture slides: `CS160_Topic10_Updated.pdf` (*Binary files and portable formats*, slides 1–43), CS160 Introduction to Computer Science (private course material, not published).
- CS160 syllabus: `APCS_CS160_Course syllabus_2025.pdf`, §5 Teaching plan (Topic 10: Binary File; Review) and §7 Textbooks (private).
- Stephen Prata, *C++ Primer Plus*, SAMS — chapter on Input, Output, and Files (binary mode, `read`, `write`, random access).
- Walter Savitch, *Absolute C++*, 6th ed., Addison-Wesley — chapter on File I/O (binary files and stream state checking).

Previous: [[Courses/CS160/Topic-9-Stacks-and-Queues|Topic 9]] · Course: [[Courses/CS160/index|CS160]]
