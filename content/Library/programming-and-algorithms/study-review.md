---
title: Exam Preparation
note_id: programming-and-algorithms-study-review
lang: en
type: article
sources:
  - Lecture notes of this site (see links below)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - programming-and-algorithms
  - exam-prep
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!warning] Study material only
> This page collects the **Exam focus** boxes of the Programming & Algorithmic Thinking notes into checklists, practice questions and a list of easily confused ideas. It contains no exam dates, formats, grading or real exam content. The exam is written on paper, so the practice is hand tracing, short answers and small pieces of code.

## How to use this page

1. Read the notes in the [[Library/programming-and-algorithms/index|reading order]]. Each note ends with an **Exam focus** box; this page gathers them.
2. For each part, tick the checklist **without** opening the notes. Anything you cannot explain in one or two sentences, go back to the linked note.
3. Do the practice questions on paper, with a trace table where there is a loop or a pointer, then open the collapsed answers. Every code answer was compiled and run.
4. Finish with the **Easily confused pairs** table near the end: many paper-exam questions test exactly one of these distinctions.

## Part I — Computers, programs, types and formatted output

Notes: [[Library/programming-and-algorithms/problem-solving-and-algorithms|Lecture 1.1]] · [[Library/programming-and-algorithms/programming-concepts-and-data-representation|Lecture 1.2]] · [[Library/programming-and-algorithms/cpp-overview-and-basics|Lecture 1.3]] · [[Library/programming-and-algorithms/io-formatting-and-text-files|Lecture 2.1]] · [[Library/programming-and-algorithms/values-types-and-representation|Topic 1]]

**Checklist**

- [ ] Define computer, hardware, software, system vs application software; say which memories are volatile (RAM, cache) and which are not (ROM); explain virtual memory.
- [ ] Convert bits, bytes and KB/MB/GB; read an 8-bit binary number; know the ASCII codes of space (32), `A` (65), `a` (97).
- [ ] Explain machine code, pseudo-code and source code; the edit → compile → run → debug cycle; the properties of an algorithm; order $O(1)$ … $O(n!)$.
- [ ] Evaluate expressions by hand: integer division, `%`, `x++` vs `++x`, compound assignment, precedence; spot invalid variable names.
- [ ] Know the sizes and ranges of the basic types; signed overflow is undefined, unsigned wraps around; `-1 < 1u` is false.
- [ ] Explain why `0.1 + 0.2 != 0.3` and compare floating-point numbers with a tolerance.
- [ ] Predict formatted output: default 6 significant digits, `setprecision` with and without `fixed`, `setw` applies to the next item only.
- [ ] Write and read a text file: include, declare, `open`, check, use, `close`; `open` erases the file unless `ios::app`.

**Practice questions**

1. Give the values of `7 / 2`, `7 % 2`, `7.0 / 2`, and `b` after `double b = 7 / 2;`.
2. After `int x = 5; int y = x++ + 2;`, what are `x` and `y`? And after `int u = 5; int v = ++u + 2;`?
3. What does `cout << fixed << setprecision(2) << setw(8) << 3.14159 << "|" << 2.5 << "|";` print? Show the spaces.
4. Why does `-1 < 1u` evaluate to `false`?
5. Which of these are invalid variable names, and why: `total2`, `2total`, `my-sum`, `_count`, `int`?

> [!example]- Answers
> 1. `3`, `1`, `3.5`, `3`. `7 / 2` is integer division of two `int`s, done **before** the result is stored in `b`, so `b` becomes `3.0` (printed `3`).
> 2. `x` is `6`, `y` is `7`: `x++` gives the old value 5, then increments. `u` is `6`, `v` is `8`: `++u` increments first.
> 3. `    3.14|2.50|`: four spaces then `3.14` fill the width of 8. `setw` affects only `3.14`; `fixed` and `setprecision(2)` stay, so `2.5` prints as `2.50` with no padding.
> 4. When an `int` meets an `unsigned` in a comparison, the `int` is converted to unsigned; `-1` becomes the largest unsigned value, which is not less than 1.
> 5. `2total` (starts with a digit), `my-sum` (`-` is not allowed), `int` (a keyword). `total2` and `_count` are valid.

