---
title: "Lecture 3.1 — Conditional Statements and Program Style"
note_id: cs160-lecture-3-1
lang: en
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "3.1"
order: 31
sources:
  - "CS160_Week3a.pdf (slides 1–23)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Stephen Prata, C++ Primer Plus, 6th ed., Chapter 6 (\"Branching Statements and Logical Operators\")"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs160, conditionals, control-flow, cpp, lecture]
publish: true
---

> [!info] How to read this note
> **Source.** Lecture slides `CS160_Week3a.pdf` (slides 1–23). A reference such as **(S12)** points to slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture content with slide references. Blocks titled **Supplementary** (and Section 5) add explanations, worked C++ solutions, and runnable Python simulations that are not on the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Prerequisite.** [[Courses/CS160/Lecture-2-1-IO-Formatting-and-Text-Files|Lecture 2.1]]: formatted standard I/O (`cin`, `cout`) and basic C++ program structure.

## Overview

In the CS160 syllabus teaching plan (§5), Topic 3 introduces **selective execution** (conditional control flow) before moving on to repetition (loops). Up to Lecture 2.1, programs executed statements sequentially from top to bottom. This deck (`CS160_Week3a.pdf`, inferred to correspond to the selective-execution half of Topic 3) shows how a C++ program chooses between alternative execution paths using **`if-else`** and **`switch...case`**, practices these constructs on multi-condition problems, stresses **program style** for readability, and closes by connecting `if...else` chains to **decision trees** in machine learning (S1–S2).

**Learning objectives.** After this lecture you should be able to:

- write single-alternative, two-alternative, nested, and chained `if...else if...else` statements in C++ without syntax or dangling-`else` bugs;
- explain how C++ interprets integer/boolean expressions as true (non-zero) or false (`0`);
- choose between `if-else` chains and `switch...case`, respecting type restrictions and avoiding unintended fall-through;
- translate multi-tier rate tables and multi-rule pricing conditions into clean C++ branching logic;
- apply consistent indentation, grouping, blank lines, and descriptive naming to keep programs readable and easy to debug;
- recognize how a decision tree in machine learning maps directly to nested `if-else` rules.

## 1. The if-else statement

### 1.1 Single-alternative and two-alternative syntax

In C++, the **`if` statement** selects whether a statement runs based on a logical expression (S3):

- **One alternative:**

```cpp
if (logical expression)
    single C++ statement;
```

- **Two alternatives:**

```cpp
if (logical expression)
    C++ statement1;
else
    C++ statement2;
```

The flowchart on S3 illustrates the two-alternative control flow: the program evaluates `<logical expr>`; if it is **true**, `Statement1` runs and execution continues below the branch; if it is **false**, `Statement2` runs instead and then rejoins the same continuation path (S3).

```mermaid
flowchart TD
    A(["Evaluate &lt;logical expr&gt;"]) -->|true| B["Statement1"]
    A -->|false| C["Statement2"]
    B --> D(["Continue next statement"])
    C --> D
```

### 1.2 Single vs. compound statements

When a branch needs only one statement, braces `{ }` are optional; when a branch contains multiple statements, they must be grouped inside braces as a **compound statement** (block) (S4):

```cpp
// single statement
if (t % 2 == 0)
    sum /= t;
else
    sum *= t;

// compound statements
if (n > 0) {
    a *= 2;
    b = a + n;
}
else {
    // do something else
}
```

> [!tip] Supplementary — always consider braces even for one statement
> Although C++ allows omitting `{ }` for a single statement (S3–S4), wrapping every `if` and `else` body in `{ }` prevents a classic maintenance bug: adding a second indented line later without adding braces causes that second line to execute unconditionally outside the `if`.

### 1.3 Truthiness, syntax pitfalls, and nested if-else

Slide 5 summarizes four essential rules for `if-else` in C++:

1. **Truthiness:** `<logical expression>` is treated as **true** if it evaluates to any **non-zero** value, and **false** if it evaluates to **`0` (zero)** (S5).
2. **No trailing semicolon:** do not put `;` immediately after `if (...)` or `else` (S5).
3. **Parentheses are required:** the condition after `if` must be enclosed in `(...)` (S5).
4. **Nesting and dangling `else`:** `if-else` statements can be nested inside one another, and **`else` always pairs with the nearest preceding unmatched `if`** (S5).

