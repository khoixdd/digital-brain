---
title: Lecture 3.1 — Conditional Statements and Program Style
note_id: programming-and-algorithms-conditional-statements
lang: en
type: article
order: 31
sources:
  - "Programming: weekly slides 3a (local source) (slides 1–23)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Stephen Prata, C++ Primer Plus, 6th ed., Chapter 6 ("Branching Statements and Logical Operators")
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - programming-and-algorithms
  - conditionals
  - control-flow
  - cpp
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> - **Source.** The lecture slides `Programming: weekly slides 3a (local source)`. **(S12)** means "slide 12".
> - **Lecture vs. extra help.** Normal text explains what the slides say. Boxes titled **Supplementary** are extra help that is not on the slides. Boxes titled **Going further** are optional.
> - **Every program here was compiled and run** with `g++ -std=c++17`; the output shown is the real output.
> - **Status.** Not yet checked line by line against the slides by the site owner.

## Why this lecture matters

Until now, every program ran the same statements, top to bottom, whatever the input. Real programs must **choose**: charge a child half price, print "Excellent" only for an A, refuse a division by zero. This lecture gives you the two C++ tools for choosing, `if … else` and `switch`, and ends with how to lay out code so that you and others can read it.

The lecture in four parts:

1. `if`, `if … else`, and chains of `else if` (S3–S7);
2. `switch … case`, including "fall-through" (S8–S15);
3. three practice exercises (S16–S18);
4. program style, and a glimpse of `if … else` in machine learning (S19–S23).

**Before you start:** [[Library/programming-and-algorithms/cpp-overview-and-basics|Lecture 1.3]] (comparison and logic operators: `==`, `<`, `&&`, `||`, `!`).

## 1. `if` and `if … else`

### 1.1 One alternative or two

An `if` statement runs a statement **only when a condition is true** (S3):

```cpp
if (logical expression)
    single C++ statement;
```

With `else`, it chooses **between two alternatives** (S3):

```cpp
if (logical expression)
    C++ statement1;
else
    C++ statement2;
```

```mermaid
flowchart TD
  C{"logical expression"} -- true --> S1["statement1"]
  C -- false --> S2["statement2"]
  S1 --> N["next statement"]
  S2 --> N
```

To run **several** statements in a branch, group them into a block with braces (S4):

```cpp
//single statement            //compound statements
if (t%2==0)                   if (n>0) {
    sum /= t;                     a *= 2;
else                              b = a+n;
    sum *= t;                 }
                              else {
                                  //do something else
                              }
```

> [!example] Supplementary — Even or odd
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     int n;
>     cout << "Enter an integer: ";
>     cin >> n;
>     if (n % 2 == 0)
>         cout << n << " is even" << endl;
>     else
>         cout << n << " is odd" << endl;
>     return 0;
> }
> ```
>
> Runs with inputs `7` and `-4`:
>
> ```text
> Enter an integer: 7 is odd
> Enter an integer: -4 is even
> ```
>
> `n % 2` is the remainder after dividing by 2; it is 0 exactly for even numbers.

### 1.2 Rules and traps

How C++ reads the condition, and common mistakes (S5):

- the condition is **true if it is non-zero** and **false if it is 0**;
- the condition **must be in parentheses**: `if i<n` is wrong;
- `if (1)` is always true;
- **no `;` right after `if (…)` or `else`**: `if (i>0);` gives the `if` an **empty body**, so the next line always runs; `else;` is also wrong;
- `if … else` statements can be **nested**, and **an `else` belongs to the nearest `if`** before it.

```cpp
if (i>0)       //nested
    if (a>b)
        a -= b;
    else       // goes with "if (a>b)", the nearest if
        a += b;
