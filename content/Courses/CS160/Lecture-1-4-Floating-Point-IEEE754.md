---
title: "Lecture 1.4 — IEEE 754 Floating-Point Representation"
note_id: cs160-lecture-1-4
lang: en
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "1.4"
order: 14
sources:
  - "week 3-float.pdf (slides 1–18)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Bryant & O'Hallaron, Computer Systems: A Programmer's Perspective, 3rd ed., Chapter 2 (§2.4)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs160, ieee754, floating-point, representation, lecture]
publish: true
---

> [!info] How to read this note
> **Source.** Supplemental slide deck `week 3-float.pdf` (adapted from Bryant & O'Hallaron, *Computer Systems: A Programmer's Perspective*, 3rd ed.). A reference such as **(S12)** points to slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture content with slide references. Blocks titled **Supplementary** contain explanations, worked examples and code added for study; they are not part of the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Context.** In the CS160 course folder, `week 3-float.pdf` is a supplemental deck introduced alongside basic data types; the official syllabus (§5) does not list IEEE 754 floating point as a separate numbered topic.

## Overview

In [[Courses/CS160/Lecture-1-3-Cpp-Overview-and-Basics|Lecture 1.3]], basic C++ data types include `float` and `double` for real-number computation. How does hardware actually encode non-integer, very large, or very small values in finite binary words, and why do floating-point calculations sometimes behave unexpectedly?

This lecture presents the **IEEE Standard 754** floating-point representation and arithmetic. It covers: the `(s, exp, frac)` bit-field layout, single/double/extended precisions, normalized, denormalized, and special encodings (`+0`, `-0`, `±∞`, `NaN`), tiny toy formats illustrating dynamic range and non-uniform spacing, round-to-even rounding using guard/round/sticky bits, multiplication and addition pipelines, and C/C++ casting rules.

**Learning objectives.** After this lecture you should be able to:

- explain the IEEE 754 numerical form $v = (-1)^s M 2^E$ and the roles of the `s`, `exp`, and `frac` bit fields;
- encode and decode normalized, denormalized, infinity, and `NaN` values for single, double, and small IEEE-like toy formats;
- explain why denormalized values exist, why `+0` and `-0` are distinct bit patterns, and how floating-point spacing gets denser toward zero;
- apply round-to-nearest-even using Guard, Round, and Sticky (`GRS`) bits;
- trace floating-point multiplication and addition, and predict precision loss or truncation when casting between `int`, `float`, and `double` in C/C++.

## 1. IEEE Standard 754 and floating-point representation

### 1.1 Background and design goals

- **IEEE Standard 754** was established in **1985** as a uniform standard for floating-point arithmetic, replacing many idiosyncratic vendor formats used previously **(S1)**.
- It is supported by **all major CPUs** **(S1)**.
- Its design was **driven by numerical concerns** rather than hardware simplicity **(S1)**:
  - Numerical analysts predominated over hardware designers in defining the standard.
  - The standard provides clean, well-specified rules for **rounding**, **overflow**, and **underflow**, even though these rules are hard to make fast in hardware **(S1)**.

### 1.2 Numerical form and bit-field encoding

Every IEEE floating-point number represents a value in the numerical form **(S2)**:

$$
v = (-1)^s \, M \, 2^E
$$

- **Sign bit $s$** determines whether the number is negative ($s = 1$) or positive ($s = 0$) **(S2)**.
- **Significand $M$** is normally a fractional binary value in the range $[1.0, 2.0)$ **(S2)**.
- **Exponent $E$** weights the value by a power of two **(S2)**.

At the bit level, a floating-point word is partitioned into three fields from most significant bit (MSB) to least significant bit (LSB) **(S2)**:

```text
[  s  |     exp     |            frac            ]
 MSB                                            LSB
```

- The MSB `s` directly stores the sign bit $s$ **(S2)**.
- The `exp` field **encodes** $E$ (but is **not** equal to $E$ itself) **(S2)**.
- The `frac` field **encodes** $M$ (but is **not** equal to $M$ itself) **(S2)**.

### 1.3 Precision options

The slides present three IEEE 754 precision formats **(S3)**:

| Format | Total bits | `s` bits | `exp` bits ($k$) | `frac` bits ($n$) |
| --- | --- | --- | --- | --- |
| **Single precision** (`float`) | 32 | 1 | 8 | 23 |
| **Double precision** (`double`) | 64 | 1 | 11 | 52 |
| **Extended precision** (Intel only) | 80 | 1 | 15 | 63 or 64 |

> [!note] Supplementary — why Intel extended precision says "63 or 64-bits"
> Single (32-bit) and double (64-bit) formats omit the leading `1` of a normalized significand (an *implicit* leading bit), leaving 23 and 52 stored `frac` bits for 24 and 53 bits of significand precision. Intel's 80-bit x87 extended precision format stores the leading integer bit explicitly inside the 64-bit significand field (1 explicit integer bit + 63 fractional bits = 64 bits).