Examples from S5 (with the pitfalls labeled):

```cpp
if i < n          // wrong: missing ()
    a -= i;

if (1)            // always true (non-zero)
    a = a * 2;

if (i > 0);       // empty body! semicolon ends the if
    a = a + i;    // runs unconditionally
else;             // wrong: compile error (unmatched else)
    a = a - i;

if (i > 0)        // nested if-else
    if (a > b)
        a -= b;
    else          // pairs with `if (a > b)`, not `if (i > 0)`
        a += b;
```

> [!note] Supplementary — verifying the S5 pitfalls with a compiler
> Compiling the nested and empty-body snippets above with `g++ -std=c++17 -Wall -Wextra` produces explicit warnings (`-Wdangling-else`, `-Wempty-body`, `-Wmisleading-indentation`). Notice two subtleties:
> - `if (i > 0);` is **syntactically valid** C++! The `;` acts as a null (empty) statement, so `a = a + i;` runs even when `i <= 0`. If `else` follows after `a = a + i;`, the compiler rejects `else` because the `if` already ended before `a = a + i;`.
> - In the nested `if (i > 0) if (a > b) a -= b; else a += b;`, if `i = -1`, `a = 10`, `b = 3`, the outer `if` is false, so the entire inner `if-else` is skipped and `a` stays `10` (tested in `/tmp` with `g++ -std=c++17`). If you actually want `else` to belong to `if (i > 0)`, wrap the inner `if` in `{ ... }`.

### 1.4 Multi-way branching with if...else if

When there are more than two mutually exclusive cases, chain `else if` branches and optionally finish with a catch-all `else` (S6):

```cpp
if (logical expression1) {
    C++ statements;
}
else if (logical expression2) {
    C++ statements;
} // many other else if {...}
else if (logical expressionN) {
    C++ statements;
}
else {
    // fallback statements
}
```

At runtime, conditions are tested top-to-bottom; as soon as one condition evaluates to true, its block executes and the rest of the chain is skipped (S6).

### 1.5 Exercise 1 — EVN tiered electricity billing

Slide 7 poses **Exercise 1**:

- **Input:** an integer representing electricity consumed last month in **kWh**.
- **Task:** using the tiered-utility rate table from EVN (`https://www.evn.com.vn/c3/evn-va-khach-hang/Bieu-gia-ban-le-dien-9-79.aspx`), write a C++ program that computes and prints the total amount in VND to pay for that month, including **10% VAT** (S7).

> [!example] Supplementary — how marginal tiered billing works (Exercise 1)
> Because EVN's retail tariff can be updated over time (the slide intentionally links to EVN's live tariff page rather than hardcoding prices), let the 6 progressive residential tier widths be $50, 50, 100, 100, 100, \infty$ kWh (tiers `1–50`, `51–100`, `101–200`, `201–300`, `301–400`, `>400` kWh) with unit prices $p_1, p_2, \dots, p_6$ VND/kWh.
>
> **Key principle:** each tier price applies **only to the kWh falling inside that bracket**, not to the entire usage! For $k$ kWh consumed, the pre-VAT cost is a piecewise-linear function:
>
> $$
> \text{subtotal}(k) =
> \begin{cases}
> k p_1, & 0 \le k \le 50, \\
> 50 p_1 + (k - 50) p_2, & 50 < k \le 100, \\
> 50 p_1 + 50 p_2 + (k - 100) p_3, & 100 < k \le 200, \\
> \dots
> \end{cases}
> $$
>
> and the final bill with 10% VAT is $\text{total}(k) = 1.10 \times \text{subtotal}(k)$. This avoids discontinuous jumps at bracket boundaries (`50` vs. `51` kWh).

## 2. The switch...case statement

### 2.1 Multi-way selection and equivalence to else-if

The **`switch` statement** is another C++ selection construct that chooses which block of statements to execute from a list of discrete candidate values, avoiding deeply nested `if-else` chains and supporting **multi-way decisions** (S8).

Slide 9 compares the `switch` syntax side by side with its `else-if` equivalent:

```cpp
// switch...case syntax (S9)
switch (expression) {
    case <value1>:
        C++ statements;
        break;
    case <value2>:
        C++ statements;
        break;
    // other cases...
    default:
        C++ statements;
}
```

```cpp
// else-if equivalent (S9)
if (expression == value1) {
    C++ statements;
}
else if (expression == value2) {
    C++ statements;
}
// other else-ifs...
else {
    C++ statements;
}
```

### 2.2 The grade example and default clause

Slide 10 demonstrates `switch` on a `char grade` input (note: the slide uses curly quotes on `'B’`–`'F’` from presentation formatting; valid C++ requires straight ASCII single quotes as shown below):

```cpp
char grade;
cout << "Enter the grade..." << endl;
cin >> grade;
switch (grade) {
    case 'A': cout << "Excellent" << endl;
              cout << "Keep up the good work!";
              break;
    case 'B': cout << "Very Good";
              break;
    case 'C': cout << "Passing";
              break;
    case 'D':
    case 'F': cout << "Too Bad";
              break;
    default:  cout << "No match was found... ";
}
```

Key behaviors explained on S11:

- When `switch` executes, the value of `grade` is checked against each `case` label; execution jumps to the statements following the colon `:` of the matching `case` (S11).
- Notice `case 'D':` has no body or `break` of its own, so `'D'` and `'F'` share the action `"Too Bad"` (S10).
- C++ provides the **`default`** clause for when no `case` matches; if there is **no `default` block** and no `case` matches, **no action takes place at all** (S11).

### 2.3 Fall-through and the break statement

Slide 12 highlights how C++ differs from Pascal:

- Unlike Pascal, matching a `case` in C++ does **not** automatically exit the `switch` at the next `case` label — you must use **`break;`** to exit (S12).
- If `break;` is omitted, execution performs **fall-thru** (`fall-through`): it ignores subsequent `case` label checks and executes every statement in the following cases until a `break;` (or the closing `}`) is reached (S12).
- If fall-through is **intentional** (as with `case 'D':` above, or in multi-step accumulation), you should write a comment stating that the drop-through is intentional (S12).

> [!note] Supplementary — C++17 `[[fallthrough]]` attribute
> Modern compilers (`g++ -Wall -Wextra`) warn on implicit fall-through because missing `break;` is a frequent bug. Besides writing a comment such as `// intentional fall through`, C++17 provides the standard attribute `[[fallthrough]];` to tell both the reader and the compiler that dropping into the next `case` is deliberate.

### 2.4 Permitted types and case-label rules

Slide 13 states the type constraints for `switch`:

- **Rule of thumb:** `switch` works on **integers** (`int`, `short`, `long`, etc.) and **characters** (`char`) (S13) — more generally, integral and enumeration types in C++.
- **Not permitted:** you cannot `switch` on **floating-point types** (`float`, `double`) or **strings** (character strings / `std::string`) (S13).
- **Matching & uniqueness:** the type of the expression after `switch` must match/be compatible with the constant expressions after each `case`, and **no two `case` labels may have the same value** (S13).

### 2.5 Comparing fall-through vs. break (asterisk example)

Slides 14 and 15 contrast the exact same `switch` with and without `break`:

```cpp
// Slide 14: intentional fall-through (no break)
int count;
cout << "Please enter the number of asterisks:";
cin >> count;
switch (count) { // these { } are mandatory!
    case 1: cout << "*"; // intentional drop thru
    case 2: cout << "**";
    case 3: cout << "***";
    case 4: cout << "****";
    default: cout << "!";
}
cout << endl;
```

```cpp
// Slide 15: with break
int count;
cout << "Please enter the number of asterisks:";
cin >> count;
switch (count) { // these { } are mandatory!
    case 1: cout << "*";    break;
    case 2: cout << "**";   break;
    case 3: cout << "***";  break;
    case 4: cout << "****"; break;
    default: cout << "!";
}
cout << endl;
```

Note the comment on S14–S15: the braces `{ }` around the `switch` body are **mandatory** even if there is only one `case`.