```

> [!example] Supplementary — Where does the `else` go?
> The indentation suggests nothing; only the rule decides. With `i > 0`, the inner `if … else` runs; with `i <= 0`, **nothing** runs, because the `else` belongs to the inner `if`.
>
> | Input `i a b` | What happens | Printed `a` |
> | --- | --- | --- |
> | `1 5 3` | i > 0, a > b → `a -= b` | 2 |
> | `1 3 5` | i > 0, a ≤ b → `a += b` | 8 |
> | `0 3 5` | i ≤ 0 → nothing | 3 |
>
> These are the real outputs of the code above with `cin >> i >> a >> b;` and `cout << a`. The compiler even warns "suggest explicit braces to avoid ambiguous 'else'". **Use braces** when you nest, and the question never arises.

> [!warning] Supplementary — The `=` vs `==` trap
> `if (x = 5)` **assigns** 5 to `x`, and 5 is non-zero, so the condition is always true. To compare, write `if (x == 5)`.

> [!question]- Check yourself
> What does this print when `x` is 3?
> ```cpp
> if (x > 5);
>     cout << "big";
> ```
>
> **Answer.** `big`. The `;` after `if (x > 5)` is an empty body, so the `cout` line is not part of the `if` and always runs (S5).

### 1.3 Chains of `else if`

For **more than two** cases, chain `else if`; the final `else` catches everything else (S6):

```cpp
if (logical expression1) {
        C++ statements;
}
else if (logical expression2) {
        C++ statements;
} //many other else if {...}
else if (logical expressionN) {
        C++ statements;
}
else {...}
```

The conditions are tested **from the top**, and **only the first true branch** runs.

### 1.4 Exercise 1: an electricity bill

Read the electricity used last month in **kWh**; using **EVN's tiered rate table** (the slide links to EVN's retail price page), print the total to pay in VND, including **10% VAT** (S7).

> [!example]- Supplementary — One solution (try first!)
> **Idea: tiered means "by slices".** EVN charges a different price for each slice of consumption: the first 50 kWh at price 1, the next 50 at price 2, then slices of 100 kWh (101–200, 201–300, 301–400) and everything above 400. Each price applies **only to the kWh inside its slice**. For 150 kWh: 50 × p1 + 50 × p2 + 50 × p3.
>
> The prices below are **made-up round numbers for illustration**; EVN changes its prices, so copy the current ones from its page.
>
> ```cpp
> #include <iomanip>
> #include <iostream>
> using namespace std;
>
> int main() {
>     // ILLUSTRATIVE prices in VND per kWh for the 6 tiers.
>     // Replace them with the current prices from EVN's tariff page.
>     const double p1 = 2000, p2 = 2100, p3 = 2400, p4 = 3000, p5 = 3300, p6 = 3500;
>
>     int kwh;
>     cout << "Electricity used (kWh): ";
>     cin >> kwh;
>
>     double cost;
>     if (kwh <= 50)
>         cost = kwh * p1;
>     else if (kwh <= 100)
>         cost = 50 * p1 + (kwh - 50) * p2;
>     else if (kwh <= 200)
>         cost = 50 * p1 + 50 * p2 + (kwh - 100) * p3;
>     else if (kwh <= 300)
>         cost = 50 * p1 + 50 * p2 + 100 * p3 + (kwh - 200) * p4;
>     else if (kwh <= 400)
>         cost = 50 * p1 + 50 * p2 + 100 * p3 + 100 * p4 + (kwh - 300) * p5;
>     else
>         cost = 50 * p1 + 50 * p2 + 100 * p3 + 100 * p4 + 100 * p5 + (kwh - 400) * p6;
>
>     double total = cost * 1.10;            // add 10% VAT
>     cout << fixed << setprecision(0);      // whole VND, no exponent
>     cout << "To pay: " << total << " VND" << endl;
>     return 0;
> }
> ```
>
> Runs with inputs `30`, `50`, `51`, `150` and `450`:
>
> ```text
> Electricity used (kWh): To pay: 66000 VND
> Electricity used (kWh): To pay: 110000 VND
> Electricity used (kWh): To pay: 112310 VND
> Electricity used (kWh): To pay: 357500 VND
> Electricity used (kWh): To pay: 1375000 VND
> ```
>
> Check 150 kWh by hand: 50 × 2000 + 50 × 2100 + 50 × 2400 = 325 000; with VAT, 357 500. Notice that going from 50 to 51 kWh adds only 2 100 × 1.1 = 2 310 VND: a slice price never applies to the whole consumption.

## 2. `switch … case`

### 2.1 Choosing from a list

The **`switch` statement** picks which statements to run **from a list of possible cases**, instead of just two alternatives or a long chain of nested `if … else` (S8). It is made for **multi-way decisions**. Its syntax, next to the equivalent `else if` chain (S9):

```cpp
switch (expression) {               // if (expression==value1) {
   case <value1>:                   //    C++ statements;
      C++ statements;               // }
      break;                        // else if (expression==value2) {
   case <value2>:                   //    C++ statements;
      C++ statements;               // }
      break;                        // //other else-ifs...
   //other cases...                 // else {
   default:                         //    C++ statements;
      C++ statements;               // }
}
```

The slide's example (S10), with straight quotes (the slide shows curly closing quotes like `'B’`, which C++ does not accept):

