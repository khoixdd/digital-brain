---
title: "Lecture 10 — Binary Files in C++"
note_id: cs160-lecture-10
lang: en
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "10"
order: 100
sources:
  - "CS160_Week10a.pdf (slides 1–12)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Stephen Prata, C++ Primer Plus (chapter on Input, Output, and Files); Walter Savitch, Absolute C++ (chapter on File I/O)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs160, binary-files, fstream, serialization, file-io, lecture]
publish: true
---

> [!info] How to read this note
> **Source.** Lecture slides `CS160_Week10a.pdf` (slides 1–12). A reference such as **(S12)** points to slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture content with slide references. Blocks and sections titled **Supplementary** add explanations, memory/byte diagrams, worked solutions, and verified C++17 / Python code that are not on the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Prerequisite.** [[Courses/CS160/Lecture-9-Stack-and-Queue|Lecture 9]]: stacks, queues, dynamic data structures, and `struct` records.

## Overview

In the CS160 syllabus (§5), Topic 10 covers **Binary File; Review** (the mapping to `CS160_Week10a.pdf` is inferred from its title, *Week 10a: Binary File*, **S1**). Following the lecture agenda (**S2**), the deck first **reviews C++ text file streams** — stream classes, open modes, status flags, and get/put file cursors — and then introduces **binary files** using `ios::binary`, raw byte transfers with `write()` and `read()`, an array serialization example, a persistent shop-inventory exercise, and an independent BMP bitmap reading task.

**Learning objectives.** After this lecture you should be able to:

- choose among `ifstream`, `ofstream`, and `fstream`, and combine file open modes (`ios::in`, `ios::out`, `ios::binary`, `ios::ate`, `ios::app`, `ios::trunc`);
- diagnose stream state using `good()`, `bad()`, `fail()`, and `eof()`, and avoid common EOF-loop pitfalls;
- query and reposition the read (`get`) and write (`put`) cursors with `tellg()`, `tellp()`, `seekg()`, and `seekp()` relative to `ios::beg`, `ios::cur`, or `ios::end`;
- read and write raw memory blocks in binary mode using `read()` and `write()`, and explain why `char*` pointer fields inside a `struct` cannot be serialized by a naive `sizeof(Item)` dump;
- design fixed-size or length-prefixed binary record layouts for persistent `struct` collections and binary headers such as BMP.

## 1. Review of text files and file streams

### 1.1 Opening and closing a text file

To work with files in C++, include `<fstream>` alongside `<iostream>` (**S3**). Slide 3 (titled *CS162 – Text file*, reused from CS162) illustrates the basic pattern for opening, using, and closing an output text file (**S3**):

```cpp
#include <iostream>
#include <fstream>
using namespace std;

int main () {
    ofstream fout;
    fout.open("FileToWrite.txt");
    // do something on the file
    fout.close();
    return 0;
}
```

*(Note: the slide renders typographic quotes around the filename; valid C++ source code requires straight ASCII double quotes `"FileToWrite.txt"`.)*

C++ provides three file stream classes (**S4**):

- **`fstream`**: opens a file for both reading and writing (**S4**).
- **`ifstream`**: input file stream; the default mode is reading (`ios::in`) (**S4**).
- **`ofstream`**: output file stream; the default mode is writing (`ios::out`) (**S4**).

The general syntax to associate a stream object `f` with a file on disk is (**S4**):

```cpp
f.open(filename, mode);
```

> [!note] Supplementary — why binary files differ from text files
> In a text file, numbers and values are formatted into human-readable ASCII characters: writing the integer `123456` with `fout << 123456;` writes **6 bytes** (`'1' '2' '3' '4' '5' '6'`). In a binary file, `fout.write(...)` copies the raw in-memory bit pattern directly: a 32-bit `int` always occupies **4 bytes** regardless of how many decimal digits it has (for `123456`, the verified sizes are `6` bytes in text mode vs. `4` bytes in binary mode). Binary mode also disables platform newline translation (such as `\n` $\leftrightarrow$ `\r\n` on Windows), ensuring every byte written is read back identically.

