---
title: "CS160 — Exam Preparation"
note_id: cs160-exam-preparation
lang: en
type: exam-prep
course: CS160
semester: 2026-2027-HK1
sources:
  - "Lecture notes of this site (see links below)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs160, exam-prep]
publish: true
---

> [!warning] Study material only
> This page covers all 24 CS160 lecture notes across both the foundational Week series (`Lecture 1.1`–`Lecture 10`) and the updated C++ Topic series (`Topic 1`–`Topic 10`). It contains study checklists, practice questions, and reference formulas only — not exam dates, formats, grading, or confidential exam content.

## How to use this page

For each syllabus area, test yourself against the checklist without opening the notes, then work through the practice questions on paper before checking the collapsed answers. Follow the links to the individual lecture notes for step-by-step traces and verified C++17 / Python code.

## Part I — Foundations, Types, Representation, and Basic I/O

Notes: [[Courses/CS160/Lecture-1-1-Problem-Solving-and-Algorithms|Lecture 1.1]] · [[Courses/CS160/Lecture-1-2-Programming-Concepts-and-Data-Representation|Lecture 1.2]] · [[Courses/CS160/Lecture-1-3-Cpp-Overview-and-Basics|Lecture 1.3]] · [[Courses/CS160/Lecture-1-4-Floating-Point-IEEE754|Lecture 1.4]] · [[Courses/CS160/Lecture-2-1-IO-Formatting-and-Text-Files|Lecture 2.1]] · [[Courses/CS160/Topic-1-Values-Types-and-Representation|Topic 1]]

**Checklist**

- [ ] Distinguish hardware, system/application software, primary memory (RAM/cache/virtual memory/ROM), and secondary storage; convert bit/byte units and ASCII codes.
- [ ] Trace the Edit–Compile–Run–Debug cycle, Turing-machine/algorithm properties, flowcharts, and Big-O complexity classes ($O(1)$ to $O(n!)$).
- [ ] Choose C++ integer and floating-point types by range and precision; explain signed overflow (UB), unsigned wraparound, integer division truncation, and `double` precision loss at $2^{53}$.
- [ ] Decode and encode **IEEE 754** single/double floating-point numbers (`(-1)^s M 2^E`, normalized vs. denormalized, `inf`, `NaN`, round-to-even).
- [ ] Use standard streams (`cin`, `cout`, `cerr`), `<iomanip>` (`setw`, `setprecision`, `fixed`, `left`/`right`), and basic `<fstream>` operations (`open`, `ios::app`, `close`).

**Practice questions**

1. Why does `double x = 9007199254740992.0; (x + 1.0 == x)` evaluate to `true` in IEEE 754 `double`?
2. Encode the decimal value $5.75$ into IEEE 754 single precision (`32`-bit: 1 sign bit, 8-bit biased exponent with $\text{Bias} = 127$, 23-bit fraction).
3. What is the difference between `int a = 7 / 2;` and `double b = 7 / 2;` vs. `double c = 7.0 / 2;`?

> [!example]- Answers
> 1. IEEE 754 `double` has $53$ bits of significand precision ($1$ implicit + $52$ fraction bits). At $2^{53}$, $\text{ulp}(2^{53}) = 2$, so $2^{53} + 1$ falls halfway between $2^{53}$ and $2^{53} + 2$ and rounds to even ($2^{53}$).
> 2. $5.75 = 101.11_2 = 1.0111_2 \times 2^2$: sign $s = 0$, $E = 2 \implies \text{exp} = 2 + 127 = 129 = 10000001_2$, $\text{frac} = 0111000\dots0_2$. Hex: `0x40B80000`.
> 3. Both `a` and `b` get `3` (`3.0` for `b`) because `7 / 2` performs integer division *before* assignment to `double`; `c` gets `3.5` because `7.0` promotes `2` to `double`.

## Part II — Decisions, Loops, and Loop Invariants

Notes: [[Courses/CS160/Lecture-3-1-Conditional-Statements|Lecture 3.1]] · [[Courses/CS160/Lecture-3-2-Repetition-and-Loops|Lecture 3.2]] · [[Courses/CS160/Topic-2-Decisions-and-Boolean-Logic|Topic 2]] · [[Courses/CS160/Topic-3-Repeated-Computation-and-Invariants|Topic 3]]

**Checklist**

- [ ] Trace `if / else if / else`, dangling-`else`, empty-semicolon traps, and `switch-case` fall-through vs. `break`.
- [ ] Apply operator precedence (`!` > arithmetic > relational > `&&` > `||`), short-circuit guards, De Morgan's laws, and $2^n$ decision tables / MC/DC test suites to expose subtle Boolean defects.
- [ ] Compare `while`, `do...while`, and `for` loops, loop-variable scope, `break`, and `continue`.
- [ ] Prove loop correctness using **initialization, maintenance, termination** (variant), and detect `unsigned` underflow, `INT_MAX` loop-bound overflow, and harmonic nested loop work $\Theta(n \log n)$.

**Practice questions**