```cpp
#include <iostream>
using namespace std;

int main() {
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
        case 'D':                        // no break: D falls through to F
        case 'F': cout << "Too Bad";
                  break;
        default:  cout << "No match was found... ";
    }
    cout << endl;
    return 0;
}
```

Output for inputs `A`, `B`, `D`, `F` and `Z` (after the prompt line):

```text
Excellent
Keep up the good work!
Very Good
Too Bad
Too Bad
No match was found... 
```

### 2.2 How `switch` decides

- The value of the expression is compared with each `case`; execution starts at the statement after the **matching case's colon** (S11).
- If no case matches, the **`default`** block runs; with no `default` and no match, **nothing happens** (S11).
- To leave the `switch` after a case, write **`break`** (S12).

### 2.3 Fall-through

Without `break`, execution **falls through**: it ignores the remaining case labels and runs the following statements until a `break` or the end of the `switch` (S12). If you use fall-through **on purpose**, say so in a comment (S12). That is why `'D'` above prints "Too Bad": it falls into the `'F'` case.

The slide's demonstration (S14–S15): the same `switch` without and with `break`.

```cpp
switch (count) { //these { } are mandatory!
   case 1: cout << "*"; //intentional drop thru
   case 2: cout << "**";
   case 3: cout << "***";
   case 4: cout << "****";
   default: cout << "!";
}
```

> [!example] Supplementary — Trace both versions
> Without `break` (S14), execution starts at the matching case and runs **everything below it**:
>
> | `count` | Output |
> | --- | --- |
> | 1 | `**********!` (1 + 2 + 3 + 4 stars, then `!`) |
> | 2 | `*********!` |
> | 3 | `*******!` |
> | 4 | `****!` |
> | 5 | `!` (no match: only `default`) |
>
> With a `break` after each case (S15), each input prints only its own line: 1 → `*`, 2 → `**`, 3 → `***`, 4 → `****`, 5 → `!`.
>
> These outputs were produced by running the S14 version. `g++ -Wextra` warns "this statement may fall through" on such code. In modern C++ you can mark intentional fall-through with `[[fallthrough]];`.

### 2.4 What `switch` can test

- `switch` works on **integers and characters** (S13).
- It **cannot** be used with floating-point types or with strings of characters (S13).
- Each `case` value must have the **same type** as the `switch` expression, and **no two cases may have the same value** (S13).

> [!question]- Check yourself
> Can you write `switch (price)` where `price` is a `double`? How would you handle "price below 100, between 100 and 500, above 500"?
>
> **Answer.** No: `switch` does not accept floating-point types (S13), and `case` labels must be single values anyway. Ranges need an `else if` chain: `if (price < 100) … else if (price <= 500) … else …`.

## 3. Exercises

**Exercise 2: public transport fare** (S16). Input: distance, time of day, age, and whether the passenger is a student. Rules:

- base fare 10,000 VND;
- add 3,000 VND per km **beyond 5 km**;
- at **peak time** (6–9 AM or 4–7 PM), add 20%;
- if **age < 12 or age ≥ 65**, apply a 50% discount;
- if the passenger **is a student**, apply an **additional** 10% discount.

> [!example]- Supplementary — One solution (try first!)
> We read the time as an hour 0–23 and treat peak time as 6:00–8:59 and 16:00–18:59; the slide does not say whether 9 AM itself is peak, so we state our choice. The two discounts are applied one after the other (× 0.5, then × 0.9).
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     double distance;     // km
>     int hour;            // 0..23, the time of day
>     int age;
>     bool isStudent;      // type 1 for true, 0 for false
>     cout << "Distance (km), hour (0-23), age, student (1/0): ";
>     cin >> distance >> hour >> age >> isStudent;
>
>     double fare = 10000;                           // base fare
>     if (distance > 5)
>         fare = fare + (distance - 5) * 3000;       // 3,000 VND per km beyond 5 km
>
>     bool peak = (hour >= 6 && hour < 9) || (hour >= 16 && hour < 19);
>     if (peak)
>         fare = fare * 1.20;                        // add 20%
>
>     if (age < 12 || age >= 65)
>         fare = fare * 0.50;                        // 50% discount
>     if (isStudent)
>         fare = fare * 0.90;                        // additional 10% discount
>
>     cout << "Fare: " << fare << " VND" << endl;
>     return 0;
> }
> ```
>
> Runs with inputs `3 10 30 0`, `8 7 30 0`, `8 7 10 1` and `12 17 70 0`:
>
> ```text
> Distance (km), hour (0-23), age, student (1/0): Fare: 10000 VND
> Distance (km), hour (0-23), age, student (1/0): Fare: 22800 VND
> Distance (km), hour (0-23), age, student (1/0): Fare: 10260 VND
> Distance (km), hour (0-23), age, student (1/0): Fare: 18600 VND
> ```
>
> Trace of the second run: 10 000 + 3 × 3 000 = 19 000; 7 AM is peak, so × 1.2 = 22 800. Third run: the same 22 800, then × 0.5 (age 10) = 11 400, then × 0.9 (student) = 10 260. Notice that the separate `if`s (not `else if`) let **several** rules apply to the same trip.

**Exercise 3: personal income tax** (S17–S18). Input: the **monthly salary** and the **number of dependents**. Deductions: **9 million VND** for yourself and **3.6 million VND** per dependent. Output: the tax to pay per month. The tax tiers from slide 17:

| Tier | Taxable income per year (million VND) | Taxable income per month (million VND) | Rate |
| --- | --- | --- | --- |
| 1 | up to 60 | up to 5 | 5% |
| 2 | over 60 – 120 | over 5 – 10 | 10% |
| 3 | over 120 – 216 | over 10 – 18 | 15% |
| 4 | over 216 – 384 | over 18 – 32 | 20% |
| 5 | over 384 – 624 | over 32 – 52 | 25% |
| 6 | over 624 – 960 | over 52 – 80 | 30% |
| 7 | over 960 | over 80 | 35% |

(S17) The slide prints tier 5 as "over 31 – 52"; that is a typing slip, since 384 / 12 = 32 and tier 4 ends at 32.

> [!example]- Supplementary — One solution (try first!)
> **Idea.** Taxable income = salary − 9 − 3.6 × dependents. Like the electricity bill, each rate applies **only to the slice** of income inside its tier. To avoid long formulas, precompute the tax on all the lower tiers: up to 5 → 0.25; up to 10 → 0.75; up to 18 → 1.95; up to 32 → 4.75; up to 52 → 9.75; up to 80 → 18.15 (million VND).
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     double salary;       // million VND per month
>     int dependents;
>     cout << "Monthly salary (million VND) and number of dependents: ";
>     cin >> salary >> dependents;
>
>     double taxable = salary - 9.0 - 3.6 * dependents;   // deductions from slide 18
>     double tax;
>     if (taxable <= 0)
>         tax = 0;
>     else if (taxable <= 5)
>         tax = taxable * 0.05;
>     else if (taxable <= 10)
>         tax = 5 * 0.05 + (taxable - 5) * 0.10;
>     else if (taxable <= 18)
>         tax = 0.75 + (taxable - 10) * 0.15;      // 0.75 = tax on the first 10 million
>     else if (taxable <= 32)
>         tax = 1.95 + (taxable - 18) * 0.20;
>     else if (taxable <= 52)
>         tax = 4.75 + (taxable - 32) * 0.25;
>     else if (taxable <= 80)
>         tax = 9.75 + (taxable - 52) * 0.30;
>     else
>         tax = 18.15 + (taxable - 80) * 0.35;
>
>     cout << "Taxable income: " << taxable << " million VND" << endl;
>     cout << "Tax per month:  " << tax << " million VND" << endl;
>     return 0;
> }
> ```
>
> Runs with inputs `8 0`, `20 0`, `30 1`, `50 2` and `120 0`:
>
> ```text
> Monthly salary (million VND) and number of dependents: Taxable income: -1 million VND
> Tax per month:  0 million VND
> Monthly salary (million VND) and number of dependents: Taxable income: 11 million VND
> Tax per month:  0.9 million VND
> Monthly salary (million VND) and number of dependents: Taxable income: 17.4 million VND
> Tax per month:  1.86 million VND
> Monthly salary (million VND) and number of dependents: Taxable income: 33.8 million VND
> Tax per month:  5.2 million VND
> Monthly salary (million VND) and number of dependents: Taxable income: 111 million VND
> Tax per month:  29 million VND
> ```
>
> Check the second run: 20 − 9 = 11 million taxable; 5 × 5% + 5 × 10% + 1 × 15% = 0.25 + 0.5 + 0.15 = 0.9 million. The deductions and tiers are the ones on the slides; tax rules change over time, so check the current regulation before using this for real.