## 2. Value encodings: normalized, denormalized, and special values

Depending on the bit pattern of the `exp` field, IEEE 754 partitions all representations into three cases: **normalized**, **denormalized**, and **special values** **(S4–S7)**.

```mermaid
flowchart TD
    Start["Examine exp field (k bits)"] --> CheckZero{"exp == 000...0?"}
    CheckZero -->|Yes| CheckFracZ{"frac == 000...0?"}
    CheckFracZ -->|Yes| Zero["Zero: +0 (s=0) or -0 (s=1)"]
    CheckFracZ -->|No| Denorm["Denormalized: E = 1 - Bias, M = 0.frac"]
    CheckZero -->|No| CheckOnes{"exp == 111...1?"}
    CheckOnes -->|Yes| CheckFracO{"frac == 000...0?"}
    CheckFracO -->|Yes| Inf["Infinity: +inf (s=0) or -inf (s=1)"]
    CheckFracO -->|No| NaN["NaN (Not-a-Number)"]
    CheckOnes -->|No| Norm["Normalized: E = Exp - Bias, M = 1.frac"]
```

### 2.1 Normalized values

A value is **normalized** when `exp` is neither all zeros nor all ones (`exp != 000...0` and `exp != 111...1`) **(S4)**.

1. **Biased exponent.** The exponent is coded as a *biased* value **(S4)**:

$$
E = \text{Exp} - \text{Bias}, \qquad \text{Bias} = 2^{k-1} - 1
$$

   where $\text{Exp}$ is the unsigned integer value of the `exp` field and $k$ is the number of bits in `exp` **(S4)**:
   - **Single precision** ($k = 8$): $\text{Bias} = 127$, $\text{Exp} \in [1, 254]$, so $E \in [-126, 127]$ **(S4)**.
   - **Double precision** ($k = 11$): $\text{Bias} = 1023$, $\text{Exp} \in [1, 2046]$, so $E \in [-1022, 1023]$ **(S4)**.

2. **Implied leading `1` significand.** The significand is coded with an implied leading `1` **(S4)**:

$$
M = 1.\text{xxx}\dots\text{x}_2
$$

   where $\text{xxx}\dots\text{x}$ are the bits of the `frac` field **(S4)**:
   - Minimum $M = 1.0$ when `frac = 000...0` **(S4)**.
   - Maximum $M = 2.0 - \varepsilon$ when `frac = 111...1` **(S4)**.
   - Omitting the leading `1` gives an extra bit of precision "for free" **(S4)**.

**Worked slide example: `float F = 15213.0;`** **(S5)**

1. Convert $15213_{10}$ to binary and normalize:

$$
15213_{10} = 11101101101101_2 = 1.1101101101101_2 \times 2^{13}
$$

2. Determine the sign bit: $15213.0 > 0 \implies s = 0$ **(S5)**.
3. Determine `frac`: drop the implied leading `1.` from $M = 1.\underline{1101101101101}_2$ and pad the 13 bits on the right with 10 zeros to fill 23 bits **(S5)**:

   `frac = 11011011011010000000000`

4. Determine `exp`: $E = 13$ and $\text{Bias} = 127$, so $\text{Exp} = E + \text{Bias} = 13 + 127 = 140 = 10001100_2$ **(S5)**.
5. Assemble the 32-bit pattern (`0x466db400`) **(S5)**:

   `0 | 10001100 | 11011011011010000000000`

> [!example] Supplementary — encoding a negative fraction: `float x = -0.75f;`
> 1. Sign: negative, so $s = 1$.
> 2. Magnitude in binary: $0.75_{10} = \frac{1}{2} + \frac{1}{4} = 0.11_2 = 1.1_2 \times 2^{-1}$.
> 3. Exponent: $E = -1 \implies \text{Exp} = -1 + 127 = 126 = 01111110_2$.
> 4. Fraction: drop the leading `1.` from $1.1_2$, leaving `1` followed by 22 zeros: `10000000000000000000000`.
> 5. 32-bit pattern: `1 | 01111110 | 10000000000000000000000` (`0xbf400000`).

### 2.2 Denormalized values

A value is **denormalized** when the `exp` field is all zeros (`exp = 000...0`) **(S6)**.

- **Exponent value:** $E = 1 - \text{Bias}$ (notice it is $1 - \text{Bias}$, **not** $0 - \text{Bias}$) **(S6)**.
- **Significand:** coded with an **implied leading `0`**, i.e., $M = 0.\text{xxx}\dots\text{x}_2$, where $\text{xxx}\dots\text{x}$ are the bits of `frac` **(S6)**.
- **Two subcases** **(S6)**:
  1. `exp = 000...0, frac = 000...0`: represents **zero**. Because of the sign bit $s$, there are two distinct bit patterns: **`+0`** ($s = 0$) and **`-0`** ($s = 1$) **(S6)**.
  2. `exp = 000...0, frac != 000...0`: represents the **numbers closest to `0.0`**, which are **equispaced** **(S6)**.