> [!example] Supplementary — tracing S14 vs. S15 outputs
> Compiled and verified with `g++ -std=c++17`:
>
> | Input `count` | Output without `break` (S14) | Output with `break` (S15) |
> | --- | --- | --- |
> | `1` | `**********!` (1+2+3+4 stars + `!`) | `*` |
> | `2` | `*********!` (2+3+4 stars + `!`) | `**` |
> | `3` | `*******!` (3+4 stars + `!`) | `***` |
> | `4` | `****!` (4 stars + `!`) | `****` |
> | `5` (or `0`) | `!` | `!` |
>
> Notice how on S14, even `default:` runs after `case 4:` because there is no `break;` before `default:`!

### 2.6 Exercises 2 and 3 — Fare and income tax calculators

**Exercise 2: Public Transport Fare Calculator** (S16):

- **Inputs:** `distance`, `time_of_day`, `age`, and `is_student`.
- **Rules:**
  - Base fare = `10,000 VND`.
  - Add `3,000 VND` per km beyond `5 km`.
  - If time is `"peak"` (6–9 AM or 4–7 PM), add `20%`.
  - If `age < 12` or `age >= 65`, apply a `50%` discount.
  - If `is_student` is true, apply an additional `10%` discount.

**Exercise 3: Income tax** (S17–S18):

Implement a C++ program to calculate monthly personal income salary tax in Vietnam (S17).

- **Inputs (S18):** monthly salary and number of family dependent members.
- **Deductions (S18):** self deduction is `9` million VND; each dependent-member deduction is `3.6` million VND.
- **Tax brackets table (S17):**

| Tier (Bậc) | Annual taxable income (million VND) | Monthly taxable income (million VND) | Tax rate (%) |
| --- | --- | --- | --- |
| 1 | Up to 60 | Up to 5 | 5 |
| 2 | Over 60 – 120 | Over 5 – 10 | 10 |
| 3 | Over 120 – 216 | Over 10 – 18 | 15 |
| 4 | Over 216 – 384 | Over 18 – 32 | 20 |
| 5 | Over 384 – 624 | Over 31 – 52 *(see note below)* | 25 |
| 6 | Over 624 – 960 | Over 52 – 80 | 30 |
| 7 | Over 960 | Over 80 | 35 |

- **Output (S18):** total salary tax to pay per month.