## 4. Program style

### 4.1 Why style matters

A cleanly written program is **easier to read and to correct** (S19). Style includes **indentation**, **grouping** related statements, **blank lines**, and good **names** for variables and programs (S19).

Here is the same temperature converter in poor style (S20):

```text
#include <iostream>
int main() { float celsius; float fahrenheit; cout <<"Please enter”
  <<“ temperature in Celsius: " <<endl;
    cin >>celsius; fahrenheit = (celsius * 9.0/5.0) + 32.0; cout
    <<celsius;
    cout <<" Celsius = " <<fahrenheit; cout <<" Fahrenheit"; cout
    <<endl; return 0;}
```

The slide asks: is there any case where we want our source code to look like this? (S20) The answer is no. Even after fixing the curly quotes and adding `using namespace std;` so that it compiles, nobody can read or check it.

And in better style (S21), shown here with straight quotes and a space before "Celsius":

```cpp
#include <iostream>
using namespace std;
//This program converts temperatures from Celsius to Fahrenheit
int main()
{
    float celsius; //temp in celsius
    float fahr;    //temp in Fahrs

    //Read in the temperature in celsius
    cout << "Enter temperature in Celsius: " << endl;
    cin >> celsius;

    //Convert celsius to fahrenheits
    fahr = (celsius * 9.0 / 5.0) + 32.0;

    //Print the results
    cout << celsius << " Celsius = " << fahr;
    cout << " Fahrenheit" << endl;
    return 0;
}
```

With input `100`:

```text
Enter temperature in Celsius: 
100 Celsius = 212 Fahrenheit
```

> [!tip] Supplementary — A style checklist
> - One statement per line; indent the body of every `{ }`, `if` and `else` by the same amount (4 spaces is common).
> - A blank line between steps (read, compute, print), each with a short comment.
> - Names that say what they hold: `celsius`, not `c`; `totalPrice`, not `x`.
> - Braces around every `if`/`else` body, even a single line: it prevents the dangling-`else` and empty-body traps of section 1.2.