## Part II — Decisions, loops and invariants

Notes: [[Library/programming-and-algorithms/conditional-statements|Lecture 3.1]] · [[Library/programming-and-algorithms/repetition-and-loops|Lecture 3.2]] · [[Library/programming-and-algorithms/decisions-and-boolean-logic|Topic 2]] · [[Library/programming-and-algorithms/repeated-computation-and-invariants|Topic 3]]

**Checklist**

- [ ] Trace `if`/`else` chains: the dangling `else` belongs to the **nearest** `if`; a `;` right after `if (…)` ends the `if`.
- [ ] Trace a `switch` with and without `break` (fall-through); `switch` tests integers and characters only; convert `switch` ↔ `else if`.
- [ ] Compute tiered amounts (electricity, tax): each rate applies only to its slice.
- [ ] Precedence: `!` before arithmetic before comparisons before `&&` before `||`; short-circuit guards such as `n != 0 && total / n > 2`; `if (x = 0)` is an assignment.
- [ ] Use truth tables and De Morgan's law to prove or disprove that two conditions are equal; test the value exactly at a threshold.
- [ ] Trace loops with a table (one row per condition check); `while` vs `do … while`; convert `for` ↔ `while`; off-by-one (`<` vs `<=`); infinite loops.
- [ ] Digit loops (`% 10`, `/ 10`); initialize min/max with the first value.
- [ ] State a loop invariant and its three proof steps (initialization, maintenance, termination); give a variant for termination.
- [ ] Count iterations of nested loops: square $n^2$, triangular $n(n+1)/2$.

**Practice questions**

1. With `int z = 5;`, what does this print?
   ```cpp
   if (z > 10)
     if (z > 20) cout << "A";
   else cout << "B";
   ```
2. What does this print?
   ```cpp
   int k = 2;
   switch (k) { case 1: cout << "1"; case 2: cout << "2"; case 3: cout << "3"; break; default: cout << "D"; }
   ```
3. In `for (int i = 0; i <= 10; i += 3)`, how many times does the body run, and how many times is the condition checked?
4. Find values of `a`, `b`, `c` for which `a || b && c` and `(a || b) && c` differ.
5. Rewrite `!(x > 0 && y > 0)` without `!`.
6. Why does `for (unsigned i = 3; i >= 0; --i)` never stop?
7. State an invariant for `int s = 0; for (int i = 0; i < n; ++i) s += a[i];`.

> [!example]- Answers
> 1. Nothing. Despite the indentation, the `else` belongs to the inner `if (z > 20)`; the outer condition `z > 10` is false, so neither branch runs.
> 2. `23`. Execution starts at `case 2`, falls through into `case 3` (no `break`), then stops at `break`.
> 3. The body runs 4 times (i = 0, 3, 6, 9); the condition is checked 5 times (the fifth check, with i = 12, fails).
> 4. `a = true`, `c = false` (any `b`): `a || (b && c)` is true, `(a || b) && c` is false. `&&` binds tighter than `||`.
> 5. `x <= 0 || y <= 0` (De Morgan: "not (A and B)" is "not A or not B").
> 6. An unsigned value is never negative: after `i = 0`, `--i` wraps around to the largest unsigned value, and `i >= 0` stays true.
> 7. Before each check of `i < n`, `s` equals `a[0] + … + a[i-1]` (the sum of the first `i` elements). At the end `i == n`, so `s` is the sum of all `n` elements.

## Part III — Functions, strings, arrays and structs

Notes: [[Library/programming-and-algorithms/functions-and-strings|Lecture 4]] · [[Library/programming-and-algorithms/arrays-and-structs|Lecture 5]] · [[Library/programming-and-algorithms/arrays-and-indexed-data|Topic 4]] · [[Library/programming-and-algorithms/strings-functions-and-contracts|Topic 5]]

**Checklist**