> [!example] Supplementary — verified C++ solutions and edge-case notes for Exercises 2 & 3
> Two modeling details to check before coding:
> 1. **Exercise 2 discount stacking:** applying a 50% discount (`*= 0.50`) and then an "additional 10% discount" (`*= 0.90`) gives $0.50 \times 0.90 = 0.45$ of the pre-discount fare (multiplicative). Under an additive interpretation ($1 - 0.50 - 0.10 = 0.40$), a qualifying child/senior student would pay $40\%$ instead of $45\%$; clarify which rule a specification expects.
> 2. **Exercise 3 Tier 5 label on S17:** the image on S17 prints `Trên 31 - 52` for Tier 5 monthly taxable income, which is a typographic slip for `32 - 52` (since $384 / 12 = 32$ and Tier 4 ends at `32`). The implementation below uses `32.0` so there is no gap or overlap between Tier 4 and Tier 5. Notice also that if `taxable <= 0`, tax is `0`.
>
> ```cpp
> #include <iostream>
> #include <iomanip>
> #include <string>
> using namespace std;
>
> double compute_fare(double distance, const string& time_of_day, int age, bool is_student) {
>     double fare = 10000.0;
>     if (distance > 5.0) {
>         fare += (distance - 5.0) * 3000.0;
>     }
>     if (time_of_day == "peak") {
>         fare *= 1.20;
>     }
>     if (age < 12 || age >= 65) {
>         fare *= 0.50;
>     }
>     if (is_student) {
>         fare *= 0.90;
>     }
>     return fare;
> }
>
> double compute_monthly_tax(double salary_mil, int dependents) {
>     double taxable = salary_mil - (9.0 + 3.6 * dependents);
>     if (taxable <= 0.0) {
>         return 0.0;
>     }
>     double tax = 0.0;
>     if (taxable <= 5.0) {
>         tax = taxable * 0.05;
>     } else if (taxable <= 10.0) {
>         tax = 5.0 * 0.05 + (taxable - 5.0) * 0.10;
>     } else if (taxable <= 18.0) {
>         tax = 5.0 * 0.05 + 5.0 * 0.10 + (taxable - 10.0) * 0.15;
>     } else if (taxable <= 32.0) {
>         tax = 5.0 * 0.05 + 5.0 * 0.10 + 8.0 * 0.15 + (taxable - 18.0) * 0.20;
>     } else if (taxable <= 52.0) {
>         tax = 5.0 * 0.05 + 5.0 * 0.10 + 8.0 * 0.15 + 14.0 * 0.20 + (taxable - 32.0) * 0.25;
>     } else if (taxable <= 80.0) {
>         tax = 5.0 * 0.05 + 5.0 * 0.10 + 8.0 * 0.15 + 14.0 * 0.20 + 20.0 * 0.25
>               + (taxable - 52.0) * 0.30;
>     } else {
>         tax = 5.0 * 0.05 + 5.0 * 0.10 + 8.0 * 0.15 + 14.0 * 0.20 + 20.0 * 0.25
>               + 28.0 * 0.30 + (taxable - 80.0) * 0.35;
>     }
>     return tax;
> }
>
> int main() {
>     cout << fixed << setprecision(0);
>     cout << "Fare(8km, peak, 20, student): " << compute_fare(8.0, "peak", 20, true) << " VND\n";
>     cout << "Fare(10km, off-peak, 10, student): " << compute_fare(10.0, "off-peak", 10, true) << " VND\n";
>
>     cout << fixed << setprecision(3);
>     cout << "Tax(12.0M, 1 dep): " << compute_monthly_tax(12.0, 1) << " M VND\n";
>     cout << "Tax(25.0M, 1 dep): " << compute_monthly_tax(25.0, 1) << " M VND\n";
>     cout << "Tax(100.0M, 0 dep): " << compute_monthly_tax(100.0, 0) << " M VND\n";
>     return 0;
> }
> ```
>
> Verified output (`g++ -std=c++17`):
> - `Fare(8km, peak, 20, student): 20520 VND`
> - `Fare(10km, off-peak, 10, student): 11250 VND`
> - `Tax(12.0M, 1 dep): 0.000 M VND`
> - `Tax(25.0M, 1 dep): 1.110 M VND`
> - `Tax(100.0M, 0 dep): 22.000 M VND`

## 3. Program style

### 3.1 Why style matters

Clean program style is important because it produces programs that are **easier to read and easier to correct (debug and maintain)** (S19). Style encompasses four practical habits (S19):

- **indentation** (making block structure visually obvious, especially inside `if-else` and `switch`);
- **grouping like elements** (keeping declarations together and related operations together);
- **using blank lines** (separating logical phases such as input, computation, and output);
- **variables and program names** (choosing meaningful identifiers).

### 3.2 Poor style vs. better style

Slide 20 gives an example of **poor program style** — cramming statements onto arbitrary lines with erratic indentation (note: S20 also contains typographic curly quotes `”` and `“` from the slide editor):

```cpp
#include <iostream>
int main() { float celsius; float fahrenheit; cout <<"Please enter"
  <<" temperature in Celsius: " <<endl;
    cin >>celsius; fahrenheit = (celsius * 9.0/5.0) + 32.0; cout
    <<celsius;
    cout <<" Celsius = " <<fahrenheit; cout <<" Fahrenheit"; cout
    <<endl; return 0;}
```

Slide 20 asks: *"Is there any case we need our source code look like this?"* For human-maintained C++ source code, the answer is no; unreadable formatting only makes sense in machine-generated/minified build artifacts, never in hand-written code.

Slide 21 rewrites the exact same temperature conversion with **better program style** (cleaned here to use straight ASCII quotes so it compiles directly):

```cpp
#include <iostream>
using namespace std;
// This program converts temperatures......
int main()
{
    float celsius; // temp in celsius
    float fahr;    // temp in Fahrs

    // Read in the temperature in celsius
    cout << "Enter temperature in Celsius: " << endl;
    cin >> celsius;

    // Convert celsius to fahrenheits
    fahr = (celsius * 9.0 / 5.0) + 32.0;

    // Print the results
    cout << celsius << "Celsius =    " << fahr;
    cout << " Fahrenheit" << endl;

    return 0;
}
```