## 5. `if … else` in machine learning

The lecture closes with a look ahead (S22–S23). Slide 22 shows a classic **Play Golf** table: 14 days described by four **predictors** (Outlook, Temp, Humidity, Windy) and one **target** (Play Golf: Yes or No).

| Outlook | Temp | Humidity | Windy | Play Golf |
| --- | --- | --- | --- | --- |
| Rainy | Hot | High | False | No |
| Rainy | Hot | High | True | No |
| Overcast | Hot | High | False | Yes |
| Sunny | Mild | High | False | Yes |
| Sunny | Cool | Normal | False | Yes |
| Sunny | Cool | Normal | True | No |
| Overcast | Cool | Normal | True | Yes |
| Rainy | Mild | High | False | No |
| Rainy | Cool | Normal | False | Yes |
| Sunny | Mild | Normal | False | Yes |
| Rainy | Mild | Normal | True | Yes |
| Overcast | Mild | High | True | Yes |
| Overcast | Hot | Normal | False | Yes |
| Sunny | Mild | High | True | No |

Slide 23 turns the data into a **decision tree**, a tree of tests that is exactly a set of nested `if … else` statements:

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

The questions a machine-learning algorithm must answer are: **which property to check first**, and **in which order**? (S23) The slide invites you to read research papers on decision trees at home.

> [!example]- Supplementary — The tree as C++ code
> ```cpp
> #include <iostream>
> #include <string>
> using namespace std;
>
> int main() {
>     string outlook, humidity, windy;
>     cout << "Outlook (Sunny/Overcast/Rainy), Humidity (High/Normal), Windy (True/False): ";
>     cin >> outlook >> humidity >> windy;
>
>     string play;
>     if (outlook == "Overcast")
>         play = "Yes";
>     else if (outlook == "Sunny") {
>         if (windy == "True") play = "No";
>         else                 play = "Yes";
>     } else {                                    // Rainy
>         if (humidity == "High") play = "No";
>         else                    play = "Yes";
>     }
>     cout << "Play golf: " << play << endl;
>     return 0;
> }
> ```
>
> Runs with inputs `Sunny Normal True` and `Rainy Normal False`:
>
> ```text
> Outlook (Sunny/Overcast/Rainy), Humidity (High/Normal), Windy (True/False): Play golf: No
> Outlook (Sunny/Overcast/Rainy), Humidity (High/Normal), Windy (True/False): Play golf: Yes
> ```
>
> This tree classifies all 14 days of the table correctly; Temp is never needed. (`string` is covered in Lecture 4.)

## Exam focus

> [!tip] What a paper exam is likely to ask
> - **Trace `if`/`else` chains**, including the dangling `else` (it belongs to the nearest `if`) and the `;` after `if (…)` (S5).
> - **Trace a `switch` with and without `break`** (fall-through) (S10, S12, S14–S15).
> - **What `switch` can test**: integers and characters only (S13).
> - **Convert a `switch` into an `else if` chain** and back (S9).
> - **Tiered computations** (electricity, income tax): each rate applies only to its slice (S7, S17–S18).
> - **Style**: indentation, blank lines, names, braces (S19–S21).

## Common misconceptions and important distinctions

- **`;` after `if (…)`** gives an empty body; the next statement always runs (S5).
- **Indentation does not decide which `if` an `else` belongs to**: the nearest `if` does (S5). Use braces.
- **`=` is not `==`**: `if (x = 5)` assigns and is always true.
- **`else if` vs separate `if`s**: a chain runs at most one branch; separate `if`s can all run (Exercise 2).
- **Forgetting `break`** makes a `switch` fall through into the next cases (S12, S14).
- **`switch` only on integers and characters**, never on `double` or strings (S13).
- **Tiered prices apply per slice**, not to the whole amount (Exercises 1 and 3).