- [ ] Trace call by value vs call by reference; a local variable with the same name as one in `main` is a different variable; `f(5)` is not allowed for `void f(int& x)`.
- [ ] Prototype vs implementation: the prototype ends with `;` and comes before the first call.
- [ ] C-strings: `char s[N]` holds at most N − 1 characters; `cin >>` stops at whitespace, `cin.get(s, n)` leaves the `'\n'`; use `strcmp` (0 = equal) and `strcpy`, not `==` and `=`.
- [ ] `std::string`: `find` returns `npos` when absent; `substr(pos, count)`; `>>` vs `getline` and the leftover newline; `size()` counts bytes.
- [ ] Write a function contract (precondition, postcondition, behaviour on invalid input); choose by value, `T&` or `const T&`.
- [ ] Arrays: indices 0 … size − 1; initialization rules; passing an array (no `&`, pass the count); `sizeof` of an array parameter is the size of a pointer.
- [ ] Insert and delete by shifting (loop direction), linear search, lower-bound binary search (sorted array, about $\log_2 n$ steps), compaction.
- [ ] 2D arrays: `a[i][j]` is row i, column j; diagonal `a[i][i]`, anti-diagonal `a[i][n-1-i]`; row-major order.
- [ ] Structs: `;` after `}`, access with `.`, initialization in member order, array of structs `shop[i].price`.

**Practice questions**

1. What does this print?
   ```cpp
   void f(int a, int& b) { a = a + 1; b = b + a; }
   int main() { int x = 1, y = 2; f(x, y); cout << x << " " << y; }
   ```
2. How many characters can `char s[5]` hold as a C-string? How many bytes does `"hello"` need?
3. What does `int a[5] = {3, 7};` contain?
4. To insert a value at index 2 of an array holding `size` elements, in which direction must the shifting loop run, and why?
5. Trace lower-bound binary search (`lo = 0, hi = n`, `while (lo < hi)`, `mid = (lo + hi) / 2`, `if (a[mid] < target) lo = mid + 1; else hi = mid;`) on `a = [2, 4, 4, 4, 9]`, `target = 4`.
6. Why does `void printLen(int a[]) { cout << sizeof(a); }` print `8` on a 64-bit system, whatever array is passed?
7. Why must `p` be checked against `npos` before `s.substr(p + 1)` in `auto p = s.find(':');`?

> [!example]- Answers
> 1. `1 4`. `a` is a copy of `x` (becomes 2, `x` stays 1); `b` **is** `y`, so `y` becomes 2 + 2 = 4.
> 2. 4 characters (one byte is needed for `'\0'`); `"hello"` needs 6 bytes.
> 3. `3 7 0 0 0`: the missing initializers are filled with 0.
> 4. From the end towards index 2 (`for (i = size; i > 2; --i) a[i] = a[i-1];`). Shifting from the front would copy `a[2]` over `a[3]` before `a[3]` was moved, overwriting it.
> 5. `lo=0, hi=5, mid=2`: `a[2]=4` is not `< 4` → `hi=2`. `mid=1`: `a[1]=4` → `hi=1`. `mid=0`: `a[0]=2 < 4` → `lo=1`. Stop at `lo == hi == 1`, the index of the first `4`.
> 6. An array parameter is really a pointer (`int* a`), so `sizeof(a)` is the size of a pointer, not of the array.
> 7. If `':'` is missing, `p` is `npos` (the largest `size_t`), and `p + 1` wraps around to 0, so `substr(p + 1)` silently returns the whole string instead of reporting an error.

## Part IV — Pointers, dynamic memory and linked lists

Notes: [[Library/programming-and-algorithms/pointers-and-dynamic-memory|Lecture 7.1]] · [[Library/programming-and-algorithms/dynamic-arrays-and-singly-linked-lists|Lecture 7.2]] · [[Library/programming-and-algorithms/linked-lists-doubly-and-circular|Lecture 8]] · [[Library/programming-and-algorithms/pointers-dynamic-arrays-and-ownership|Topic 6]] · [[Library/programming-and-algorithms/linked-lists-and-invariants|Topic 7]]

**Checklist**