> [!note] Supplementary — answering Slide 6's "(why?)" for `+0`/`-0` and $E = 1 - \text{Bias}$
> - **Why two zeros (`+0` and `-0`)?** First, every bit pattern has a sign bit $s$, so setting `exp = 0, frac = 0` naturally produces two patterns (`0x00000000` and `0x80000000` in single precision). Second, keeping the sign of zero preserves sign information across underflow (e.g., dividing a tiny negative number by a huge positive number underflows to `-0`) and distinguishes branch cuts and signed infinities (`1.0 / +0.0 = +∞`, while `1.0 / -0.0 = -∞`). In numerical comparisons, `+0 == -0` evaluates to `true`.
> - **Why $E = 1 - \text{Bias}$ instead of $0 - \text{Bias}$?** Setting $E = 1 - \text{Bias}$ gives denormalized numbers the *same* exponent weight as the smallest normalized numbers (`Exp = 1`, $E = 1 - \text{Bias}$). Consequently, the largest denormalized value ($0.111\dots 1_2 \times 2^{1-\text{Bias}}$) sits exactly one ULP (unit in the last place) below the smallest normalized value ($1.000\dots 0_2 \times 2^{1-\text{Bias}}$), avoiding a sudden gap around zero (*gradual underflow*).

### 2.3 Special values

A value is **special** when the `exp` field is all ones (`exp = 111...1`) **(S7)**.

- **`exp = 111...1, frac = 000...0` — Infinity ($\pm\infty$)** **(S7)**:
  - Represents overflow or division by zero, in both positive ($s = 0$) and negative ($s = 1$) directions.
  - Examples: `1.0/0.0 = -1.0/-0.0 = +∞`, `1.0/-0.0 = -∞` **(S7)**.
- **`exp = 111...1, frac != 000...0` — Not-a-Number (`NaN`)** **(S7)**:
  - Represents results where no numeric value can be determined.
  - Examples: `sqrt(-1)`, `∞ - ∞`, `∞ × 0` **(S7)**.

| Case | `exp` | `frac` | $E$ | $M$ | Meaning |
| --- | --- | --- | --- | --- | --- |
| Zero | `000...0` | `000...0` | $1 - \text{Bias}$ | $0.0$ | `+0` ($s=0$) or `-0` ($s=1$) |
| Denormalized | `000...0` | $\neq$ `000...0` | $1 - \text{Bias}$ | $0.\text{frac}_2$ | Subnormal values near $0$ |
| Normalized | `000...1`–`111...0` | any | $\text{Exp} - \text{Bias}$ | $1.\text{frac}_2$ | Normal finite values |
| Infinity | `111...1` | `000...0` | n/a | n/a | $+\infty$ ($s=0$) or $-\infty$ ($s=1$) |
| `NaN` | `111...1` | $\neq$ `000...0` | n/a | n/a | Not-a-Number |

## 3. Toy examples, value distribution, and encoding properties

Slide 8 shows the lecture outline and highlights **Example and properties** **(S8)**. *(Note: the CS160 deck `week 3-float.pdf` omits the introductory "Background: Fractional binary numbers" and final "Summary" sections of the original CS:APP lecture.)*

### 3.1 8-bit tiny floating-point format and dynamic range

To inspect every bit pattern directly, consider an **8-bit IEEE-like floating-point format** **(S9)**:

- `s`: 1 sign bit (MSB)
- `exp`: 4 exponent bits, with $\text{Bias} = 2^{4-1} - 1 = 7$
- `frac`: 3 fraction bits (LSB)

It follows the exact same rules for normalized, denormalized, `0`, `NaN`, and infinity as full IEEE 754 **(S9)**. For $s = 0$ (positive values), the complete dynamic range is **(S10)**:

| Category | `s exp frac` | $E$ | Value | Note on slide |
| --- | --- | --- | --- | --- |
| Denormalized | `0 0000 000` | $-6$ | $0$ | $+0$ |
| Denormalized | `0 0000 001` | $-6$ | $\frac{1}{8} \cdot \frac{1}{64} = \frac{1}{512}$ | closest to zero |
| Denormalized | `0 0000 010` | $-6$ | $\frac{2}{8} \cdot \frac{1}{64} = \frac{2}{512}$ | |
| Denormalized | $\dots$ | $-6$ | $\dots$ | |
| Denormalized | `0 0000 110` | $-6$ | $\frac{6}{8} \cdot \frac{1}{64} = \frac{6}{512}$ | |
| Denormalized | `0 0000 111` | $-6$ | $\frac{7}{8} \cdot \frac{1}{64} = \frac{7}{512}$ | largest denorm |
| Normalized | `0 0001 000` | $-6$ | $\frac{8}{8} \cdot \frac{1}{64} = \frac{8}{512}$ | smallest norm |
| Normalized | `0 0001 001` | $-6$ | $\frac{9}{8} \cdot \frac{1}{64} = \frac{9}{512}$ | |
| Normalized | $\dots$ | $\dots$ | $\dots$ | |
| Normalized | `0 0110 110` | $-1$ | $\frac{14}{8} \cdot \frac{1}{2} = \frac{14}{16}$ | |
| Normalized | `0 0110 111` | $-1$ | $\frac{15}{8} \cdot \frac{1}{2} = \frac{15}{16}$ | closest to 1 below |
| Normalized | `0 0111 000` | $0$ | $\frac{8}{8} \cdot 1 = 1$ | |
| Normalized | `0 0111 001` | $0$ | $\frac{9}{8} \cdot 1 = \frac{9}{8}$ | closest to 1 above |
| Normalized | `0 0111 010` | $0$ | $\frac{10}{8} \cdot 1 = \frac{10}{8}$ | |
| Normalized | $\dots$ | $\dots$ | $\dots$ | |
| Normalized | `0 1110 110` | $7$ | $\frac{14}{8} \cdot 128 = 224$ | |
| Normalized | `0 1110 111` | $7$ | $\frac{15}{8} \cdot 128 = 240$ | largest norm |
| Special | `0 1111 000` | n/a | `inf` | $+\infty$ |

Notice the seamless transition between the largest denormalized number ($\frac{7}{512}$) and the smallest normalized number ($\frac{8}{512}$), and notice how the step size doubles every time $E$ increases by $1$ **(S10)**.

### 3.2 Distribution of values (6-bit IEEE-like format)

Slides 11 and 12 visualize all representable numbers in a **6-bit IEEE-like format** with $e = 3$ exponent bits, $f = 2$ fraction bits, and $\text{Bias} = 2^{3-1} - 1 = 3$ **(S11–S12)**:

- **Global view (`[-15, 15]`):** Representable values are **much denser toward zero** and grow sparser as magnitude increases **(S11)**. At the extremes, the largest normalized values are $\pm \frac{7}{4} \times 2^{6-3} = \pm 14$, and infinities are marked at $\pm 15$ **(S11)**.
- **Close-up view (`[-1, 1]`):** Around zero sit the **8 denormalized bit patterns** ($s \in \{0,1\}$, `exp = 000`, `frac` $\in \{00, 01, 10, 11\}$, with $E = 1 - 3 = -2$): $-\frac{3}{16}, -\frac{2}{16}, -\frac{1}{16}, -0, +0, +\frac{1}{16}, +\frac{2}{16}, +\frac{3}{16}$ **(S11–S12)**. Immediately outside them, normalized values begin smoothly at $\pm \frac{1}{4} = \pm \frac{4}{16}$ with uniform spacing $\frac{1}{16}$ in $[\frac{1}{4}, \frac{1}{2})$, spacing $\frac{1}{8}$ in $[\frac{1}{2}, 1)$, and so on **(S12)**.

### 3.3 Special properties of the IEEE encoding

1. **Floating-point `+0` equals integer `0`:** all bits are `0` **(S13)**.
2. **Can (almost) use unsigned integer comparison** on the raw bit representations **(S13)**:
   - Because `exp` sits in more significant bits than `frac`, and `exp` is biased (ordered like an unsigned integer), larger positive finite numbers have larger unsigned bit patterns.
   - **Denormalized vs. normalized** and **normalized vs. infinity** both preserve monotonic unsigned ordering **(S13)**.
   - **Caveats** **(S13)**:
     - You must **first compare sign bits** (positive vs. negative, and reverse order for negative numbers).
     - You must treat **`-0 == +0`** (their bit patterns differ in the MSB!).
     - **`NaN`s are problematic:** their bit patterns (`exp = 111...1, frac != 0`) are strictly greater than any finite or infinite value as unsigned integers, whereas IEEE 754 requires comparisons involving `NaN` to behave differently **(S13)**.

> [!note] Supplementary — IEEE 754 comparison rules for `NaN`
> Under IEEE 754, any ordered comparison (`<`, `<=`, `>`, `>=`, `==`) where at least one operand is `NaN` evaluates to **`false`** — even `x == x` is `false` when `x` is `NaN`! Only `x != x` evaluates to `true` (a classic idiom for testing `NaN`).

## 4. Rounding and floating-point arithmetic

### 4.1 Rounding with Guard, Round, and Sticky (`GRS`) bits

When an intermediate arithmetic result has more bits than the target `frac` field can hold, IEEE 754 defaults to **round-to-even** (round-to-nearest-even) **(S14)**. To decide whether to increment the kept result, hardware tracks three bits around the rounding boundary in `1.BBGRXXX` **(S14)**:

- **Guard bit (`G`):** the LSB of the kept result **(S14)**.
- **Round bit (`R`):** the 1st bit removed (immediately to the right of `G`) **(S14)**.
- **Sticky bit (`S`):** the logical **OR** of all remaining bits to the right of `R` **(S14)**.

