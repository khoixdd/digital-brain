---
title: Topic 10 — Binary Files and Portable Formats
note_id: programming-and-algorithms-binary-files-and-portable-formats
lang: en
type: article
order: 110
sources:
  - "Programming: topic 10, updated (local source) (slides 1–43)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Stephen Prata, C++ Primer Plus (chapter on Input, Output, and Files); Walter Savitch, Absolute C++ (chapter on File I/O)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - programming-and-algorithms
  - binary-files
  - serialization
  - endianness
  - varint
  - external-sort
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> - **Source.** The topic slides `Programming: topic 10, updated (local source)`. **(S12)** means "slide 12". This topic revisits [[Library/programming-and-algorithms/binary-files|Lecture 10]] in more depth; read that lecture first.
> - **Lecture vs. extra help.** Normal text explains what the slides say. Boxes titled **Supplementary** hold the answers to the in-class questions. **Exam focus** lists what is most likely to be asked on a paper exam.
> - **Status.** Not yet checked line by line against the slides by the site owner.

## Why this topic matters

[[Library/programming-and-algorithms/binary-files|Lecture 10]] wrote an `int` to a file with `write((char*)&n, 4)`. That works on your machine today, but the file may be unreadable on another machine, or after you change your struct. This topic shows how to design a binary format that **any** program can read: every byte position has a declared meaning, integers have a declared byte order, and the reader checks everything before trusting it.

The opening puzzle (S3):

```cpp
std::string a="A", b(1000,'B');
std::cout << (sizeof(a)==sizeof(b)) << " "
          << a.size() << " " << b.size();
```

prints `1 1 1000`: both string **objects** have the same size, although one holds 1 character and the other 1000. The object holds bookkeeping (a pointer, a size), and the text lives elsewhere. Writing `sizeof(s)` bytes would save that bookkeeping, not the text; a file must store the **length and the characters**.

The learning targets (S2): use checked binary reads and writes; encode values with a portable, versioned schema; distinguish fixed fields from canonical varints; compare strict decoding with a recovery-log policy; explain how external merging respects a memory budget. The agenda (S4): bytes, streams and exact reads; a packet lab and the fixed-record SCOR format; codecs, varints and validation; corruption, recovery and seeking; converter, external merge and review.

**Before you start:** [[Library/programming-and-algorithms/binary-files|Lecture 10]] (`ios::binary`, `read`, `write`, `seekg`).

## 1. Bytes, streams and exact reads

### 1.1 A format gives bytes their meaning

The same byte can be a character, a number or part of a header: **a format assigns meaning** to byte positions (S5). The byte 65 is the number 65 in a numeric field and the letter `A` in a text field. Our examples assume a byte is 8 bits; state that in code with `static_assert(CHAR_BIT==8);` (S5).

`std::ios::binary` controls **transport** only: it avoids text-mode transformations, but does **not** encode integers, lengths or versions for you; `sizeof(int)` does not become portable (S6).

### 1.2 Writing and reading exact byte counts

Choose the filename and an explicit overwrite policy; `ios::trunc` empties an existing file; check the stream after opening **and** after writing (S7):

```cpp
std::ofstream out("bytes.bin",std::ios::binary|std::ios::trunc);
if (!out) { /* report open failure */ }

const unsigned char b[4]{0,127,128,255};
out.write(reinterpret_cast<const char*>(b),4);   // a zero byte is ordinary data
if (!out) { /* report write failure */ }
```

`bytes.bin` then holds exactly **4** bytes (S8). `read` requests an exact count; `gcount()` says how many bytes actually arrived (S9): for files of 0, 3 and 4 bytes, reading 4 gives gcount 0, 3 and 4.

**An exact read is a format boundary** (S10): a 4-byte field succeeds only when all 4 bytes arrive; a 3-byte prefix is a **truncated field**. Check the operation you just did:

```cpp
if (!in.read(reinterpret_cast<char*>(b),4))
  return false;
// Only now decode all four bytes.
```