Compare S20 and S21: S21 aligns indentation uniformly, groups variable declarations at the top of `main()`, separates input, calculation, and output with blank lines, and adds short comments explaining each phase (S21).

## 4. Conditional logic in Machine Learning: Decision Trees

### 4.1 From tabular data to nested if-else rules

Slides 22 and 23 connect introductory C++ branching to machine learning (`if... else in Machine Learning!!!`). Slide 22 displays a classic 14-day **Play Golf** table with four **Predictors** (`Outlook`, `Temp.`, `Humidity`, `Windy`) and one **Target** (`Play Golf`: `Yes` or `No`):

| Day | Outlook | Temp. | Humidity | Windy | Play Golf |
| --- | --- | --- | --- | --- | --- |
| 1 | Rainy | Hot | High | False | No |
| 2 | Rainy | Hot | High | True | No |
| 3 | Overcast | Hot | High | False | Yes |
| 4 | Sunny | Mild | High | False | Yes |
| 5 | Sunny | Cool | Normal | False | Yes |
| 6 | Sunny | Cool | Normal | True | No |
| 7 | Overcast | Cool | Normal | True | Yes |
| 8 | Rainy | Mild | High | False | No |
| 9 | Rainy | Cool | Normal | False | Yes |
| 10 | Sunny | Mild | Normal | False | Yes |
| 11 | Rainy | Mild | Normal | True | Yes |
| 12 | Overcast | Mild | High | True | Yes |
| 13 | Overcast | Hot | Normal | False | Yes |
| 14 | Sunny | Mild | High | True | No |

Slide 23 transforms this dataset into a **Decision Tree** — a tree of conditional tests equivalent to nested `if...else if...else` statements:

```mermaid
flowchart TD
    O["Outlook"] -->|Sunny| W["Windy"]
    O -->|Overcast| Y1(["Yes"])
    O -->|Rainy| H["Humidity"]
    W -->|FALSE| Y2(["Yes"])
    W -->|TRUE| N1(["No"])
    H -->|High| N2(["No"])
    H -->|Normal| Y3(["Yes"])
```

Slide 23 highlights two central algorithmic questions for building a decision tree automatically from data (inviting students to explore decision-tree papers further):

- **Which property to check first?** (Here `Outlook` is chosen as the root test, and `Temp.` is not even needed.)
- **In which order?** (Under `Sunny`, check `Windy`; under `Rainy`, check `Humidity`; under `Overcast`, decide `Yes` immediately.) (S23)