**Round-up conditions** **(S14)**:

- `R = 1, S = 1`: strictly greater than halfway ($> 0.5$ ULP) $\rightarrow$ **round up** (increment).
- `G = 1, R = 1, S = 0`: exact halfway tie ($= 0.5$ ULP) and `G = 1` (odd) $\rightarrow$ **round to even** (increment so the new LSB becomes `0`).
- In all other cases (`R = 0`, or `G = 0, R = 1, S = 0`), do **not** increment.

Slide 14's six rounding examples (keeping 3 fractional bits `1.BBG`) **(S14)**:

| Fraction | `GRS` | Incr? | Rounded | Reason |
| --- | --- | --- | --- | --- |
| `1.0000000` | `000` | `N` | `1.000` | $R = 0$ (below halfway) |
| `1.1010000` | `100` | `N` | `1.101` | $R = 0$ (exact; no rounding needed) |
| `1.0001000` | `010` | `N` | `1.000` | Exact tie ($0.5$), `G = 0` already even |
| `1.0011000` | `110` | `Y` | `1.010` | Exact tie ($0.5$), `G = 1` odd $\rightarrow$ round to even |
| `1.0001010` | `011` | `Y` | `1.001` | $R = 1, S = 1 \implies > 0.5$ |
| `1.1111100` | `111` | `Y` | `10.000` | $R = 1, S = 1 \implies > 0.5$; carry ripples left |

> [!note] Supplementary — why round-to-even?
> Always rounding exact `.5` ties upward ("round half up") introduces a small positive statistical bias over many operations. Round-to-nearest-even rounds half of exact ties up (when `G = 1`) and half down (when `G = 0`), keeping the expected rounding error centered at zero. Notice also in the last row (`1.1111100` $\rightarrow$ `10.000`) that rounding up can push $M$ to $2.0$, requiring a subsequent renormalization step (right-shift $M$ and increment $E$).

### 4.2 Floating-point multiplication

Given two operands $(-1)^{s_1} M_1 2^{E_1}$ and $(-1)^{s_2} M_2 2^{E_2}$, the **exact result** is $(-1)^s M 2^E$ where **(S15)**:

$$
s = s_1 \oplus s_2, \qquad M = M_1 \times M_2, \qquad E = E_1 + E_2
$$

**Fixing (normalization, overflow, rounding)** **(S15)**:

1. If $M \ge 2$, shift $M$ right by 1 bit and increment $E$ by $1$ (for normalized operands $M_1, M_2 \in [1, 2)$, $M_1 M_2 \in [1, 4)$, so at most one right shift is needed).
2. If $E$ is out of range, signal **overflow** (producing $\pm\infty$).
3. **Round** $M$ to fit `frac` precision.

In hardware, the **biggest chore is multiplying the significands** **(S15)**.

### 4.3 Floating-point addition

Given $(-1)^{s_1} M_1 2^{E_1} + (-1)^{s_2} M_2 2^{E_2}$, assume without loss of generality that $E_1 > E_2$ **(S16)**.

1. **Align binary points:** shift $(-1)^{s_2} M_2$ right by $E_1 - E_2$ bit positions so both significands share the exponent $E_1$ **(S16)**.
2. **Signed align & add:** add the signed significands to obtain $(-1)^s M$, with initial exponent $E = E_1$ **(S16)**.
3. **Fixing** **(S16)**:
   - If $M \ge 2$, shift $M$ right and increment $E$.
   - If $M < 1$, shift $M$ left $k$ positions and decrement $E$ by $k$ (to restore $M \in [1, 2)$).
   - If $E$ is out of range, handle **overflow**.
   - **Round** $M$ to fit `frac` precision.

> [!warning] Supplementary — non-associativity of floating-point addition
> Because every floating-point addition aligns exponents and rounds the result to finite precision, **floating-point addition is not associative**: $(a + b) + c$ is not always equal to $a + (b + c)$.
> For example, in both C++ and Python:
> - `(3.14 + 1e20) - 1e20`: aligning `3.14` to `1e20` shifts `3.14` off the right end of the 53-bit (or 24-bit) significand, so `3.14 + 1e20` rounds back to `1e20`, and subtracting `1e20` gives **`0.0`**.
> - `3.14 + (1e20 - 1e20)`: first `1e20 - 1e20` cancels to `0.0`, and `3.14 + 0.0` gives **`3.14`**.
> Similarly, subtracting two nearly equal numbers causes **catastrophic cancellation** ($M \ll 1$, requiring a large left shift $k$ that exposes earlier rounding noise).

## 5. Floating point in C and C++

Slide 17 transitions to **Floating point in C** **(S17)** (the same guarantees and conversion rules apply in C++).

- **Two guaranteed precision levels** **(S18)**:
  - `float` — single precision (32-bit IEEE 754 on standard platforms).
  - `double` — double precision (64-bit IEEE 754 on standard platforms).