- [ ] Trace pointer code with a diagram: `&x`, `*p`, assignment through `*p`; the type of each name in `int* p1, p2;`.
- [ ] `delete p;` frees the memory but does not change `p`; set `p = nullptr;`. `new`/`delete` vs `new[]`/`delete[]`.
- [ ] Pointer by value vs by reference (`int*` vs `int*&`); `(*p).x` = `p->x`; `*p.x` is wrong.
- [ ] `a[i]` equals `*(a + i)`; memory leak; dangling pointer; double delete; the causes of a segmentation fault.
- [ ] `new char[strlen(s) + 1]`: the `+ 1` is for `'\0'`; free inner allocations before outer ones.
- [ ] Grow a dynamic array by copying in the safe order: allocate, copy, `delete[]` the old block, then update the pointer and capacity.
- [ ] Owner vs borrower; why `vector` and `unique_ptr` prevent leaks; pointers into a `vector` become invalid after it grows.
- [ ] Linked lists: traverse with `cur`, never with `pHead`; insert at the front (`p->pNext = pHead; pHead = p;`); insert after a node (link the new node first); erase including the head (`Node*&`); erase all matches; reverse in place.
- [ ] Compare singly, ordered, doubly and circular lists; array vs list trade-offs.

**Practice questions**

1. In `int* p1, p2;`, what is the type of `p2`?
2. After `int x = 10, y = 20; int* p = &x; *p = 15; p = &y; *p += 1;`, what are `x` and `y`?
3. After `int* p = new int[3]{10, 20, 30}; int* q = p; delete[] p; p = nullptr;`, may you read `*q`?
4. In `insertAfter(Node* p, Node* x)`, what goes wrong if you write `p->next = x;` before `x->next = p->next;`?
5. Deleting every `2` from `[2, 2, 3, 2]`, why does always moving `cur = cur->next` after an erase miss a `2`?
6. A dynamic array starts with capacity 1 and doubles when full. After appending 5 values, what is the capacity, and how many element copies did the growth steps make?
7. Why does a function that may change the head of a list take `Node*& pHead` instead of `Node* pHead`?

> [!example]- Answers
> 1. `int`. The `*` belongs to `p1` only; write `int* p1; int* p2;` or `int *p1, *p2;`.
> 2. `x = 15`, `y = 21`. The first `*p` writes to `x`; after `p = &y`, `*p += 1` changes `y`.
> 3. No. `p = nullptr` clears only `p`; `q` still holds the address of freed memory (a dangling pointer), and reading `*q` is undefined behaviour.
> 4. `p->next = x` overwrites the only link to the old successor; then `x->next = p->next` sets `x->next = x`, a self-loop, and the rest of the list is lost.
> 5. After erasing, the next node has already moved into the place being checked; advancing again skips it. Advance only when nothing was erased.
> 6. Capacity 8. Growth happens at the 2nd append (copy 1), the 3rd (copy 2) and the 5th (copy 4): 1 + 2 + 4 = 7 copies.
> 7. Inserting at the front or erasing the first node changes the caller's head pointer; only a reference lets the function change the caller's variable.

## Part V — Text files, stacks, queues and binary files

Notes: [[Library/programming-and-algorithms/text-files-and-robust-input|Topic 8]] · [[Library/programming-and-algorithms/stack-and-queue|Lecture 9]] · [[Library/programming-and-algorithms/stacks-and-queues|Topic 9]] · [[Library/programming-and-algorithms/binary-files|Lecture 10]] · [[Library/programming-and-algorithms/binary-files-and-portable-formats|Topic 10]]

**Checklist**

- [ ] Read lines with `while (getline(in, line))`; explain why `while (!in.eof())` processes an extra record; stream states goodbit, eofbit, failbit, badbit.
- [ ] Mixing `>>` and `getline`: the leftover newline gives an empty line; `>>` accepts a prefix (`87junk` reads 87).
- [ ] Validate every line first, then commit; truncate vs `ios::app`; check the stream after writing.
- [ ] LIFO vs FIFO; trace push/pop and enqueue/dequeue; stack at the head, queue enqueue at the rear and dequeue at the front.
- [ ] Write `push`, `pop`, `enqueue`, `dequeue` with a linked list (empty cases; reset the rear when the last node leaves) and with a bounded array (full and empty checks first).
- [ ] Circular queue: next slot `(front + size) % cap`; bracket matching with a stack; `std::stack::pop` returns nothing.
- [ ] Text vs binary files; the open modes; `read`/`write` with `(char*)&n` and `sizeof`; `seekg`/`tellg` (get, reading) vs `seekp`/`tellp` (put, writing).
- [ ] Compute byte offsets of fixed-size records; never write a pointer member to a file.
- [ ] Little-endian encoding by hand; SCOR sizes (header 9, record 6); varints; validation order; external merge.