## Summary

| Idea | Code | Slides |
| --- | --- | --- |
| One alternative | `if (cond) stmt;` | S3 |
| Two alternatives | `if (cond) stmt1; else stmt2;` | S3–S4 |
| Several statements | `{ … }` around each branch | S4 |
| Truth | non-zero is true, 0 is false | S5 |
| Nesting | `else` goes with the nearest `if` | S5 |
| Many cases | `if … else if … else` | S6 |
| Multi-way choice | `switch (x) { case v: …; break; default: … }` | S8–S11 |
| Fall-through | without `break`, the next cases run too | S12, S14–S15 |
| `switch` types | integers and characters only | S13 |
| Style | indentation, grouping, blank lines, names | S19–S21 |
| Decision tree | nested `if … else` learned from data | S22–S23 |

## Key terms

| Term | Meaning in plain words |
| --- | --- |
| **condition** (logical expression) | an expression that is true or false |
| **branch** | one of the alternative paths an `if` or `switch` can take |
| **compound statement / block** | several statements grouped by `{ }` |
| **nested `if`** | an `if` inside another `if` |
| **dangling `else`** | an `else` whose `if` is unclear from the layout; it goes with the nearest `if` |
| **`switch`** | a statement that chooses among several cases by value |
| **`case` label** | one value a `switch` can match |
| **`default`** | the branch a `switch` runs when no case matches |
| **`break`** | leaves the `switch` (or a loop) immediately |
| **fall-through** | running on into the next cases because there was no `break` |
| **program style** | the layout and naming that make code readable |
| **decision tree** | a tree of tests, equivalent to nested `if … else`, built from data |

## Review questions

1. When is the condition of an `if` true? Give two syntax mistakes from slide 5.
2. In the nested example of slide 5, which `if` does the `else` belong to? What happens when `i` is 0?
3. Write an `if … else if … else` chain that prints "negative", "zero" or "positive".
4. In the grade example, why does `'D'` print "Too Bad"?
5. Trace the fall-through example of slide 14 for `count = 2`.
6. Which types can a `switch` test? Which can it not?
7. Why must a tiered electricity bill or income tax be computed slice by slice?
8. Name four elements of program style.
9. What does a decision tree have to do with `if … else`?

> [!question]- Short answers
> 1. When it is non-zero (S5). For example: missing parentheses (`if i<n`), a `;` right after `if (…)` (empty body), or `else;` (S5).
> 2. To the nearest one, `if (a>b)`. When `i` is 0, nothing runs (S5).
> 3. `if (x < 0) cout << "negative"; else if (x == 0) cout << "zero"; else cout << "positive";` (S6).
> 4. Case `'D'` has no statements and no `break`, so execution falls through to case `'F'` (S10, S12).
> 5. It starts at `case 2` and runs all the following cases: `**`, `***`, `****`, then `!`, printing `*********!` (S14).
> 6. Integers and characters; not floating-point types or strings (S13).
> 7. Each price or rate applies only to the part of the consumption or income inside its tier (S7, S17).
> 8. Indentation, grouping like elements, blank lines, meaningful variable and program names (S19).
> 9. A decision tree is a set of nested `if … else` tests, chosen automatically from data (S22–S23).

## References

- Lecture slides: `Programming: weekly slides 3a (local source)` (*Week 3a: Conditional statements*, slides 1–23), Programming & Algorithmic Thinking Introduction to Computer Science (course material, not published).
- Programming & Algorithmic Thinking syllabus: `Programming & Algorithmic Thinking syllabus (local source)`, §5 teaching plan.
- Stephen Prata, *C++ Primer Plus*, 6th ed., chapter 6 ("Branching Statements and Logical Operators").

Previous: [[Library/programming-and-algorithms/io-formatting-and-text-files|Lecture 2.1]] · Next: [[Library/programming-and-algorithms/decisions-and-boolean-logic|Topic 2]] · Course: [[Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