`while (!in.eof())` is still unsuitable: a complete read at the physical end need not set eofbit yet, and eof alone cannot distinguish a truncated field (S10).

### 1.3 Lab 1: a four-byte packet

Write 0, 127, 128, 255; read exactly four bytes back and print them (S11). Expected bytes `00 7F 80 FF`, output `0 127 128 255`. Empty and three-byte files are **truncated packets**; a fifth byte violates the exact-four-byte contract; a failed open is an **I/O error**, not an empty packet (S12). Truncation and trailing bytes are **format** errors; a missing file is an **environment** error.

## 2. Why raw struct dumps are not a format

- **Padding** (S13): member sizes need not add up to the struct size, because alignment can insert unused bytes. For `struct Item { char tag; std::uint32_t id; };`, `sizeof(Item)` is commonly 8 (1 + 3 padding + 4) but not guaranteed, so promising 5 or 8 bytes in a file is wrong.
- **Byte copying** (S14): a trivially copyable object may be copied byte by byte, but that is not an **interoperable file format**; a **pointer** inside it is meaningful only in one process, so such a struct is not portable.
- **Owned objects** (S15): a string's logical content is **a length plus its bytes**; a vector's is a count plus its elements; a list needs its values and a rule to rebuild the links. Save a list as a count and the values in order, never `Node*` addresses.

## 3. The SCOR version 1 format

### 3.1 The schema

| Part | Field | Bytes |
| --- | --- | --- |
| Header | magic `SCOR` | 4 |
| | version = 1 | 1 |
| | record count | 4 |
| Each record | numeric ID | 4 |
| | score | 2 |

All integers are **little-endian**; the ID must be nonzero, the score 0–100, and the count at most 1 000 000; the file must contain **exactly** the declared records, with no trailing bytes (S16). A two-record file is 9 + 2 × 6 = **21** bytes.

### 3.2 Byte order

The value `0x01020304` has four bytes. **Little-endian** stores the least significant byte first (`04 03 02 01`); **big-endian** the most significant first (`01 02 03 04`). The reader follows the **schema**, whatever the computer's own order (S17). The two-byte little-endian field `64 00` is 0x0064 = **100**.

### 3.3 The codec

Encoding takes the bytes from least to most significant (S18):

```cpp
unsigned char b[4];
for (int i=0;i<4;++i)
  b[i]=static_cast<unsigned char>(x>>(8*i));
out.write(reinterpret_cast<const char*>(b),4);
return bool(out);
```

For x = 0x01020304 the bytes are `04 03 02 01`. Decoding reads the bytes first, then converts **each byte to `uint32_t` before shifting** (S19):

```cpp
unsigned char b[4];
if (!in.read(reinterpret_cast<char*>(b),4))
  return false;
std::uint32_t x=0;
for (int i=0;i<4;++i)
  x|=std::uint32_t(b[i])<<(8*i);
value=x; return true;
```

`b[i] << 24` without the cast would compute in `int` (the byte is promoted to a signed `int`), and for a byte ≥ 128 the result overflows a signed `int` (S19).

Mathematically (S20), encoding stores $b_i = \lfloor x / 256^i \rfloor \bmod 256$ and decoding computes $x = \sum_{i=0}^{3} b_i \cdot 256^i$; every `uint32_t` has exactly one such encoding. A **round trip** (encode then decode) only tests that the two functions **agree**: two functions that are both wrongly big-endian still round-trip perfectly, so you also need **golden bytes**, a known expected byte list (S20, S36).

### 3.4 Variable-length integers (varints, Explore)

A **varint** stores 7 payload bits per byte; the high bit says "another byte follows" (S22):

| Bytes | Value |
| --- | --- |
| `00` | 0 |
| `7F` | 127 |
| `80 01` | 128 |
| `AC 02` | 300 (= 44 + 2 × 128) |
| `80 00` | overlong zero: reject under a canonical rule |
| `80 80 80 80 10` | overflows `uint32`: reject |