### 1.2 File open modes

Slide 5 lists six file open mode flags and the `close()` call (**S5**):

| Mode flag | Meaning on slide (S5) |
| --- | --- |
| `ios::in` | Open to read |
| `ios::out` | Open to write |
| `ios::binary` | Open a binary file (default: text) |
| `ios::ate` | Starting from the end of file ("at end") |
| `ios::app` | Open to append (write mode only) |
| `ios::trunc` | Delete the old file and overwrite |

When finished working with a file, close the stream with `f.close();` (**S5**).

> [!tip] Supplementary — combining mode flags and `ios::ate` vs. `ios::app`
> - **Bitwise OR (`|`)**: flags are bitmasks, so you combine them with `|`, e.g. `fout.open("data.bin", ios::out | ios::binary);` or `fstream fs("data.bin", ios::in | ios::out | ios::binary);`.
> - **`ios::ate` vs. `ios::app`**: `ios::ate` positions the cursor at the end of the file *immediately upon opening*, but you can still `seekp`/`seekg` elsewhere later. By contrast, `ios::app` forces **every** write operation to append at the current end of the file, regardless of prior `seekp` calls.
> - **Default truncation**: opening an `ofstream` with `ios::out` (the default) implicitly enables `ios::trunc` if `ios::in` and `ios::app` are not set — an existing file is erased unless you pass `ios::app` or `ios::in | ios::out`.

### 1.3 Stream status flags

Slide 6 summarizes the four member functions used to inspect the status of a file stream (**S6**):

- **`good()`**: checks whether the stream is ready for reading or writing (none of the error/EOF flags are set) (**S6**).
- **`bad()`**: turns on if a low-level reading or writing I/O failure occurred (**S6**).
- **`fail()`**: turns on on `bad()` errors *and* on format/logical errors — for example, expecting to read an integer when the next character in the stream is a letter (**S6**).
- **`eof()`**: turns on when the file cursor has attempted to read past the end of the file (**S6**).

> [!example] Supplementary — verifying `good()`, `fail()`, `bad()`, and `eof()` in C++17
> A verified C++17 trace illustrates two common behaviors:
>
> 1. Reading `"abc"` from a text file into `int v` via `fin >> v;` produces:
>    `good=0 fail=1 bad=0 eof=0` — `fail()` turns on because of the format mismatch, while `bad()` and `eof()` remain `0`.
> 2. After reading the exact 4 bytes of a 4-byte binary file into `int a`, `tellg()` is `4`, `good()` is `1`, and `eof()` is still `0`. Only after a **second** `fin.read(...)` attempts to read past byte 4 do `fail()` and `eof()` become `1` (`good=0 fail=1 eof=1`).
>
> Because `eof()` only triggers *after* a failed read at the end of the stream, always check the read operation itself (e.g. `while (fin.read(...))`) rather than `while (!fin.eof())`.

### 1.4 The get and put cursors

Every file stream tracks its current byte position with internal cursors (**S7**):

- In `ifstream`, the **get** cursor marks the position of the next element/byte to be read (**S7**).
- In `ofstream`, the **put** cursor marks the position where the next element/byte will be written (**S7**).

Four core cursor operations (**S7**):

- **`tellg()`**: returns the current position of the **get** cursor (**S7**).
- **`tellp()`**: returns the current position of the **put** cursor (**S7**).
- **`seekg(position)`**: moves the **get** cursor to an absolute `position` (**S7**).
- **`seekp(position)`**: moves the **put** cursor to an absolute `position` (**S7**).

For relative movement, `seekg` and `seekp` accept an `offset` and a `direction` (**S8**):

```cpp
seekg(offset, direction);
seekp(offset, direction);
```

This moves the cursor `offset` bytes relative to `direction`, where `direction` is one of three seek anchors (**S8**):