- **Conversions / casting rules** **(S18)**:
  - Casting between `int`, `float`, and `double` **changes the bit representation** (unlike casting between signed and unsigned integers of the same width, which preserves bits) **(S18)**.
  - **`double` / `float` $\rightarrow$ `int`:**
    - **Truncates** the fractional part (equivalent to rounding toward zero) **(S18)**.
    - **Not defined** when the value is out of `int` range or `NaN` — hardware generally sets the result to `TMin` (e.g., `INT_MIN` on x86-64 `cvttss2si` / `cvttsd2si`) **(S18)**.
  - **`int` $\rightarrow$ `double`:**
    - **Exact conversion**, as long as `int` has $\le 53$-bit word size (so every 32-bit `int` converts to `double` with zero loss) **(S18)**.
  - **`int` $\rightarrow$ `float`:**
    - **Will round** according to the active rounding mode (because `float` has only 24 bits of significand precision, integers with magnitude $> 2^{24}$ can lose their low-order bits) **(S18)**.

> [!example] Supplementary — verified C++ demonstration of bit patterns, `NaN`, casting, and non-associativity
> The following C++17 program avoids undefined behavior and verifies the slide examples directly (`g++ -std=c++17`):
>
> ```cpp
> #include <cmath>
> #include <cstdint>
> #include <cstring>
> #include <iomanip>
> #include <iostream>
> 
> uint32_t float_bits(float f) {
>     uint32_t u = 0;
>     std::memcpy(&u, &f, sizeof(u));
>     return u;
> }
> 
> int main() {
>     std::cout << "15213.0f hex = 0x" << std::hex << std::setw(8) << std::setfill('0')
>               << float_bits(15213.0f) << std::dec << "\n";
> 
>     float pz = 0.0f, nz = -0.0f;
>     std::cout << "+0 == -0: " << (pz == nz)
>               << ", bits(+0)=0x" << std::hex << float_bits(pz)
>               << ", bits(-0)=0x" << float_bits(nz) << std::dec << "\n";
>     std::cout << "1.0f / -0.0f = " << (1.0f / nz) << "\n";
> 
>     double nan_val = std::sqrt(-1.0);
>     std::cout << "nan == nan: " << (nan_val == nan_val)
>               << ", nan != nan: " << (nan_val != nan_val) << "\n";
> 
>     // Non-associativity of floating-point addition
>     float a = (3.14f + 1e20f) - 1e20f;
>     float b = 3.14f + (1e20f - 1e20f);
>     std::cout << "(3.14f + 1e20f) - 1e20f = " << a << "\n";
>     std::cout << "3.14f + (1e20f - 1e20f) = " << b << "\n";
> 
>     // int -> float rounding (24-bit significand) vs int -> double (exact for 32-bit int)
>     int x = 16777217; // 2^24 + 1 -> rounds to even (2^24)
>     int y = 16777219; // 2^24 + 3 -> rounds to even (2^24 + 4)
>     std::cout << "(int)(float)16777217 = " << static_cast<int>(static_cast<float>(x)) << "\n";
>     std::cout << "(int)(float)16777219 = " << static_cast<int>(static_cast<float>(y)) << "\n";
>     std::cout << "(int)(double)16777217 = " << static_cast<int>(static_cast<double>(x)) << "\n";
>     std::cout << "(int)-3.9 = " << static_cast<int>(-3.9) << "\n";
>     return 0;
> }
> ```
>
> Observed output:
>
> ```text
> 15213.0f hex = 0x466db400
> +0 == -0: 1, bits(+0)=0x0, bits(-0)=0x80000000
> 1.0f / -0.0f = -inf
> nan == nan: 0, nan != nan: 1
> (3.14f + 1e20f) - 1e20f = 0
> 3.14f + (1e20f - 1e20f) = 3.14
> (int)(float)16777217 = 16777216
> (int)(float)16777219 = 16777220
> (int)(double)16777217 = 16777217
> (int)-3.9 = -3
> ```

## 6. Supplementary — IEEE 754 bit-field decoder and non-associativity in Python

The runnable standard-library script below uses `struct` to unpack IEEE 754 single-precision (`>f` $\rightarrow$ `>I`) and double-precision (`>d` $\rightarrow$ `>Q`) bit fields into `(s, exp, frac)`, computes the unbiased exponent `E` and significand `M`, classifies each value (`zero`, `denormalized`, `normalized`, `inf`, `NaN`), and demonstrates non-associative addition.