A **canonical** encoding allows exactly **one** byte sequence per value, so the overlong `80 00` for 0 is rejected (S21–S22). SCOR version 1 stays fixed-width (S21).

### 3.5 Writing and reading the header and records

Write the header fields in the declared order; the count counts **records**, not bytes (S23):

```cpp
out.write("SCOR",4);
out.put(char(1));
if (!out || !writeU32LE(out,2))
  return false;
```

The nine header bytes for two records: `53 43 4F 52 01 02 00 00 00`.

**The header is a validation boundary** (S24): compare all four magic bytes; **reject an unsupported version** (a valid magic with version 2 is rejected before reading any record); decode the count; apply the count limit **before** allocating or looping.

**Length checks can overflow** (S25): first require fileSize ≥ 9, then count ≤ (fileSize − 9)/6, and for exact framing, 9 + 6 × count = fileSize. In 32-bit unsigned arithmetic, 9 + 6 × UINT32_MAX wraps around to **3**, which is why the check divides instead of multiplying.

**Records**: validate first, then encode each field separately; neither padding nor `sizeof(Record)` belongs in the file (S26). ID 7 with score 100 is `07 00 00 00 64 00`. When reading, decode into temporaries, validate (ID, score, duplicates), and **commit only after all checks succeed** (S27); after a truncated final record, the old dataset must be **unchanged**.

> [!question]- Check yourself (S28): count = 2, which file sizes are valid?
> | Size | Verdict |
> | --- | --- |
> | 8 | truncated header (less than 9 bytes) |
> | 9 | header only: records missing (truncated) |
> | 15 | one complete record of two (truncated) |
> | 20 | second record missing its final byte (truncated) |
> | 21 | **valid** |
> | 22 | one trailing byte (violates exact framing) |

### 3.6 The golden file

Header SCOR, version 1, count 2; record 0: ID 7, score 100; record 1: ID 42, score 87; **21 bytes** in total (S38):

```text
53 43 4F 52 01 02 00 00 00
07 00 00 00 64 00
2A 00 00 00 57 00
```

Offsets: magic 0–3, version 4, count 5–8, record 0 at 9 (ID 9–12, score 13–14), record 1 at 15 (ID 15–18, score 19–20). `2A` = 42 and `57` = 87.

## 4. Corruption, recovery and seeking

### 4.1 Checksums and recovery logs

A **checksum** helps **detect** changed bytes, but an unkeyed checksum (such as a CRC) can be **recomputed** by whoever changes the data, so it does **not authenticate**: a CRC would not stop a student from changing a stored score; that needs a secret key or a signature (S29). SCOR v1 has no checksum.

A **crash-recovery log** (S30) stores frames `[length][payload][CRC32]`. A crash may leave one incomplete final frame; recovery accepts only the **verified complete prefix**: with F1, F2 complete and F3 partial, recover F1 and F2. A bad CRC **inside** F2 means interior corruption: stop and report. Scanning for a "magic" marker to resynchronise is unsafe, because payload bytes may contain the marker by chance.

### 4.2 Random access and variable lengths

With fixed-size records, record i (0 ≤ i < count) starts at **headerSize + recordSize × i**; check the index before seeking, and check the read after it (S31):

```cpp
auto offset=std::streamoff(9) + std::streamoff(6)*i;
in.seekg(offset,std::ios::beg);
if (!in) return false;
```

The second record (i = 1) starts at byte **15**. With **variable-length** records (e.g. strings), record i no longer starts at 9 + 6i: scan the lengths, or store a validated **offset index** (a table of positions, not raw pointers) (S32).

**Length-prefixed text** keeps embedded zero bytes (S33):

```cpp
std::string s("A\0B",3);
writeU32LE(out,3);
out.write(s.data(),3);
```