**Practice questions**

1. What does `istringstream in("A\nB"); while (getline(in, line)) cout << line << ":" << in.eof() << " ";` print?
2. Starting from an empty stack: push 1, push 2, pop, push 3, pop, pop. What is popped, in order?
3. Starting from an empty queue: enqueue 1, 2, 3, dequeue, enqueue 4, dequeue. What is dequeued, and what remains?
4. A circular queue with capacity 5 has `front = 3`, `size = 4`. At which index does the next value go? What happens on the push after that?
5. Check `([)]` with a stack. Where does it fail?
6. A binary file holds records of 12 bytes each, with no header. Where does record 3 (counting from 0) start, and how big is a file of 5 records?
7. Write 300 as a 4-byte little-endian integer, and as a varint.
8. Why does `out.write((char*)&r, sizeof(r))` not save the text of `struct Record { int id; std::string name; };`?

> [!example]- Answers
> 1. `A:0 B:1 `. The second `getline` reads `B` and reaches the end of the input at the same time (no `\n` after `B`); the read still succeeded, so `B` must be kept.
> 2. 2, 3, 1. The stack is then empty.
> 3. Dequeued 1, then 2; the queue holds 3, 4 (3 at the front).
> 4. `(3 + 4) % 5 = 2`. After that push `size == 5 == capacity`, so the next push fails and returns `false` without changing anything.
> 5. `(` push, `[` push, `)` arrives while the top is `[`: mismatch at the third character (index 2).
> 6. Record 3 starts at byte 3 × 12 = 36; 5 records take 60 bytes.
> 7. `2C 01 00 00` (300 = 0x012C, least significant byte first); varint `AC 02` (low 7 bits 44 with the continue bit gives 0xAC, then 2).
> 8. A `std::string` object stores only bookkeeping (a pointer to the characters and a size); the text lives elsewhere. Writing the object's bytes saves an address that means nothing later. Save the length, then the characters.

## Easily confused pairs