1. Find a single Boolean input `(A, B, C)` that distinguishes `if (A && (B || C))` from the buggy mutation `if (A && B)` when `(true, true, false)` and `(false, true, true)` already pass.
2. What happens in `for (unsigned i = 3; i >= 0; --i)` and how do you fix it?
3. Estimate the total inner-loop increments of `for (int i = 1; i <= n; ++i) for (int j = i; j <= n; j += i) ++cnt;` for $n = 8$ and asymptotically.

> [!example]- Answers
> 1. `(A=true, B=false, C=true)`: original returns `true`, mutated returns `false`.
> 2. When `i == 0`, `--i` wraps around to `UINT_MAX`, which is still `>= 0` (infinite loop). Fix with `for (unsigned i = 4; i-- > 0; )` or a signed/index-offset loop.
> 3. For $n = 8$: $\sum_{i=1}^{8} \lfloor 8/i \rfloor = 8 + 4 + 2 + 2 + 1 + 1 + 1 + 1 = 20$. Asymptotically $\sum_{i=1}^{n} \lfloor n/i \rfloor = \Theta(n \log n)$.

## Part III — Arrays, Strings, Functions, and Structs

Notes: [[Courses/CS160/Lecture-4-Functions-and-Strings|Lecture 4]] · [[Courses/CS160/Lecture-5-Arrays-and-Structs|Lecture 5]] · [[Courses/CS160/Topic-4-Arrays-and-Indexed-Data|Topic 4]] · [[Courses/CS160/Topic-5-Strings-Functions-and-Contracts|Topic 5]]

**Checklist**

- [ ] Trace pass-by-value, pass-by-reference (`T&`), pass-by-`const`-reference (`const T&`), aliasing hazards (`f(x, x)`), and `std::string_view` lifetime/mutation rules.
- [ ] Handle C-strings (`'\0'` terminator, `cin.get`, buffer overflow) vs. `std::string` (`npos`, `substr`, UTF-8 byte vs. character counts), and design delayed-commit input parsers.
- [ ] Trace 1D/2D fixed arrays (row-major layout, `sizeof` decay when passed to functions, `size` vs. `capacity`, right/left shift insertion/deletion, single-pass compaction).
- [ ] Implement and prove **lower-bound binary search** with half-open invariant `[lo, hi)`.
- [ ] Define `struct`s, understand member padding/alignment (`sizeof`), and pass arrays of `struct`s cleanly.

**Practice questions**

1. Why does `if (s.find(':') != std::string::npos)` prevent a silent bug in `s.substr(0, p)` when `':'` is missing?
2. Trace lower-bound binary search (`lo = 0, hi = n`, `while (lo < hi)`, `if (a[mid] < target) lo = mid + 1; else hi = mid;`) on `a = [2, 4, 4, 4, 9]` for `target = 4`.
3. Why does writing `void printLen(int a[]) { std::cout << sizeof(a); }` print `8` (on 64-bit systems) regardless of the caller's array length?

> [!example]- Answers
> 1. If `':'` is absent, `find` returns `npos` (maximum `size_t`); `s.substr(0, npos)` returns the entire string, and `p + 1` wraps around to `0` (`s.substr(0)` returns the entire string again!).
> 2. Start `lo=0, hi=5`: `mid=2` (`a[2]=4 >= 4` $\to$ `hi=2`); `lo=0, hi=2`: `mid=1` (`a[1]=4 >= 4` $\to$ `hi=1`); `lo=0, hi=1`: `mid=0` (`a[0]=2 < 4` $\to$ `lo=1`). Loop ends at `lo == hi == 1` (index of first `4`).
> 3. Array parameters in C++ decay to pointers (`int* a`), so `sizeof(a)` returns `sizeof(int*)` ($8$ bytes on 64-bit platforms), not the byte size of the array.

## Part IV — Dynamic Memory, Pointers, and Linked Lists

Notes: [[Courses/CS160/Lecture-7-1-Pointers-and-Dynamic-Memory|Lecture 7.1]] · [[Courses/CS160/Lecture-7-2-Dynamic-Arrays-and-Singly-Linked-Lists|Lecture 7.2]] · [[Courses/CS160/Lecture-8-Linked-Lists-Doubly-and-Circular|Lecture 8]] · [[Courses/CS160/Topic-6-Pointers-Dynamic-Arrays-and-Ownership|Topic 6]] · [[Courses/CS160/Topic-7-Linked-Lists-and-Invariants|Topic 7]]

**Checklist**

- [ ] Distinguish stack vs. heap allocation, owning vs. borrowed pointers, `new[]` / `delete[]`, dangling pointers, double-free, and memory leaks (plus `std::unique_ptr` / `std::vector` RAII).
- [ ] Explain pointer invalidation on `std::vector::reserve` / growth, and prove $O(1)$ amortized append for capacity doubling via potential $\Phi = 2s - c + 1$.
- [ ] Trace singly, doubly (`prev`/`next`), and circular linked lists: empty-list edge cases, `Node*&` vs. `Node**` uniform deletion, `insertAfter` pointer order, and consecutive-match erase bugs.
- [ ] Implement exception-safe deep `clone`, detect cycles with **Floyd's tortoise and hare**, and prove why a single `Node*` cannot erase the tail node in $O(1)$ without a predecessor.