writes `03 00 00 00 41 00 42`. Validate a length against a limit **before** allocating; remember that UTF-8 byte counts differ from visible characters (S33).

### 4.3 Lab 3 and testing

Load a version 1 file into a **temporary** dataset; validate header, fields, count and the exact end; reject duplicate IDs; keep the old data on every failure; compute results only after a successful load (S34). Corruption matrix (S35): wrong magic or version → reject the header; a huge count → reject before allocating; a missing final byte → truncation; score 101, ID 0 or a duplicate → invalid data; an extra final byte → trailing data.

Three kinds of tests (S36): **round trips** (decode(encode(x)) == x), **golden bytes** (agreement with the external schema), **mutations** (malformed input is rejected and state is unchanged).

**Versioning** (S37): changing a field width shifts every later offset; adding a 4-byte timestamp per record needs a **new version**; an old reader that checks the version rejects the file instead of misreading it.

## 5. Performance and external sorting

**Buffering** (S39): many tiny writes cost call overhead; streams buffer; batching a validated record or block reduces calls. Binary is not automatically faster overall: a fair text-vs-binary benchmark compares equivalent complete outputs with the same data, the same machine and settings.

**External sorting** (S40): when the data does not fit in memory, sort pieces that fit (**runs**), then **stream-merge** them. With room for four integers and the file `[9,1,7,3,8,2,6,4]`: runs `[1,3,7,9]` and `[2,4,6,8]`; merging keeps only **one current value per run** in memory: output `1 2 3 4 6 7 8 9`.

> [!question]- Check yourself (S40, S42)
> - **First six outputs** of the merge: compare 1/2 → 1; 3/2 → 2; 3/4 → 3; 7/4 → 4; 7/6 → 6; 7/8 → 7.
> - **Memory for a two-run streaming merge**: one current value per run plus two open streams, not the whole file.
> - **300 as fixed uint32 LE**: `2C 01 00 00`; **as a varint**: `AC 02`.
> - **Why reject an overlong zero**: a canonical format allows one encoding per value, otherwise equal values could compare as different byte strings.
> - **Strict SCOR vs log recovery**: SCOR rejects the whole file on any error; the log accepts the verified complete prefix and stops at interior corruption.

Mini-project (S41): a checked converter from numeric text to SCOR that matches the 21-byte golden file and rejects corrupt input. Next (S43): the course integration project; note that a text ID such as `SUBJECT-A` cannot become a SCOR numeric ID, which must be a nonzero integer.

## Exam focus

> [!tip] What a paper exam is likely to ask
> - **Why `sizeof(std::string)` bytes do not save the text** (S3); why raw struct dumps are not a format (padding, pointers) (S13–S15).
> - **Encode and decode little-endian by hand**: `0x01020304` → `04 03 02 01`; `64 00` → 100 (S17–S18).
> - **Compute SCOR file sizes and offsets**: header 9, record 6, record i at 9 + 6i; classify file sizes (S16, S28, S31, S38).
> - **Write the bytes** of a header or record (S23, S26, S38).
> - **Varints**: encode 128 and 300; why `80 00` is rejected (S22).
> - **Validation order**: magic, version, count limit before allocation, exact end; commit only after success (S24–S27, S35).
> - **Round trip vs golden bytes** (S20, S36); **checksum vs authentication** (S29).
> - **External merge**: runs, one current value per run, trace the merge (S40).

## Common misconceptions and important distinctions

- **"`ios::binary` makes my integers portable."** It only stops text transformations (S6).
- **"Write the struct with `sizeof`."** Padding and pointers make that non-portable (S13–S14).
- **"Round-trip tests prove the byte order."** Two equally wrong functions round-trip (S20, S36).
- **"A CRC stops tampering."** It can be recomputed (S29).
- **"A file with fewer records is just a shorter dataset."** It is truncated if the header says otherwise (S28).
- **"Check `9 + 6 × count == size` directly."** The multiplication can overflow; check by division first (S25).