- **`ios::beg`**: from the beginning of the stream (**S8**).
- **`ios::cur`**: from the current cursor position (**S8**).
- **`ios::end`**: from the end of the stream (**S8**).

```mermaid
flowchart LR
    B["ios::beg (byte 0)"] -->|"seekg(+k, ios::beg)"| C["Current position (ios::cur)"]
    C -->|"seekg(+d, ios::cur)"| D["Further forward"]
    E["ios::end (file size N)"] -->|"seekg(-m, ios::end)"| D
```

> [!note] Supplementary — measuring file size and $O(1)$ record offsets
> Two idioms built from `seekg` and `tellg` appear constantly in binary file programming:
>
> 1. **Total file size in bytes**: open with `ios::binary | ios::ate` (or call `fin.seekg(0, ios::end);`) and read `streampos size = fin.tellg();`, then rewind with `fin.seekg(0, ios::beg);`.
> 2. **Random access into fixed-size records**: if a binary file stores a header of $H$ bytes followed by fixed-size records of $R$ bytes each (indexed $k = 0, 1, \dots$), record $k$ starts at byte offset:
>
> $$
> \text{offset}(k) = H + k \cdot R
> $$
>
> Jumping directly to record $k$ via `fin.seekg(H + k * R, ios::beg)` takes $O(1)$ cursor movement without scanning earlier records.

## 2. Binary files in C++

### 2.1 Opening, reading, and writing raw bytes

Opening a binary file uses the same stream classes as text files, adding the `ios::binary` mode flag (**S9**). Instead of formatted `<<` and `>>` operators, binary streams transfer raw memory blocks using (**S9**):

- **`write(mem_block, size)`**
- **`read(mem_block, size)`**

Here `mem_block` is a pointer to an array of bytes (`const char*` for `write`, `char*` for `read`), and `size` is the number of bytes to write or read (**S9**).