```python
import struct


def decode_ieee754(x, precision="single"):
    """Decode IEEE 754 single (32-bit) or double (64-bit) bit fields using struct."""
    if precision == "single":
        bits = struct.unpack(">I", struct.pack(">f", x))[0]
        w_exp, w_frac, bias = 8, 23, 127
    elif precision == "double":
        bits = struct.unpack(">Q", struct.pack(">d", x))[0]
        w_exp, w_frac, bias = 11, 52, 1023
    else:
        raise ValueError("precision must be 'single' or 'double'")

    exp_mask = (1 << w_exp) - 1
    frac_mask = (1 << w_frac) - 1
    s = (bits >> (w_exp + w_frac)) & 1
    exp = (bits >> w_frac) & exp_mask
    frac = bits & frac_mask

    if exp == 0:
        kind = "zero" if frac == 0 else "denormalized"
        e_unbiased = 1 - bias
        mantissa = frac / (1 << w_frac)
    elif exp == exp_mask:
        kind = "inf" if frac == 0 else "NaN"
        e_unbiased = None
        mantissa = None
    else:
        kind = "normalized"
        e_unbiased = exp - bias
        mantissa = 1.0 + frac / (1 << w_frac)

    return {
        "s": s,
        "exp_bits": f"{exp:0{w_exp}b}",
        "frac_bits": f"{frac:0{w_frac}b}",
        "exp": exp,
        "E": e_unbiased,
        "M": mantissa,
        "kind": kind,
    }


d1 = decode_ieee754(15213.0, "single")
print(
    f"15213.0f: s={d1['s']} exp={d1['exp_bits']}({d1['exp']}) "
    f"E={d1['E']} M={d1['M']} frac={d1['frac_bits']} [{d1['kind']}]"
)

for label, val in [
    ("-0.0", -0.0),
    ("min_denorm", 2.0**-149),
    ("inf", float("inf")),
    ("nan", float("nan")),
]:
    d = decode_ieee754(val, "single")
    frac_nz = int(d["frac_bits"], 2) != 0
    print(f"{label}: s={d['s']} exp={d['exp_bits']} frac_nz={frac_nz} E={d['E']} [{d['kind']}]")

d64 = decode_ieee754(0.1, "double")
print(f"0.1 (double): s={d64['s']} exp={d64['exp_bits']}({d64['exp']}) E={d64['E']} [{d64['kind']}]")

lhs = (3.14 + 1e20) - 1e20
rhs = 3.14 + (1e20 - 1e20)
print(f"non-assoc: (3.14+1e20)-1e20={lhs}, 3.14+(1e20-1e20)={rhs}")
# 15213.0f: s=0 exp=10001100(140) E=13 M=1.8570556640625 frac=11011011011010000000000 [normalized]
# -0.0: s=1 exp=00000000 frac_nz=False E=-126 [zero]
# min_denorm: s=0 exp=00000000 frac_nz=True E=-126 [denormalized]
# inf: s=0 exp=11111111 frac_nz=False E=None [inf]
# nan: s=0 exp=11111111 frac_nz=True E=None [NaN]
# 0.1 (double): s=0 exp=01111111011(1019) E=-4 [normalized]
# non-assoc: (3.14+1e20)-1e20=0.0, 3.14+(1e20-1e20)=3.14
```

## Common misconceptions and important distinctions

- **Denormalized exponent is $1 - \text{Bias}$, not $0 - \text{Bias}$.** Using $1 - \text{Bias}$ aligns the denormalized scale with the smallest normalized exponent so there is no gap between the largest denormalized value and the smallest normalized value.
- **`+0` and `-0` have different bit patterns.** Although `+0 == -0` is `true`, `-0` has `s = 1`, which affects operations like `1.0 / -0.0 = -∞`.
- **Floating-point numbers are NOT uniformly spaced.** Spacing doubles at every power of two; numbers are densest near zero and much sparser at large magnitudes.
- **Floating-point addition is NOT associative.** Rounding after each operation means `(a + b) + c` can differ from `a + (b + c)`.
- **Casting `int` $\leftrightarrow$ `float`/`double` changes bit patterns.** A 32-bit `int` converts exactly to `double` ($\le 53$-bit significand), but converts to `float` (24-bit significand) with rounding when $|x| > 2^{24}$. Converting `float`/`double` to `int` truncates toward zero and is undefined if out of range or `NaN`.
- **`NaN` is never equal to anything, including itself.** Unsigned integer comparison of IEEE bit patterns fails on `NaN` (and on negative numbers or `-0` without extra sign handling).

## Summary

- IEEE 754 encodes values as $(-1)^s M 2^E$ using three fields: sign `s`, biased exponent `exp`, and fraction `frac`.
- `exp` partitions encodings into **denormalized** (`exp = 000...0`, $E = 1 - \text{Bias}$, $M = 0.\text{frac}$, including $\pm 0$), **normalized** (`0 < Exp < 2^k - 1`, $E = \text{Exp} - \text{Bias}$, $M = 1.\text{frac}$), and **special values** (`exp = 111...1`: $\pm\infty$ when `frac = 0`, `NaN` when `frac != 0`).
- Single precision uses `(1, 8, 23)` bits ($\text{Bias} = 127$); double precision uses `(1, 11, 52)` bits ($\text{Bias} = 1023$).
- Default rounding is **round-to-even**, decided from Guard (`G`), Round (`R`), and Sticky (`S`) bits: round up when `(R=1 and S=1)` or `(G=1, R=1, S=0)`.
- Addition aligns exponents before adding and normalizes/rounds afterward (losing associativity); multiplication XORs signs, multiplies significands, adds exponents, and normalizes/rounds.
- In C/C++, `double`/`float` $\rightarrow$ `int` truncates toward zero (undefined on overflow/`NaN`), 32-bit `int` $\rightarrow$ `double` is exact, and `int` $\rightarrow$ `float` may round.