> [!example] Supplementary — translating Slide 23's Decision Tree into C++
> Notice that every root-to-leaf path in the tree above is literally a branch of a nested `if...else if...else` statement:
>
> ```cpp
> string play_golf(const string& outlook, const string& humidity, bool windy) {
>     if (outlook == "Sunny") {
>         if (windy) {
>             return "No";
>         } else {
>             return "Yes";
>         }
>     } else if (outlook == "Overcast") {
>         return "Yes";
>     } else { // outlook == "Rainy"
>         if (humidity == "High") {
>             return "No";
>         } else { // humidity == "Normal"
>             return "Yes";
>         }
>     }
> }
> ```
>
> Testing this function against all 14 rows of Slide 22 (in Section 5's Python script) matches every row (`14/14`). In machine learning algorithms such as ID3 or C4.5, the attribute to test first is chosen using measures like **information gain** (entropy reduction) so the resulting `if-else` tree is as shallow and accurate as possible.

## 5. Supplementary — Condition evaluation, fall-through, and decision-tree simulation in Python

The Python script below uses only the standard library to simulate three key mechanisms from this lecture: (1) C++-style non-zero truthiness and **short-circuit evaluation** (`&&` / `||` guards), (2) `switch...case` **fall-through** vs. `break` from Slides 14–15, and (3) verifying the **Decision Tree** from Slide 23 against all 14 training rows of Slide 22.

```python
# 1. C++-style truthiness (non-zero is true, 0 is false) and short-circuiting
log = []


def probe(name, value):
    log.append(f"{name}={value}")
    return value != 0


log.clear()
res_and = probe("A", 0) and probe("B", 1)
print("AND short-circuit:", res_and, "evaluated:", log)

log.clear()
res_or = probe("A", -5) or probe("B", 0)
print("OR short-circuit:", res_or, "evaluated:", log)

for x in (0, 2, 5):
    safe = (x != 0) and (10 // x > 2)
    print(f"guard x={x}: {safe}")


# 2. switch...case fall-through simulator (Slides 14 and 15)
def simulate_switch_asterisks(count, use_break):
    cases = [
        (1, "*"),
        (2, "**"),
        (3, "***"),
        (4, "****"),
    ]
    out = []
    matched = False
    for val, text in cases:
        if matched or count == val:
            matched = True
            out.append(text)
            if use_break:
                return "".join(out)
    out.append("!")
    return "".join(out)


print("Fall-thru (Slide 14):", [simulate_switch_asterisks(c, False) for c in range(1, 6)])
print("With break (Slide 15):", [simulate_switch_asterisks(c, True) for c in range(1, 6)])


# 3. Decision tree (Slide 23) tested against Play Golf dataset (Slide 22)
dataset = [
    ("Rainy", "Hot", "High", False, "No"),
    ("Rainy", "Hot", "High", True, "No"),
    ("Overcast", "Hot", "High", False, "Yes"),
    ("Sunny", "Mild", "High", False, "Yes"),
    ("Sunny", "Cool", "Normal", False, "Yes"),
    ("Sunny", "Cool", "Normal", True, "No"),
    ("Overcast", "Cool", "Normal", True, "Yes"),
    ("Rainy", "Mild", "High", False, "No"),
    ("Rainy", "Cool", "Normal", False, "Yes"),
    ("Sunny", "Mild", "Normal", False, "Yes"),
    ("Rainy", "Mild", "Normal", True, "Yes"),
    ("Overcast", "Mild", "High", True, "Yes"),
    ("Overcast", "Hot", "Normal", False, "Yes"),
    ("Sunny", "Mild", "High", True, "No"),
]


def decide_golf(outlook, humidity, windy):
    if outlook == "Sunny":
        return "No" if windy else "Yes"
    elif outlook == "Overcast":
        return "Yes"
    else:
        return "No" if humidity == "High" else "Yes"


correct = sum(decide_golf(o, h, w) == target for o, _, h, w, target in dataset)
print(f"Decision tree accuracy on Slide 22 table: {correct}/{len(dataset)}")
# AND short-circuit: False evaluated: ['A=0']
# OR short-circuit: True evaluated: ['A=-5']
# guard x=0: False
# guard x=2: True
# guard x=5: False
# Fall-thru (Slide 14): ['**********!', '*********!', '*******!', '****!', '!']
# With break (Slide 15): ['*', '**', '***', '****', '!']
# Decision tree accuracy on Slide 22 table: 14/14
```

## Common misconceptions and important distinctions

- **Semicolon after `if (...)`:** `if (i > 0);` is not a syntax error by itself — it creates an empty `if` body and turns the next statement into an unconditional statement (S5).
- **`=` vs. `==` in conditions:** because any non-zero integer is truthy in C++ (S5), writing `if (x = 5)` instead of `if (x == 5)` assigns `5` to `x` and always evaluates to true!
- **Dangling `else`:** indentation does not control grouping in C++. An `else` always pairs with the **nearest** preceding unmatched `if`, not the outermost one (S5). Always use `{ }` to make nesting unambiguous.
- **Fall-through does not re-check `case` labels:** once a `case` matches, omitting `break;` causes execution to run straight through all subsequent `case` bodies **ignoring their `case` conditions** until a `break;` or `}` (S12, S14).
- **`switch` cannot test ranges, floats, or strings:** use `if...else if` for inequalities (`x < 12`, `taxable <= 18.0`), floating-point expressions, or `std::string` comparisons; reserve `switch` for discrete integer or `char` constants with unique labels (S13).
- **Tiered billing is marginal, not flat:** in progressive electricity or income tax tables (S7, S17–S18), entering a higher tier applies the higher rate **only to the slice above the threshold**, never to the entire amount.

## Summary

- **`if` / `if-else` / `if...else if` (S3–S6):** evaluate conditions where non-zero is true and `0` is false; omit semicolons after `if`/`else`; wrap multi-statement branches in `{ }`; remember `else` binds to the nearest unmatched `if`.
- **`switch...case` (S8–S15):** provides multi-way branching on integer or `char` expressions with unique constant `case` labels and an optional `default`. Execution falls through from one `case` to the next unless `break;` exits the `switch` — document intentional fall-through with a comment.
- **Applied exercises (S7, S16–S18):** progressive utility billing, public transport fare rules, and Vietnam personal income tax all combine `if...else if` tier checks and compound boolean conditions.
- **Program style (S19–S21):** consistent indentation, grouping, blank lines, and meaningful names directly improve readability and debugging.
- **Decision trees (S22–S23):** supervised learning builds a tree of attribute tests from data that corresponds directly to nested `if-else` statements.

## Review questions

1. In C++, how does `if (expr)` decide whether `expr` is true or false? What happens in `if (-3)` and `if (0)`?
2. Why does `if (i > 0); a = a + i; else; a = a - i;` fail to compile, and what bug would remain even without the `else` branch?
3. Explain the dangling-`else` rule on Slide 5 and show how `{ }` fixes ambiguity.
4. Compare `switch...case` and `if...else if`: when is `switch` disallowed in C++?
5. In Slide 14's `switch (count)` without `break;`, what is printed when `count` is `2`, and why does `default:` also run?
6. Why does Slide 10 put `case 'D':` immediately above `case 'F':` with no statements in between?
7. In progressive income tax or EVN electricity billing, why is computing `total = taxable * highest_rate` incorrect?
8. Name the four elements of program style listed on Slide 19.
9. In Slide 23's Decision Tree, trace the prediction for `(Outlook = Rainy, Temp = Mild, Humidity = Normal, Windy = True)` and express the full tree as nested `if-else` rules.

> [!question]- Short answers
> 1. Any non-zero value is treated as true and `0` is false. `if (-3)` executes its body; `if (0)` skips its body.
> 2. The `;` after `if (i > 0)` terminates the `if` with an empty body, so `a = a + i;` executes unconditionally and the following `else` has no matching `if` (compile error). Removing `else` would compile silently while always executing `a = a + i;`.
> 3. `else` binds to the nearest preceding unmatched `if`. Wrapping the inner `if` in `{ }` forces `else` to pair with the outer `if` if intended.
> 4. `switch` only accepts integral/enum types (`int`, `char`, etc.) and unique constant `case` labels; it is disallowed for floating-point types (`float`, `double`), strings, and range conditions.
> 5. `*********!` (`**` from `case 2`, `***` from `case 3`, `****` from `case 4`, and `!` from `default`), because without `break;`, execution falls through every remaining label without checking it.
> 6. To make `'D'` and `'F'` share the exact same output (`"Too Bad"`) via intentional fall-through.
> 7. Because tiered schedules are marginal: lower slices of consumption or income are still taxed/billed at the lower tier rates, and only the portion above each threshold uses the higher rate.
> 8. Indentation, grouping like elements, using blank lines, and meaningful variables and program names.
> 9. `Outlook == "Rainy"` branches to `Humidity`, and `Humidity == "Normal"` predicts `Yes` (matching Row 11 of Slide 22). Each path from root (`Outlook`) to a leaf (`Yes`/`No`) becomes one branch of a nested `if...else if...else`.

## References

- Lecture slides: `CS160_Week3a.pdf` ("Week 3a: Conditional statements", slides 1–23, private course material, not published).
- CS160 syllabus: `APCS_CS160_Course syllabus_2025.pdf`, §5 Teaching plan (Topic 3: Selective execution) and §7 Textbooks (private).
- Stephen Prata, *C++ Primer Plus*, 6th ed., SAMS, 2011 — Chapter 6, "Branching Statements and Logical Operators" (covering `if`, `if else`, `if else if else`, logical operators, and `switch`; observation matching syllabus §7).
- Walter Savitch, *Absolute C++*, 6th ed., Addison Wesley (listed in syllabus §7).

Previous: [[Courses/CS160/Lecture-2-1-IO-Formatting-and-Text-Files|Lecture 2.1]] · Course: [[Courses/CS160/index|CS160]]