> [!tip] Supplementary — `reinterpret_cast` and `sizeof` vs. C-style casts and magic numbers
> Slide 10 uses the C-style cast `(char*)&n` and hardcoded `4` bytes for `int`. In modern C++17:
> - Prefer `reinterpret_cast<const char*>(&n)` for `write` and `reinterpret_cast<char*>(&n)` for `read` so the intent (treating an object's storage as raw bytes) is explicit and searchable.
> - Prefer `sizeof(n)` (or fixed-width types like `int32_t` from `<cstdint>`) over hardcoding `4` so the code never breaks if an integer type has a different size on another target architecture.
> - After `fin.read(...)`, `fin.gcount()` reports how many bytes were actually extracted by the last unformatted read.

### 2.2 Worked example: writing and reading an integer array

Slide 10 writes an integer count `n = 4` followed by the `n` elements of `int a[]{1, 2, 3, 4}` to `"Output.bin"` (**S10**):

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

Notice the two-part file format on Slide 10: first write the **length** `n` (4 bytes), then write the **`n` array elements** (`n * 4 = 16` bytes), so a later reader knows how much memory to allocate before reading the array (**S10**).

> [!example] Supplementary — byte-level layout of `Output.bin` and verified C++17 reader (S10)
> On a standard little-endian machine with 4-byte `int`, `Output.bin` is **20 bytes** long:
>
> ```text
> Byte offset:  00 01 02 03 | 04 05 06 07 | 08 09 0A 0B | 0C 0D 0E 0F | 10 11 12 13
> Hex bytes:    04 00 00 00 | 01 00 00 00 | 02 00 00 00 | 03 00 00 00 | 04 00 00 00
> Meaning:      n = 4       | a[0] = 1    | a[1] = 2    | a[2] = 3    | a[3] = 4
> ```
>
> Below is a verified C++17 reader that checks the file size with `ios::ate` + `tellg()`, rewinds with `seekg(0, ios::beg)`, reads `m`, allocates `new int[m]`, and reads all `m` elements:
>
> ```cpp
> #include <iostream>
> #include <fstream>
> using namespace std;
>
> int main() {
>     ifstream fin("Output.bin", ios::binary | ios::ate);
>     if (fin.is_open()) {
>         streampos totalBytes = fin.tellg();
>         fin.seekg(0, ios::beg);
>
>         int m = 0;
>         fin.read(reinterpret_cast<char*>(&m), sizeof(m));
>         int* b = new int[m];
>         fin.read(reinterpret_cast<char*>(b), m * sizeof(int));
>
>         cout << "file bytes=" << totalBytes << ", m=" << m << ", elements:";
>         for (int i = 0; i < m; ++i) cout << " " << b[i];
>         cout << "\n";
>         delete[] b;
>         fin.close();
>     }
>     return 0;
> }
> ```
>
> Verified output (`g++ -std=c++17`):
>
> ```text
> file bytes=20, m=4, elements: 1 2 3 4
> ```

## 3. In-lecture exercise and home reading

### 3.1 Shop inventory persistence exercise

Slide 11 poses the following design problem (**S11**):

> Organize the structure of a binary file to store $N$ items of the shop so that each time the application starts to run, it will load up the data from the file and store it when finishes running.

The item record definition on the slide is (**S11**):

```cpp
struct Item {
    int ID;
    char* sName;
    float price;
};
```

> [!warning] Supplementary — why `fout.write((char*)&item, sizeof(Item))` fails on Slide 11
> Look closely at `char* sName;` inside `struct Item` (**S11**). `sName` is a **pointer** (storing a RAM address, e.g. `0x55a1...`), **not** the characters of the item's name. If you run `fout.write(reinterpret_cast<char*>(&item), sizeof(Item))`:
> 1. You write the memory address stored in `sName` (plus struct alignment padding) to disk instead of the string characters.
> 2. When the program terminates and restarts later, that saved RAM address is invalid — loading it back into `sName` produces a **dangling pointer** and undefined behavior (crash or garbage).
>
> Therefore, whenever a `struct` contains a pointer (`char*`, `int*`, `std::string`), you **must serialize the pointed-to data explicitly**, or replace `char*` with a fixed-size character array `char sName[MAX_LEN]`.

> [!example]- Supplementary — two verified C++17 solutions for Slide 11 (variable-length vs. fixed-size)
> **Approach A — Variable-length (length-prefixed) serialization matching `char* sName` directly**
>
> File layout: `[int N]` followed by `N` variable-length records `[int ID][int len][len raw chars][float price]`.
>
> ```cpp
> #include <iostream>
> #include <fstream>
> #include <cstring>
> #include <iomanip>
> using namespace std;
>
> struct Item {
>     int ID;
>     char* sName;
>     float price;
> };
>
> void freeShop(Item* items, int n) {
>     if (!items) return;
>     for (int i = 0; i < n; ++i) delete[] items[i].sName;
>     delete[] items;
> }
>
> bool saveShop(const char* filename, const Item items[], int n) {
>     ofstream fout(filename, ios::binary | ios::trunc);
>     if (!fout.is_open()) return false;
>     fout.write(reinterpret_cast<const char*>(&n), sizeof(n));
>     for (int i = 0; i < n; ++i) {
>         fout.write(reinterpret_cast<const char*>(&items[i].ID), sizeof(items[i].ID));
>         int len = items[i].sName ? static_cast<int>(strlen(items[i].sName)) : 0;
>         fout.write(reinterpret_cast<const char*>(&len), sizeof(len));
>         if (len > 0) fout.write(items[i].sName, len);
>         fout.write(reinterpret_cast<const char*>(&items[i].price), sizeof(items[i].price));
>     }
>     fout.close();
>     return fout.good();
> }
>
> bool loadShop(const char* filename, Item*& items, int& n) {
>     ifstream fin(filename, ios::binary);
>     if (!fin.is_open()) return false;
>     if (!fin.read(reinterpret_cast<char*>(&n), sizeof(n)) || n < 0) {
>         fin.close();
>         return false;
>     }
>     items = new Item[n];
>     for (int i = 0; i < n; ++i) {
>         items[i].sName = nullptr;
>         if (!fin.read(reinterpret_cast<char*>(&items[i].ID), sizeof(items[i].ID))) {
>             freeShop(items, i + 1); items = nullptr; return false;
>         }
>         int len = 0;
>         if (!fin.read(reinterpret_cast<char*>(&len), sizeof(len)) || len < 0) {
>             freeShop(items, i + 1); items = nullptr; return false;
>         }
>         items[i].sName = new char[len + 1];
>         if (len > 0 && !fin.read(items[i].sName, len)) {
>             freeShop(items, i + 1); items = nullptr; return false;
>         }
>         items[i].sName[len] = '\0';
>         if (!fin.read(reinterpret_cast<char*>(&items[i].price), sizeof(items[i].price))) {
>             freeShop(items, i + 1); items = nullptr; return false;
>         }
>     }
>     fin.close();
>     return true;
> }
> ```
>
> Verified on 3 items (`101 "Espresso" 2.50`, `102 "Matcha Latte" 4.25`, `103 "Croissant" 3.00`): total binary file size is **69 bytes** ($4 + (4+4+8+4) + (4+4+12+4) + (4+4+9+4) = 69$), and `loadShop` reconstructs all 3 items cleanly.
>
> **Approach B — Fixed-size records (`char sName[32]`) enabling $O(1)$ `seekg`/`seekp` updates**
>
> If you bound names to at most 31 characters plus `'\0'`, every record has identical size (`4 + 32 + 4 = 40` bytes with no internal padding):
>
> ```cpp
> struct FixedItem {
>     int32_t ID;
>     char sName[32];
>     float price;
> };
>
> // Jump directly to item k (0-indexed) after a 4-byte count header:
> // streamoff offset = static_cast<streamoff>(sizeof(int32_t) + k * sizeof(FixedItem));
> // fs.seekg(offset, ios::beg);  // read record k
> // fs.seekp(offset, ios::beg);  // overwrite record k in place
> ```
>
> Verified with `g++ -std=c++17`: `sizeof(FixedItem) = 40`; seeking to index `k = 1` jumps directly to byte offset $4 + 1 \times 40 = 44$ and updates `"Gel Pen"`'s price from `0.90` to `1.25` in place without rewriting the rest of the file.

### 3.2 Home reading: BMP bitmap file format

Slide 12 assigns an independent reading and implementation task (**S12**):

- Read and understand the format of a **bitmap (BMP)** file using the document provided on Moodle and external online sources (**S12**).
- Implement a C++ program to **read and display a BMP file** (**S12**).

> [!note] Supplementary — binary structure of an uncompressed 24-bit BMP file (S12)
> A standard uncompressed 24-bit Windows BMP file is a classic exercise in binary file parsing because its headers use **exact byte offsets** that do not match natural C++ `struct` alignment:
>
> | Offset (bytes) | Size | Field | Description |
> | --- | --- | --- | --- |
> | `0` | 2 | `bfType` | Magic signature `'B'`, `'M'` (`0x42`, `0x4D`) |
> | `2` | 4 | `bfSize` | Total file size in bytes |
> | `10` | 4 | `bfOffBits` | Byte offset where pixel array begins (usually `54`) |
> | `14` | 4 | `biSize` | DIB header size (`40` for `BITMAPINFOHEADER`) |
> | `18` | 4 | `biWidth` | Image width in pixels (signed 32-bit int) |
> | `22` | 4 | `biHeight` | Image height in pixels (positive = bottom-up rows) |
> | `28` | 2 | `biBitCount` | Bits per pixel (e.g. `24` for BGR) |
>
> Because `bfType` (2 bytes at offset `0`) is immediately followed by `bfSize` (4 bytes at offset `2`), a naive C++ `struct` without packing inserts 2 padding bytes at offset `2` and misreads every subsequent field. Reading individual fields with `seekg` + `read` (or using a packed header) avoids alignment bugs:
>
> ```cpp
> ifstream fin("tiny.bmp", ios::binary);
> char sig[2]{};
> uint32_t fileSize = 0, dataOffset = 0;
> int32_t width = 0, height = 0;
> uint16_t bpp = 0;
> fin.read(sig, 2);
> fin.read(reinterpret_cast<char*>(&fileSize), 4);
> fin.seekg(10, ios::beg);
> fin.read(reinterpret_cast<char*>(&dataOffset), 4);
> fin.seekg(18, ios::beg);
> fin.read(reinterpret_cast<char*>(&width), 4);
> fin.read(reinterpret_cast<char*>(&height), 4);
> fin.seekg(28, ios::beg);
> fin.read(reinterpret_cast<char*>(&bpp), 2);
> ```
>
> Also remember BMP row padding: each 24-bit row has $3 \times \text{width}$ pixel bytes, padded with $0$–$3$ zero bytes so the row stride in bytes is a multiple of 4:
>
> $$
> \text{row\_stride} = \left\lfloor \frac{24 \cdot \text{width} + 31}{32} \right\rfloor \times 4
> $$
>
> Verified on a synthetic $2 \times 2$ 24-bit BMP: `row_stride = 8` bytes (6 pixel bytes + 2 padding bytes per row), total size $54 + 2 \times 8 = 70$ bytes, and the reader extracts `sig=BM, size=70, offset=54, dims=2x2, bpp=24`.

## 4. Supplementary — binary record packing and byte-offset simulation in Python

The runnable standard-library Python script below uses `struct` and `io.BytesIO` to verify three concepts from this lecture:

1. the exact 20-byte little-endian layout of `Output.bin` from Slide 10;
2. $O(1)$ random-access `seek` + in-place update on fixed-size 40-byte shop records (`<i32sf`);
3. exact 69-byte length-prefixed serialization for Slide 11's `Item` with variable-length names.

```python
import io
import struct

# 1. Simulate Slide 10 Output.bin: [int n][n ints]
n = 4
a = [1, 2, 3, 4]
buf_out = io.BytesIO()
buf_out.write(struct.pack("<i", n))
buf_out.write(struct.pack(f"<{n}i", *a))
raw_out = buf_out.getvalue()
print("Output.bin bytes:", len(raw_out), "| hex:", raw_out.hex(" "))

# Read back using seekg / tellg logic
buf_in = io.BytesIO(raw_out)
buf_in.seek(0, io.SEEK_END)
total_size = buf_in.tell()
buf_in.seek(0, io.SEEK_SET)
(m,) = struct.unpack("<i", buf_in.read(4))
vals = list(struct.unpack(f"<{m}i", buf_in.read(4 * m)))
print("Read Output.bin -> size:", total_size, "| m:", m, "| vals:", vals)

# 2. Fixed-size record layout: <i32sf (4 + 32 + 4 = 40 bytes)
REC_FMT = "<i32sf"
REC_SIZE = struct.calcsize(REC_FMT)
HEADER_SIZE = struct.calcsize("<i")
items = [
    (201, b"Notebook", 1.75),
    (202, b"Gel Pen", 0.90),
    (203, b"Backpack", 29.50),
]

store = io.BytesIO()
store.write(struct.pack("<i", len(items)))
for item_id, name_bytes, price in items:
    store.write(struct.pack(REC_FMT, item_id, name_bytes, price))

# Random-access seek to index 1 (offset = 4 + 1 * 40 = 44)
target_idx = 1
offset = HEADER_SIZE + target_idx * REC_SIZE
store.seek(offset, io.SEEK_SET)
rec_id, rec_name_raw, rec_price = struct.unpack(REC_FMT, store.read(REC_SIZE))
rec_name = rec_name_raw.split(b"\x00", 1)[0].decode("ascii")
print(f"Seek idx={target_idx} @ offset={offset}: ID={rec_id}, name={rec_name}, price={rec_price:.2f}")

# In-place update at the same byte offset (seekp + write)
store.seek(offset, io.SEEK_SET)
store.write(struct.pack(REC_FMT, rec_id, rec_name.encode("ascii"), 1.25))
store.seek(offset, io.SEEK_SET)
u_id, u_name_raw, u_price = struct.unpack(REC_FMT, store.read(REC_SIZE))
u_name = u_name_raw.split(b"\x00", 1)[0].decode("ascii")
print(f"After in-place update @ offset={offset}: ID={u_id}, name={u_name}, price={u_price:.2f}")

# 3. Variable-length length-prefixed serialization for char* sName (Slide 11)
var_items = [(101, "Espresso", 2.50), (102, "Matcha Latte", 4.25), (103, "Croissant", 3.00)]
vbuf = io.BytesIO()
vbuf.write(struct.pack("<i", len(var_items)))
for item_id, name, price in var_items:
    nb = name.encode("utf-8")
    vbuf.write(struct.pack("<ii", item_id, len(nb)))
    vbuf.write(nb)
    vbuf.write(struct.pack("<f", price))
print("Var-length shop bytes:", len(vbuf.getvalue()))
# Output.bin bytes: 20 | hex: 04 00 00 00 01 00 00 00 02 00 00 00 03 00 00 00 04 00 00 00
# Read Output.bin -> size: 20 | m: 4 | vals: [1, 2, 3, 4]
# Seek idx=1 @ offset=44: ID=202, name=Gel Pen, price=0.90
# After in-place update @ offset=44: ID=202, name=Gel Pen, price=1.25
# Var-length shop bytes: 69
```

## Common misconceptions and important distinctions

- **`ios::binary` is a mode flag, not a separate stream class.** You still use `ifstream`, `ofstream`, or `fstream`, passing `ios::binary` (combined with `|` when needed) and calling `read()`/`write()` instead of `>>`/`<<` (S4–S5, S9).
- **Never dump `sizeof(Item)` when `Item` contains a pointer (`char* sName`).** Writing raw struct bytes saves a RAM address rather than the characters, breaking completely when the program restarts; serialize a length prefix + characters or use a fixed-size `char` array instead (S11).
- **`eof()` does not turn `true` when you reach the last byte — only after a read tries to go past it.** Loop on the read call itself (`while (fin.read(...))`) rather than `while (!fin.eof())` to avoid processing the final record twice (S6).
- **`ios::ate` vs. `ios::app`.** Both start at the end of the file on open, but `ios::ate` lets you `seekp` anywhere afterward, whereas `ios::app` forces every write to append at EOF (S5).
- **`bad()` vs. `fail()`.** `bad()` indicates a hardware/stream I/O error; `fail()` covers both `bad()` and format/extraction failures such as reading letters when an integer is expected (S6).
- **Avoid hardcoding `4` for `sizeof(int)` and avoid unpadded struct dumps for external binary formats.** Prefer `sizeof(...)` or fixed-width `<cstdint>` types, and note that formats like BMP have packed/unaligned headers where normal C++ struct padding breaks offsets (S10, S12).

## Summary

- C++ file I/O uses `ifstream` (default `ios::in`), `ofstream` (default `ios::out`), and `fstream` (read/write), opened with `open(filename, mode)` and closed with `close()` (S3–S5).
- Six open mode flags control stream behavior: `ios::in`, `ios::out`, `ios::binary`, `ios::ate`, `ios::app`, and `ios::trunc` (S5).
- Stream status is checked via `good()`, `bad()`, `fail()`, and `eof()` (S6).
- `tellg()`/`tellp()` query and `seekg()`/`seekp()` move the **get** and **put** cursors absolutely or by `(offset, direction)` relative to `ios::beg`, `ios::cur`, or `ios::end` (S7–S8).
- Binary files are opened with `ios::binary` and transferred byte-for-byte with `write(mem_block, size)` and `read(mem_block, size)` (S9).
- Array serialization writes the count `n` before the `n` elements (S10); structs containing `char*` pointers require explicit string serialization rather than raw `sizeof(struct)` writes (S11); and parsing real-world binary formats such as BMP applies these cursor and byte-reading primitives directly (S12).

## Review questions

1. Which header must be included to use `ifstream`, `ofstream`, and `fstream`, and what are the default modes of `ifstream` and `ofstream`?
2. Explain the difference between `ios::ate` and `ios::app`, and between `ios::app` and `ios::trunc`.
3. Suppose a text file contains `"hello"` and your program executes `int x; fin >> x;`. Which stream status flags (`good()`, `bad()`, `fail()`, `eof()`) are `true` and which are `false`?
4. Write a two-line C++ snippet using `seekg` and `tellg` to measure the size in bytes of an already-opened binary `ifstream fin`, and then rewind to the start of the file.
5. What are the two arguments to `write(mem_block, size)` and `read(mem_block, size)`?
6. In Slide 10's `Output.bin` example (`int n = 4; int a[]{1, 2, 3, 4};`), why does the program write `n` before writing `a`, and how many bytes is `Output.bin` in total (assuming 4-byte `int`)?
7. Why is `fout.write((char*)&item, sizeof(Item))` incorrect for Slide 11's `struct Item { int ID; char* sName; float price; };`? Give two valid ways to fix the binary file design.
8. If a binary file begins with a 4-byte item count followed by fixed-size 40-byte `FixedItem` records, what byte offset do you pass to `seekg(..., ios::beg)` to read record index `k = 5` directly?

> [!question]- Short answers
> 1. `<fstream>`; `ifstream` defaults to `ios::in` (read) and `ofstream` defaults to `ios::out` (write) (S3–S4).
> 2. `ios::ate` positions the cursor at EOF upon opening but allows seeking elsewhere later, whereas `ios::app` forces all writes to append at EOF; `ios::trunc` erases an existing file and overwrites from byte 0 (S5).
> 3. `fail()` is `true`; `good()`, `bad()`, and `eof()` are `false` (S6).
> 4. `fin.seekg(0, ios::end); streampos size = fin.tellg(); fin.seekg(0, ios::beg);` (S7–S8).
> 5. `mem_block` is a pointer to a byte buffer (`const char*` for `write`, `char*` for `read`), and `size` is the number of bytes to transfer (S9).
> 6. Writing `n` first tells the reader how many elements follow so it can allocate the right array size; total size is $4 + 4 \times 4 = 20$ bytes (S10).
> 7. Because `sName` is a pointer (RAM address), not the character array itself — saving it writes an address that becomes invalid on the next run. Fix it by either (a) length-prefixed serialization `[ID][len][chars][price]` or (b) replacing `char* sName` with a fixed buffer `char sName[32]` (S11).
> 8. $\text{offset}(5) = 4 + 5 \times 40 = 204$ bytes from `ios::beg` (S8, S11).

## References

- Lecture slides: `CS160_Week10a.pdf` (*Week 10a: Binary File*, slides 1–12), CS160 Introduction to Computer Science (private course material, not published).
- CS160 syllabus: `APCS_CS160_Course syllabus_2025.pdf`, §5 Teaching Plan and §7 Textbooks (private course document).
- Stephen Prata, *C++ Primer Plus*, SAMS — chapter on Input, Output, and Files.
- Walter Savitch, *Absolute C++*, 6th ed., Addison-Wesley — chapter on File I/O.

Previous: [[Courses/CS160/Lecture-9-Stack-and-Queue|Lecture 9]] · Course: [[Courses/CS160/index|CS160]]