## Review questions

1. In IEEE 754 single precision, what are the bit widths of `s`, `exp`, and `frac`, and what is the value of $\text{Bias}$?
2. Encode `15213.0` as a 32-bit IEEE 754 `float` without looking at the worked example.
3. Why is the exponent of a denormalized number defined as $E = 1 - \text{Bias}$ instead of $E = 0 - \text{Bias}$?
4. Distinguish `exp = 111...1, frac = 000...0` from `exp = 111...1, frac != 000...0`, and give one operation producing each.
5. In the 8-bit toy format (`s=1, exp=4, frac=3, Bias=7`), what are the bit pattern and exact rational value of the largest denormalized number and the smallest normalized number?
6. Explain why floating-point numbers cannot be compared purely as raw unsigned integers without checking special cases.
7. Using `GRS` bits, round `1.0001000`, `1.0011000`, and `1.1111100` to 3 fractional bits (`1.BBG`) under round-to-even.
8. Outline the alignment and fixing steps for floating-point addition $(-1)^{s_1} M_1 2^{E_1} + (-1)^{s_2} M_2 2^{E_2}$ ($E_1 > E_2$).
9. Why is converting a 32-bit `int` to `double` always exact, while converting it to `float` may lose precision?
10. What happens when casting `float` or `double` to `int` in C/C++, both for normal values like `-3.9` and for `NaN` or out-of-range values?

> [!question]- Short answers
> 1. `s`: 1 bit, `exp`: 8 bits, `frac`: 23 bits; $\text{Bias} = 2^{8-1} - 1 = 127$.
> 2. $15213_{10} = 1.1101101101101_2 \times 2^{13}$, so $s = 0$, $\text{Exp} = 13 + 127 = 140 = 10001100_2$, `frac = 11011011011010000000000`, giving `0 10001100 11011011011010000000000` (`0x466db400`).
> 3. It matches the exponent of the smallest normalized numbers ($\text{Exp} = 1 \implies E = 1 - \text{Bias}$), so the largest denormalized value sits right next to the smallest normalized value with no gap.
> 4. `frac = 0` is $\pm\infty$ (e.g., `1.0 / 0.0`); `frac != 0` is `NaN` (e.g., `sqrt(-1)` or `∞ - ∞`).
> 5. Largest denorm: `0 0000 111` $= \frac{7}{8} \cdot 2^{-6} = \frac{7}{512}$; smallest norm: `0 0001 000` $= \frac{8}{8} \cdot 2^{-6} = \frac{8}{512}$.
> 6. You must handle sign bits (negative numbers reverse order), treat `-0` (`0x80000000`) as equal to `+0` (`0x00000000`), and handle `NaN`s (whose bit patterns exceed all finite/infinite values even though IEEE comparisons with `NaN` are false).
> 7. `1.0001000` (`GRS=010`) $\rightarrow$ `1.000`; `1.0011000` (`GRS=110`) $\rightarrow$ `1.010`; `1.1111100` (`GRS=111`) $\rightarrow$ `10.000`.
> 8. Shift $M_2$ right by $E_1 - E_2$ to align binary points, add signed significands with exponent $E_1$, then fix: right-shift and increment $E$ if $M \ge 2$, left-shift $k$ and decrement $E$ by $k$ if $M < 1$, check overflow, and round $M$.
> 9. `double` has 53 bits of significand precision (1 implicit + 52 `frac`), which holds all 32-bit integers exactly; `float` only has 24 bits (1 implicit + 23 `frac`), so integers exceeding $2^{24}$ must be rounded.
> 10. Normal values truncate toward zero (`(int)-3.9 == -3`); out-of-range or `NaN` conversions are undefined in C/C++ and typically yield `TMin` (`INT_MIN`) in hardware.

## References

- Lecture slides: `week 3-float.pdf`, CS160 Introduction to Computer Science (private course material, not published; adapted from Bryant & O'Hallaron, *CS:APP* 3rd ed.).
- CS160 syllabus: `APCS_CS160_Course syllabus_2025.pdf`, §5 Teaching plan (private; notes that `week 3-float.pdf` is a supplemental deck not listed as a separate syllabus topic).
- Randal E. Bryant and David R. O'Hallaron, *Computer Systems: A Programmer's Perspective*, 3rd ed., Pearson, 2016 — Chapter 2, §2.4 "Floating Point".

Previous: [[Courses/CS160/Lecture-1-3-Cpp-Overview-and-Basics|Lecture 1.3]] · Course: [[Courses/CS160/index|CS160]]