## Summary

| Idea | Rule | Slides |
| --- | --- | --- |
| Format | meaning assigned to byte positions | S5 |
| Binary mode | transport only, no encoding | S6 |
| Exact reads | check every read; truncation vs trailing | S9–S12 |
| No raw dumps | padding, pointers; serialize logical content | S13–S15 |
| SCOR v1 | magic, version, count; records ID (4) + score (2); LE | S16 |
| Byte order | little-endian = least significant first | S17–S19 |
| Tests | round trip + golden bytes + mutations | S20, S36 |
| Varints | 7 bits per byte; canonical; reject overflow | S22 |
| Validation | header first; limits before allocation; commit last | S24–S27 |
| Seeking | record i at 9 + 6i | S31 |
| Recovery | verified prefix; stop at interior corruption | S30 |
| External merge | sorted runs, one value per run | S40 |

## Key terms

| Term | Meaning in plain words |
| --- | --- |
| **schema** | the declared layout and meaning of every byte |
| **magic number** | fixed bytes at the start that identify the format (`SCOR`) |
| **endianness** | the order in which the bytes of a number are stored |
| **padding** | unused bytes the compiler inserts inside a struct |
| **serialization** | turning logical data into a byte sequence and back |
| **varint** | an integer encoding using fewer bytes for small values |
| **canonical encoding** | exactly one allowed byte sequence per value |
| **golden file** | a file whose exact expected bytes are known |
| **truncated / trailing data** | bytes missing / extra bytes at the end |
| **checksum** | a value computed from data to detect accidental changes |
| **external sort** | sorting data larger than memory using sorted runs and merging |

## Review questions

1. Why does `sizeof(a) == sizeof(b)` hold for strings of length 1 and 1000?
2. What does `ios::binary` do, and what does it not do?
3. Encode `0x01020304` in little-endian and big-endian.
4. How big is a SCOR v1 file with 5 records? Where does record 3 (zero-based) start?
5. Write the six bytes for ID 7, score 100.
6. Why must the decoder cast each byte to `uint32_t` before shifting?
7. Encode 128 and 300 as varints. Why is `80 00` rejected?
8. With count = 2, classify file sizes 9, 21 and 22.
9. Why can a round-trip test pass even if the byte order is wrong?
10. In the external merge example, what must be kept in memory?

> [!question]- Short answers
> 1. The object holds bookkeeping (pointer, size), and the text is stored elsewhere (S3).
> 2. It avoids text-mode byte transformations; it does not encode integers, lengths or versions (S6).
> 3. LE `04 03 02 01`; BE `01 02 03 04` (S17).
> 4. 9 + 5 × 6 = 39 bytes; record 3 starts at 9 + 18 = 27 (S16, S31).
> 5. `07 00 00 00 64 00` (S26).
> 6. Otherwise the shift happens in signed `int` and can overflow for bytes ≥ 128 (S19).
> 7. `80 01` and `AC 02`; it is an overlong encoding of 0, and a canonical format allows only `00` (S22).
> 8. Truncated, valid, trailing byte (S28).
> 9. The two functions can be wrong in the same way, so they still agree (S20, S36).
> 10. One current value per run and the open input streams (S40).

## References

- Topic slides: `Programming: topic 10, updated (local source)` (*Topic 10 · Bytes, encoding, records, and reliable decoding*, slides 1–43), Programming & Algorithmic Thinking Introduction to Computer Science (course material, not published).
- Programming & Algorithmic Thinking syllabus: `Programming & Algorithmic Thinking syllabus (local source)`, §5 teaching plan.
- Stephen Prata, *C++ Primer Plus*: chapter on input, output and files.
- Walter Savitch, *Absolute C++*: chapter on file I/O.

Previous: [[Library/programming-and-algorithms/binary-files|Lecture 10]] · Next: [[Library/programming-and-algorithms/study-review|Exam preparation]] · Course: [[Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