| Pair | The difference | Note |
| --- | --- | --- |
| `=` vs `==` | assignment vs comparison; `if (x = 0)` assigns and is false | [[Library/programming-and-algorithms/cpp-overview-and-basics\|1.3]], [[Library/programming-and-algorithms/decisions-and-boolean-logic\|T2]] |
| `7 / 2` vs `7.0 / 2` | integer division (3) vs real division (3.5) | [[Library/programming-and-algorithms/cpp-overview-and-basics\|1.3]], [[Library/programming-and-algorithms/values-types-and-representation\|T1]] |
| `x++` vs `++x` | use then increment vs increment then use | [[Library/programming-and-algorithms/cpp-overview-and-basics\|1.3]] |
| `setprecision` with vs without `fixed` | digits after the point vs significant digits | [[Library/programming-and-algorithms/io-formatting-and-text-files\|2.1]] |
| `setw` vs `setprecision` | next item only vs stays in effect | [[Library/programming-and-algorithms/io-formatting-and-text-files\|2.1]] |
| signed vs unsigned overflow | undefined behaviour vs wrap-around | [[Library/programming-and-algorithms/values-types-and-representation\|T1]] |
| `switch` with vs without `break` | stop vs fall through to the next case | [[Library/programming-and-algorithms/conditional-statements\|3.1]] |
| `while` vs `do … while` | 0 or more runs vs at least one run | [[Library/programming-and-algorithms/repetition-and-loops\|3.2]] |
| `i < n` vs `i <= n` (from 0) | n runs vs n + 1 runs | [[Library/programming-and-algorithms/repetition-and-loops\|3.2]] |
| invariant vs variant | what stays true vs what decreases to stop the loop | [[Library/programming-and-algorithms/repeated-computation-and-invariants\|T3]] |
| by value vs by reference | a copy vs the caller's own variable | [[Library/programming-and-algorithms/functions-and-strings\|4]], [[Library/programming-and-algorithms/strings-functions-and-contracts\|T5]] |
| `cin >>` vs `getline` / `cin.get` | stops at whitespace vs reads a whole line | [[Library/programming-and-algorithms/functions-and-strings\|4]], [[Library/programming-and-algorithms/strings-functions-and-contracts\|T5]] |
| `strcmp` vs `==` on C-strings | compares characters vs compares addresses | [[Library/programming-and-algorithms/functions-and-strings\|4]] |
| size vs capacity | elements in use vs slots allocated | [[Library/programming-and-algorithms/arrays-and-indexed-data\|T4]], [[Library/programming-and-algorithms/pointers-dynamic-arrays-and-ownership\|T6]] |
| linear vs binary search | any array, n steps vs sorted array, about $\log_2 n$ steps | [[Library/programming-and-algorithms/arrays-and-structs\|5]], [[Library/programming-and-algorithms/arrays-and-indexed-data\|T4]] |
| `.` vs `->` | object on the left vs pointer on the left | [[Library/programming-and-algorithms/pointers-and-dynamic-memory\|7.1]] |
| `delete` vs `delete[]` | after `new` vs after `new[]` | [[Library/programming-and-algorithms/pointers-and-dynamic-memory\|7.1]], [[Library/programming-and-algorithms/pointers-dynamic-arrays-and-ownership\|T6]] |
| leak vs dangling pointer | memory nobody can free vs a pointer to freed memory | [[Library/programming-and-algorithms/pointers-dynamic-arrays-and-ownership\|T6]] |
| `Node*` vs `Node*&` parameter | cannot vs can change the caller's pointer | [[Library/programming-and-algorithms/dynamic-arrays-and-singly-linked-lists\|7.2]], [[Library/programming-and-algorithms/linked-lists-and-invariants\|T7]] |
| array vs linked list | direct access, fixed slots vs sequential access, grows node by node | [[Library/programming-and-algorithms/dynamic-arrays-and-singly-linked-lists\|7.2]], [[Library/programming-and-algorithms/linked-lists-and-invariants\|T7]] |
| singly vs doubly vs circular | one link, ends at `nullptr` vs two links vs last node points to the first | [[Library/programming-and-algorithms/linked-lists-doubly-and-circular\|8]] |
| stack vs queue | LIFO, one end vs FIFO, two ends | [[Library/programming-and-algorithms/stack-and-queue\|9]], [[Library/programming-and-algorithms/stacks-and-queues\|T9]] |
| `eof()` loop vs `getline` loop | tests before reading (extra record) vs tests the read itself | [[Library/programming-and-algorithms/text-files-and-robust-input\|T8]] |
| `ios::trunc` vs `ios::app` | erase the file vs add at the end | [[Library/programming-and-algorithms/io-formatting-and-text-files\|2.1]], [[Library/programming-and-algorithms/binary-files\|10]] |
| text vs binary file | characters with `<<`/`>>` vs raw bytes with `write`/`read` | [[Library/programming-and-algorithms/binary-files\|10]] |
| `seekg`/`tellg` vs `seekp`/`tellp` | reading (get) vs writing (put) position | [[Library/programming-and-algorithms/binary-files\|10]] |
| little- vs big-endian | least significant byte first vs most significant byte first | [[Library/programming-and-algorithms/binary-files-and-portable-formats\|T10]] |

## Quick reference

| Topic | Rule |
| --- | --- |
| Loop counts | `for (i = 0; i < n; ++i)` runs n times; nested square loop $n^2$; triangular $n(n+1)/2$ |
| Lower bound | `while (lo < hi)`: if `a[mid] < target` then `lo = mid + 1`, else `hi = mid` |
| 2D array | `a[r][c]` lies at position `r * C + c` in row-major order (C columns) |
| Pointers | `a[i] == *(a + i)`; `p->x == (*p).x` |
| Dynamic array | doubling: copies 1 + 2 + 4 + … stay below twice the number of appends |
| Circular queue | next slot `(front + size) % capacity` |
| Fixed records | record k at `header + k * recordSize`; file size `header + n * recordSize` |
| Little-endian | byte i of x is $\lfloor x / 256^i \rfloor \bmod 256$ |

Back to [[Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]].