**Practice questions**

1. Why does swapping the two lines in `insertAfter(Node* p, Node* x)` (`p->next = x; x->next = p->next;`) corrupt the list?
2. After `int* p = new int[3]{10, 20, 30}; int* q = p; delete[] p; p = nullptr;`, is reading `*q` valid?
3. Why does deleting all occurrences of `2` from `[2, 2, 3, 2]` with `cur = cur->next` unconditionally after erasing skip the second `2`?

> [!example]- Answers
> 1. Setting `p->next = x` first overwrites the only pointer to the old successor, so `x->next = p->next` sets `x->next = x` (a self-loop) and leaks the rest of the list.
> 2. No — `p = nullptr` only clears `p`; `q` is still a dangling alias pointing to freed heap memory, so dereferencing `*q` is undefined behavior.
> 3. Removing the current node shifts the successor into the current slot; advancing `cur = cur->next` jumps over that newly adjacent `2`. Only advance when not deleting.

## Part V — Text Files, Stacks, Queues, and Binary Files

Notes: [[Courses/CS160/Lecture-9-Stack-and-Queue|Lecture 9]] · [[Courses/CS160/Lecture-10-Binary-Files|Lecture 10]] · [[Courses/CS160/Topic-8-Text-Files-and-Robust-Input|Topic 8]] · [[Courses/CS160/Topic-9-Stacks-and-Queues|Topic 9]] · [[Courses/CS160/Topic-10-Binary-Files-and-Portable-Formats|Topic 10]]

**Checklist**

- [ ] Distinguish stream state bits (`goodbit`, `eofbit`, `failbit`, `badbit`), explain why `while (!in.eof())` duplicates/reads garbage at EOF, and write delayed-commit line parsers with temp-file atomic replacement.
- [ ] Implement bounded stacks and **circular ring-buffer queues** (`front`, `size`, `(front + size) % cap`) with explicit `bool` failure contracts.
- [ ] Apply **monotonic stacks/deques** (Next Greater Value, sliding-window maximum in $O(n)$), unweighted **BFS**, **0–1 BFS**, and two-stack queue amortized analysis ($\Phi = 2 \cdot |in|$).
- [ ] Explain why writing raw structs (`sizeof(std::string)` / padding / endianness) breaks binary portability, encode canonical **varints** (rejecting overlong encodings and overflow), perform random-access seeks, and design bounded-memory external merge.

**Practice questions**

1. In `std::istringstream in("A\nB"); while (std::getline(in, line)) std::cout << line << ":" << in.eof() << " ";`, what is printed?
2. A circular queue of capacity `5` has `front = 3` and `size = 4`. At what array index is the next pushed element placed, and what happens on a 6th push?
3. Why does writing a `struct Record { int id; std::string name; };` directly with `out.write(reinterpret_cast<const char*>(&r), sizeof(r))` fail to save `name`?

> [!example]- Answers
> 1. `A:0 B:1 `. The second `getline` succeeds on `"B"` while simultaneously hitting EOF because `"B"` has no trailing `\n`; discarding when `eof() == true` would wrongly drop `"B"`.
> 2. `(3 + 4) % 5 = 2`. A 6th push sees `size == capacity`, so the bounded queue returns `false` without overwriting `front`.
> 3. `std::string` stores metadata/pointer inside the fixed-size object (e.g., 32 bytes), while long text lives on the heap; writing raw object bytes saves pointer addresses instead of the string characters and introduces non-portable struct padding.

## Formula and quick-reference sheet

$$
\text{IEEE 754: } V = (-1)^s \times M \times 2^E, \qquad E_{\text{norm}} = \text{exp} - \text{Bias}, \qquad E_{\text{denorm}} = 1 - \text{Bias}
$$

$$
\text{Harmonic loop work: } \sum_{i=1}^{n} \left\lfloor \frac{n}{i} \right\rfloor = \Theta(n \log n), \qquad \text{Lower-bound half-open invariant: } [lo, hi)
$$

$$
\text{2D row-major offset: } \text{addr}(a[r][c]) = \text{base} + (r \cdot C + c) \cdot \text{sizeof}(T)
$$

$$
\text{Dynamic array doubling potential: } \Phi = 2s - c + 1, \qquad \text{Amortized append cost} = O(1)
$$

$$
\text{Circular ring queue write index: } \text{tail} = (\text{front} + \text{size}) \bmod \text{capacity}
$$

$$
\text{Two-stack queue potential: } \Phi = 2 \cdot |\text{in}|, \qquad \text{Amortized push/pop cost} = O(1)
$$

$$
\text{Canonical 7-bit varint payload capacity per } k \text{ bytes: } 2^{7k} - 1 \quad (k = 1 \dots 4)
$$

Back to [[Courses/CS160/index|CS160]].
