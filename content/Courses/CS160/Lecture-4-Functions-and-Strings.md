---
title: "Lecture 4 — Functions and Strings"
note_id: cs160-lecture-4
lang: en
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "4"
order: 40
sources:
  - "CS160_Week4.pdf (slides 1–43)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Stephen Prata, C++ Primer Plus; Walter Savitch, Absolute C++, 6th ed. (syllabus §7)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs160, functions, strings, c-strings, pass-by-reference, lecture]
publish: true
---

> [!info] How to read this note
> **Source.** Lecture slides `CS160_Week4.pdf` (43 slides). A reference such as **(S12)** points to slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture content with slide references. Blocks and sections titled **Supplementary** contain explanations, call-stack traces, memory layouts, worked solutions, and verified code added for study; they are not part of the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Prerequisite.** [[Courses/CS160/Lecture-3-2-Repetition-and-Loops|Lecture 3.2]]: repetition structures (`while`, `do...while`, `for`) and loop control.

## Overview

In the CS160 course syllabus (§5), **Functions** (Topic 4: independent modules, functions with and without arguments) and **Character strings** (Topic 5: working with character strings) bridge basic control flow and composite data structures. Matching `CS160_Week4.pdf` to Topics 4–5 is inferred from the deck title (*Week 4: Functions & String*). After learning how to repeat computations with loops, this lecture asks two central questions: how do we package reusable tasks into **functions** that communicate safely with their callers, and how does C++ represent, read, and manipulate **character strings** in memory? **(S1–S2)**

**Learning objectives.** After this lecture you should be able to:

- explain why complex programs are decomposed into functions and write function prototypes and definitions in C++;
- distinguish between **formal arguments** (parameters) and **actual arguments**, and trace how **call by value** creates a local copy while **call by reference** (`&`) aliases the caller's variable;
- predict the output of mixed value/reference function calls by tracing stack frames;
- describe how **C-strings** are stored as contiguous `char` arrays terminated by `'\0'`, and explain why buffer overflow occurs when `cin >> str` exceeds `size - 1` characters;
- read strings safely with `cin.get()`, handle leftover delimiter characters in the input buffer, and use `<cstring>` (`<string.h>`) and `<cctype>` (`<ctype.h>`) routines to inspect, compare, and copy strings.

## 1. Introduction to Functions

### 1.1 Why decompose programs into functions?

In larger projects, the same block of statements often needs to be executed repeatedly in different places **(S3)**. Consider computing:

$$
S = a! + b! + c!
$$

for three given integers $a$, $b$, and $c$ **(S3)**. Without functions, the program duplicates the same factorial loop three separate times — once for `a`, once for `b`, and once for `c` — before summing `S = S1 + S2 + S3` **(S4)**. Repeating code like this creates two problems **(S3)**:

1. It takes more time and effort to write and maintain similar logic.
2. Any update or bug fix must be applied in multiple places.

Instead, we define a single common function `F(x)` that computes $x!$ and call it whenever needed (`S1 = F(a)`, `S2 = F(b)`, `S3 = F(c)`), eliminating code duplication **(S4)**.

> [!note] Supplementary — side benefit of `F(x)` in the slide flowchart
> Look closely at the left-hand flowchart on **(S4)**: each inline loop updates `a`, `b`, and `c` directly (`--a`, `--b`, `--c`), destroying their original values by the time `S = S1 + S2 + S3` is computed. On the right-hand side, `F(x)` operates on its own local parameter `x` (`--x`), leaving `a`, `b`, and `c` intact in the caller. Also remember in code that accumulators (`S1`, `S2`, `S3`, `T`) must be initialized to `1`, not `0`.

### 1.2 What is a C++ function?

A **function** in C++ is a named grouping of statements that performs a distinct task **(S5–S7)**:

- Functions can be called (invoked) from `main()` or from other functions anywhere in the program, so `main()` does not have to contain every line of code **(S5, S7)**.
- When designing algorithms, we divide a program into major tasks, where each major task is implemented as a function called by `main()` **(S6)**.
- **Arguments** (placed in parentheses after the function name) pass input data from the caller into the function; if no arguments are needed, the name is followed by empty parentheses `()` **(S7)**.
- **Return type** (`return_type`) specifies the type of data sent back by the function. If a function returns nothing, its return type is `void` **(S7)**.

## 2. Defining, Declaring, and Calling Functions

### 2.1 Function prototype vs. implementation

The syntax of a function closely resembles `main()`, and separates into two parts **(S8)**:

```cpp
// Function prototype / declaration
return_type func_name(<args>);

int main() {
    // Do something...
    return 0;
}

// Function implementation (definition)
return_type func_name(<args>) {
    <variable definitions>
    <executable statements>
    [return value;]
}
```

Conceptually, a function acts as a modular block: **input arrives via arguments**, the function body executes, and **output leaves via `return`** **(S8)**.

A function must always be **declared before it can be used** **(S9)**. Placing a one-line **function prototype** (function declaration — specifying the return type, function name, and argument types) near the top of the program lets `main()` and every other function see it, while the full **function implementation** can be placed anywhere else in the program (typically after `main()`) **(S8–S9)**.

### 2.2 Calling a function and suspending the caller

Defining a function does not run it: a function is executed only when **called** (invoked) from `main()` or another function **(S10)**. For example, calling the math library function `pow` **(S10)**:

```cpp
some_variable = pow(x, 3);
```

When `pow(x, 3)` runs, execution of `main()` (the **calling routine**) is **temporarily suspended**, control transfers to `pow` with the two **actual arguments** `x` and `3`, and once `pow` finishes, its floating-point result is returned to the calling routine where execution resumes **(S11)**.

The lecture illustrates this structure with the $S = a! + b! + c!$ program **(S12)**:

```cpp
// Function declaration / prototype
long long factorial(int x);

int main() {
    // Prepare & doSth
    // Function calls
    S1 = factorial(a);
    S2 = factorial(b);
    S3 = factorial(c);

    S = S1 + S2 + S3;
    // Print out & finish
    return 0;
}

// Function implementation
long long factorial(int x) {
    long long s = 1;
    while (x > 0) {
        s = s * x; // Note: slides S12 & S14 have typo `s = s*n;`
        --x;
    }
    return s;
}
```

> [!note] Supplementary — fixing the slide typo and visualizing the call stack
> On **(S12)** and **(S14)**, the slide body writes `s = s*n;` inside `while (x>0)`, which is a typo for `s = s*x;` because the parameter is named `x` (and in `main()`, `a, b, c, S1, S2, S3, S` must also be declared). Below is the flow of control on the **call stack** when `main()` calls `factorial(a)` with `a = 3`:
>
> ```mermaid
> sequenceDiagram
>     participant M as main() stack frame (a=3, b=4, c=5)
>     participant F as factorial(int x) stack frame
>     Note over M: main() suspends at S1 = factorial(a)
>     M->>F: Push frame, copy value 3 into x (x=3, s=1)
>     Note over F: Loop: s=1*3=3, x=2; s=3*2=6, x=1; s=6*1=6, x=0
>     F-->>M: Return 6, pop frame
>     Note over M: S1 becomes 6; main() resumes (a is still 3)
> ```
>
> **Verified C++ output** (`g++ -std=c++17` with `a=3, b=4, c=5`): `factorial(3) + factorial(4) + factorial(5)` prints `150` ($6 + 24 + 120 = 150$).

## 3. Arguments: Call by Value vs. Call by Reference

### 3.1 Formal arguments vs. actual arguments

To compute $x!$, `main()` sends the value of `x` into `factorial` via an argument and receives $x!$ back via `return` **(S13)**. Arguments must appear in the function header of **both** the prototype and the implementation **(S14)**.

- **Formal arguments** (parameters): the variables declared in the function header (such as `int x` in `long long factorial(int x)`). They behave like local variables inside the function, except that they receive their initial values from the caller **(S14–S15)**.
- **Actual arguments**: the values or expressions supplied in the function call site (such as `a` in `factorial(a)`, or `x` and `3` in `pow(x, 3)`) **(S11, S15)**.

When a **call by value** invocation executes **(S16–S18)**:

1. The compiler checks that the **number and type** of actual arguments match the formal arguments, and checks that the return type matches how the caller uses the result **(S17)**.
2. Actual argument values are **copied into local storage** belonging to the called function **(S16)**.
3. Modifying a formal argument changes **only the local copy**; the actual argument in the caller is never modified **(S16, S18)**.
4. Because the caller's argument cannot be modified, callers can pass **literals, constants, and arbitrary expressions** (like `pow(x, 3)` or `factorial(a + 1)`) without conflict. **Call by value is the default in C++** **(S18)**.

### 3.2 Call by value vs. call by reference

C++ supports two parameter-passing modes **(S19–S21)**:

| Feature | Call by value (default) | Call by reference (`&`) |
| --- | --- | --- |
| Syntax in header | `type param` **(S14, S18)** | `type& param` (written `&<argument>` on **(S21)**) |
| What is passed | A copy of the value into local storage **(S16, S19)** | Direct access (an alias) to the caller's variable **(S19, S21)** |
| Can it permanently modify the caller's variable? | No — changes stay local **(S16, S20)** | Yes — changes persist in the caller **(S19, S21)** |
| Allowed actual arguments | Variables, constants, literals, expressions **(S18, S20)** | **Variables only** (lvalues); constants and literals are forbidden **(S21)** |
| Returning data | Only via a single `return` value **(S20)** | Can pass information both in and out; ideal for **multiple return values** **(S19, S21)** |

### 3.3 Call-by-value and call-by-reference quizzes

**Quiz 1 — What is printed?** **(S22)**

```cpp
void exercise(int& x, int y);
int main() {
    int a = 4, b = 5;
    exercise(a, b);
    cout << a << " and " << b << endl;
    a = 4; b = 5;
    exercise(b, a);
    cout << a << " and " << b << endl;
    return 0;
}
void exercise(int& x, int y) {
    ++x;
    y = 2 * x;
}
```

Output on screen **(S22)**:

```text
5 and 5
4 and 6
```

**Quiz 2 — What is printed?** **(S23)**

```cpp
void numbers(int x, int & y);
void main() {
    int a = 10, b = 20;
    numbers(a, b);
    cout << a << " " << b << endl;
    numbers(b, a);
    cout << a << " " << b << endl;
}
void numbers(int x, int & y) {
    int b;
    x += 40;
    y += 55;
    b = 10;
}
```

Output on screen **(S23)**:

```text
10 75
65 75
```

> [!example] Supplementary — step-by-step trace of Quiz 1 and Quiz 2
> **Quiz 1 trace (`exercise(int& x, int y)`):**
>
> | Step | Call | `x` (reference) | `y` (value copy) | `main::a` | `main::b` | Printed |
> | --- | --- | --- | --- | --- | --- | --- |
> | Initial | — | — | — | `4` | `5` | — |
> | Call 1 | `exercise(a, b)` | alias of `main::a` | copy `5` | `4` $\to$ `5` (`++x`) | `5` (`y = 10` is local) | `5 and 5` |
> | Reset | `a = 4; b = 5;` | — | — | `4` | `5` | — |
> | Call 2 | `exercise(b, a)` | alias of `main::b` | copy `4` | `4` (`y = 12` is local) | `5` $\to$ `6` (`++x`) | `4 and 6` |
>
> **Quiz 2 trace (`numbers(int x, int& y)`):**
>
> | Step | Call | `x` (value copy) | `y` (reference) | Local `numbers::b` | `main::a` | `main::b` | Printed |
> | --- | --- | --- | --- | --- | --- | --- | --- |
> | Initial | — | — | — | — | `10` | `20` | — |
> | Call 1 | `numbers(a, b)` | `10` $\to$ `50` | alias of `main::b` | `10` (unrelated to `main::b`) | `10` | `20` $\to$ `75` | `10 75` |
> | Call 2 | `numbers(b, a)` | `75` $\to$ `115` | alias of `main::a` | `10` (local only) | `10` $\to$ `65` | `75` | `65 75` |
>
> Notice two subtleties in Quiz 2:
> 1. Inside `numbers`, `int b;` is a **local variable** in `numbers`'s stack frame — assigning `b = 10;` does **not** touch `main::b`.
> 2. Slide **(S23)** writes `void main()`, which some legacy compilers accepted, but standard C++ (`g++ -std=c++17`) requires `int main()`. Both quizzes were compiled and verified under `g++ -std=c++17` (with `int main()`) and produce `5 and 5` / `4 and 6` and `10 75` / `65 75`.

## 4. Character Strings (C-Strings)

### 4.1 Representation and memory layout of C-strings

There is **no built-in primitive `string` data type** in the core C++ language, although the C++ standard library provides a standardized `string` class (`std::string`) in `<string>` **(S24)**. In C and C++, a **string** (a sequence of characters such as a name or description) is fundamentally represented as an **array of characters** stored **sequentially in memory**, where each `char` occupies a single byte **(S24)**.

A **C-string** (null-terminated string) is an array of `char` ending with the special **terminating null character `'\0'`** **(S25)**. Because `'\0'` needs one slot at the end, the declaration pattern is **(S25)**:

```cpp
char <string_name>[<string_length> + 1];
```

Examples from **(S25)**:

```cpp
char str1[5];
char str2[]{"hello"};
```

Here `str1` reserves 5 bytes (holding up to 4 characters plus `'\0'`), while `str2` is automatically sized to 6 bytes (`'h'`, `'e'`, `'l'`, `'l'`, `'o'`, `'\0'`).

> [!note] Supplementary — C-string vs. `std::string` memory layout
> Comparing the raw C-string covered in detail in this lecture against the standard library `std::string` mentioned on **(S24)**:
>
> ```text
> C-string:  char str[5] = "hi";
>   Stack:   [ 'h' | 'i' | '\0' |  ?  |  ?  ]   (fixed 5-byte array; no length field; stops at '\0')
>
> std::string: std::string s = "hi";
>   Object:  [ data_ptr | size=2 | capacity=... ]  (manages buffer automatically; supports ==, =, +)
> ```
>
> With a raw `char[]` C-string, the programmer must manage capacity manually and never overwrite or omit `'\0'`. With `std::string`, resizing, assignment (`s1 = s2`), and comparison (`s1 == s2`) work safely out of the box.

### 4.2 Reading strings: `cin >>` vs. buffer overflow

For strings without whitespace (such as a single word or first name), you can use the extraction operator `>>` **(S26–S27)**:

```cpp
char str[5];
cin >> str;
```

When reading into a `char` array, `cin >> str` **(S27)**:

1. **Skips leading whitespace** (`' '`, `'\t'`, `'\n'`).
2. Reads characters **until the next whitespace character** is encountered.
3. **Automatically appends `'\0'`** after the last character read.

If the user enters `"hi"`, memory in `char str[5]` looks like **(S26)**:

```text
Index:   0     1     2     3     4
Value: ['h'] ['i'] ['\0'] [   ] [   ]
```

Because 5 bytes are allocated sequentially and 1 byte is reserved for `'\0'`, `char str[5]` can store **at most 4 characters** **(S28)**. If the user enters `"hello"` (5 characters) with `cin >> str;`, `cin` writes **(S29)**:

```text
Index:   0     1     2     3     4   |  5 (OUT OF BOUNDS!)
Value: ['h'] ['e'] ['l'] ['l'] ['o'] | ['\0']
```

Writing `'\0'` past index 4 places it into memory **not allocated for `str`** — a **buffer overflow** that can corrupt adjacent data or cause the program to crash (segmentation fault / core dump) **(S29)**. C++ does **not** perform automatic array bounds checking because it is designed as a low-level systems language that assumes the programmer manages bounds **(S30)**. Therefore, when input length is uncertain or may include spaces, we must use a safer input method **(S30)**.

### 4.3 Safe input with `cin.get()`

The `cin.get()` function has three forms **(S31–S33)**:

1. **Single-character form** **(S31)**:
   ```cpp
   char ch;
   ch = cin.get();
   // OR:
   cin.get(ch);
   ```
   Reads the very next character from the input buffer, **even if it is whitespace** **(S31)**.
2. **Two-argument and three-argument C-string forms** **(S32–S33)**:
   ```cpp
   char str[5];
   cin.get(str, 5);
   // OR:
   cin.get(str, 5, '\n');
   ```
   General form: `cin.get(string, max_size, delimiting_char);` **(S33)**. It reads at most **`max_size - 1` characters**, stopping early if `delimiting_char` (`'\n'` by default) is reached, and writes `'\0'` inside the array bounds **(S32)**. Because the delimiter does not have to be whitespace, this also lets us read sentences, full names, or multi-word lines **(S33)**.

**The `cin.get()` delimiter gotcha** **(S34)**:

Although `cin.get(str, max_size, delimiting_char)` never writes outside the array, **it leaves the delimiting character (and any unread characters on that line) in the input buffer** **(S34)**. If you do not remove it, the next `cin.get(...)` call will immediately stop on that leftover delimiter and read an empty string. Therefore, we must "eat" the delimiter using either **(S34)**:

```cpp
cin.get();                   // consumes one leftover delimiter (e.g. '\n')
// OR, safer if the line exceeded max_size - 1 characters:
while (cin.get() != '\n');   // consumes everything up to and including '\n'
```

> [!tip] Supplementary — `cin.get()` vs. `cin.getline()`
> In standard C++, `cin.getline(str, max_size, delim)` behaves like `cin.get(str, max_size, delim)` except that it **automatically extracts and discards** the delimiting character when the delimiter is reached before `max_size - 1` characters. However, if the input line is longer than `max_size - 1`, `cin.getline` sets the stream's `failbit`, whereas `cin.get` does not — so understanding `while (cin.get() != '\n');` from **(S34)** remains essential.

### 4.4 Accessing, iterating, displaying, and passing strings

Once stored in a `char` array, individual characters are accessed by index **(S35)**:

```cpp
str[3] = 'a';
```

To iterate through every character of a C-string, either stop when `str[i] == '\0'` or use `strlen(str)` **(S35)**:

```cpp
for (int i = 0; str[i] != '\0'; ++i) {
    // do something with str[i]
}
```

Displaying a C-string uses `cout << str;`, which prints characters sequentially until `'\0'` is reached **(S36)**. Without `'\0'`, `cout` continues reading past the array and outputs garbage bytes from adjacent memory **(S36)**.

To pass a C-string into a function, declare the parameter as a `char` array **(S37)**:

```cpp
void doSth(char str[]);
```

Unlike primitive scalar variables passed by value, **modifications to `str` inside `doSth` permanently alter the caller's array** **(S37)** (because an array argument passes the starting address of the array rather than copying all elements).

### 4.5 String comparison, copying, and character classification

Because an array name represents the **constant memory address of its first element**, two familiar operators fail for C-strings **(S38, S40)**:

1. **Do NOT compare with `==` or `!=`** **(S38)**:
   ```cpp
   char str1[10], str2[10];
   if (str1 == str2) // WRONG: compares two memory addresses, not string contents!
   ```
   Instead, include `<string.h>` (modern C++: `<cstring>`) and call `strcmp(first_array, second_array)` **(S39)**:
   - returns `0` if `first_array` and `second_array` have identical contents;
   - returns `< 0` if `first_array` is lexicographically less than `second_array`;
   - returns `> 0` if `first_array` is lexicographically greater than `second_array`.
2. **Do NOT copy with `=`** **(S40)**:
   ```cpp
   char str1[10], str2[10];
   str1 = str2; // ILLEGAL: cannot reassign the fixed address of an array!
   ```
   Instead, call `strcpy(str1, str2);` from `<string.h>` (`<cstring>`), which copies characters from `str2` into `str1` up to and including `'\0'` **(S40)** (ensure `str1` is large enough to hold `str2` plus `'\0'`).

**Character classification and case conversion (`<ctype.h>` / `<cctype>`)** **(S41)**:

| Category / Action | Characters | Function in `<ctype.h>` / `<cctype>` |
| --- | --- | --- |
| Whitespace | `' '`, `'\t'`, `'\n'`, `'\r'`, ... | `isspace(ch)` |
| Alphabet | `'A'–'Z'`, `'a'–'z'` | `isalpha(ch)` |
| Punctuation | `'.'`, `','`, `'?'`, `'!'`, ... | `ispunct(ch)` |
| Digit | `'0'–'9'` | `isdigit(ch)` |
| Lowercase letter | `'a'–'z'` | `islower(ch)` |
| Capitalize | `<char> - 32` (in ASCII for `'a'–'z'`) | `toupper(ch)` |

> [!example] Supplementary — verified C++17 demo of safe input, passing C-strings, and `<cstring>`/`<cctype>`
> ```cpp
> #include <iostream>
> #include <cstring>
> #include <cctype>
> #include <string>
> using namespace std;
>
> void to_upper_cstr(char str[]) {
>     for (int i = 0; str[i] != '\0'; ++i) {
>         str[i] = static_cast<char>(toupper(static_cast<unsigned char>(str[i])));
>     }
> }
>
> int main() {
>     char str[5];
>     cin.get(str, 5, '\n');
>     while (cin.get() != '\n'); // eat leftover characters and '\n'
>
>     char next_line[20];
>     cin.get(next_line, 20);
>     cin.get();
>     cout << "first=" << str << " (len=" << strlen(str)
>          << "), second=" << next_line << "\n";
>
>     char word[] = "hello";
>     to_upper_cstr(word);
>     cout << "upper: " << word << "\n";
>
>     string s1 = "apple", s2 = "banana";
>     cout << "s1 < s2: " << (s1 < s2)
>          << ", cstr strcmp < 0: " << (strcmp("apple", "banana") < 0) << "\n";
>     return 0;
> }
> ```
> Compiled with `g++ -std=c++17` and given input `"hello world\nsecond line\n"`, output:
> ```text
> first=hell (len=4), second=second line
> upper: HELLO
> s1 < s2: 1, cstr strcmp < 0: 1
> ```

## 5. In-Lecture String Exercises

The lecture concludes with seven C-string programming exercises **(S42–S43)**:

1. **Count vowels:** Given an input string, print the number of vowels in it **(S42)**.
2. **Count words:** Count and print the number of words in the string, where two words are separated by at least one space `' '` **(S42)**.
3. **Trim spaces:** Remove all redundant spaces at the beginning, at the end, and between words — e.g. `"  I  go   to  school  today.  "` $\to$ `"I go to school today."` **(S42)**.
4. **Substring check:** Given `str` and `str2`, check if `str2` is a substring of `str` **(S43)**.
5. **Palindrome check:** Check whether `str` is a palindrome **(S43)**.
6. **Remove duplicate characters:** Find and remove all duplicated characters in `str` while keeping only the first occurrence of each character **(S43)**.
7. **Find and replace:** Given `str`, `str1`, and `str2`, replace every occurrence of substring `str1` in `str` with `str2` **(S43)**.

> [!example]- Supplementary — worked solutions to the string exercises (S42–S43)
> All seven functions below were compiled and tested together with `g++ -std=c++17`:
>
> ```cpp
> #include <iostream>
> #include <cstring>
> #include <cctype>
> using namespace std;
>
> int count_vowels(const char str[]) {
>     int count = 0;
>     for (int i = 0; str[i] != '\0'; ++i) {
>         char ch = static_cast<char>(tolower(static_cast<unsigned char>(str[i])));
>         if (ch == 'a' || ch == 'e' || ch == 'i' || ch == 'o' || ch == 'u') {
>             ++count;
>         }
>     }
>     return count;
> }
>
> int count_words(const char str[]) {
>     int count = 0;
>     bool in_word = false;
>     for (int i = 0; str[i] != '\0'; ++i) {
>         if (str[i] != ' ') {
>             if (!in_word) {
>                 ++count;
>                 in_word = true;
>             }
>         } else {
>             in_word = false;
>         }
>     }
>     return count;
> }
>
> void trim_spaces(char str[]) {
>     int write = 0;
>     bool need_space = false;
>     for (int read = 0; str[read] != '\0'; ++read) {
>         if (str[read] != ' ') {
>             if (need_space && write > 0) {
>                 str[write++] = ' ';
>             }
>             str[write++] = str[read];
>             need_space = false;
>         } else if (write > 0) {
>             need_space = true;
>         }
>     }
>     str[write] = '\0';
> }
>
> int find_substring(const char str[], const char sub[]) {
>     if (sub[0] == '\0') return 0;
>     for (int i = 0; str[i] != '\0'; ++i) {
>         int j = 0;
>         while (str[i + j] != '\0' && sub[j] != '\0' && str[i + j] == sub[j]) {
>             ++j;
>         }
>         if (sub[j] == '\0') return i;
>     }
>     return -1;
> }
>
> bool is_palindrome(const char str[]) {
>     int left = 0;
>     int right = static_cast<int>(strlen(str)) - 1;
>     while (left < right) {
>         if (str[left] != str[right]) return false;
>         ++left;
>         --right;
>     }
>     return true;
> }
>
> void remove_duplicates(char str[]) {
>     bool seen[256] = {false};
>     int write = 0;
>     for (int read = 0; str[read] != '\0'; ++read) {
>         unsigned char ch = static_cast<unsigned char>(str[read]);
>         if (!seen[ch]) {
>             seen[ch] = true;
>             str[write++] = str[read];
>         }
>     }
>     str[write] = '\0';
> }
>
> void replace_all(const char src[], const char pat[], const char rep[], char out[]) {
>     int pat_len = static_cast<int>(strlen(pat));
>     int rep_len = static_cast<int>(strlen(rep));
>     int i = 0, out_i = 0;
>     if (pat_len == 0) {
>         strcpy(out, src);
>         return;
>     }
>     while (src[i] != '\0') {
>         int j = 0;
>         while (src[i + j] != '\0' && pat[j] != '\0' && src[i + j] == pat[j]) {
>             ++j;
>         }
>         if (j == pat_len) {
>             for (int k = 0; k < rep_len; ++k) {
>                 out[out_i++] = rep[k];
>             }
>             i += pat_len;
>         } else {
>             out[out_i++] = src[i++];
>         }
>     }
>     out[out_i] = '\0';
> }
> ```
>
> Verified test output on sample inputs (`"  I  go   to  school  today.  "`, `"racecar"`, `"hello"`, `"programming"`, and `replace_all("foo bar foo", "foo", "baz", out)`):
> ```text
> vowels: 7, words: 5
> trimmed: [I go to school today.]
> substr: 8
> pal racecar: 1, hello: 0
> no dup: progamin
> replaced: baz bar baz
> ```

## 6. Supplementary — Python Simulation of Call Stack and C-String Bounds

The standard-library Python script below simulates two core mechanisms from this lecture:

1. **Call-stack frames with value copies vs. mutable reference cells**, reproducing the exact behavior of Quiz 1 **(S22)** and Quiz 2 **(S23)**.
2. **Fixed-size 5-byte C-string buffer layout**, showing why `"hi"` fits with `'\0'`, why `"hello"` overflows `char str[5]` under `cin >>`, and how `cin.get(str, 5, '\n')` stops at `4` characters plus `'\0'` while leaving the unread tail and `'\n'` in the input stream.

```python
# Simulate C++ call-by-value vs. call-by-reference and C-string null-terminated buffers

class Cell:
    """Mutable memory slot representing a C++ variable on the stack."""
    def __init__(self, value):
        self.value = value


def exercise(x_ref, y_val):
    # x_ref aliases caller's Cell; y_val is a local copy
    x_ref.value += 1
    y_val = 2 * x_ref.value


def numbers(x_val, y_ref):
    # x_val is a local copy; y_ref aliases caller's Cell; local b is isolated
    x_val += 40
    y_ref.value += 55
    b = 10
    _ = b


def simulate_cstr_cin_get(stream, max_size, delim="\n"):
    buf = ["?"] * max_size
    limit = max_size - 1
    i = 0
    while i < len(stream) and i < limit and stream[i] != delim:
        buf[i] = stream[i]
        i += 1
    buf[i] = "\\0"
    remaining = stream[i:]
    return buf, i, remaining


a, b = Cell(4), Cell(5)
exercise(a, b.value)
print(f"quiz1_call1: {a.value} and {b.value}")
a.value, b.value = 4, 5
exercise(b, a.value)
print(f"quiz1_call2: {a.value} and {b.value}")

x, y = Cell(10), Cell(20)
numbers(x.value, y)
print(f"quiz2_call1: {x.value} {y.value}")
numbers(y.value, x)
print(f"quiz2_call2: {x.value} {y.value}")

buf_ok, len_ok, rem_ok = simulate_cstr_cin_get("hi\n", 5)
print(f"hi_buf={buf_ok} strlen={len_ok} rem={rem_ok!r}")

buf_cut, len_cut, rem_cut = simulate_cstr_cin_get("hello\n", 5)
print(f"hello_cin_get={buf_cut} strlen={len_cut} rem={rem_cut!r}")

# quiz1_call1: 5 and 5
# quiz1_call2: 4 and 6
# quiz2_call1: 10 75
# quiz2_call2: 65 75
# hi_buf=['h', 'i', '\\0', '?', '?'] strlen=2 rem='\n'
# hello_cin_get=['h', 'e', 'l', 'l', '\\0'] strlen=4 rem='o\n'
```

## Common misconceptions and important distinctions

- **Function prototype vs. function call:** A prototype ends with a semicolon (`long long factorial(int x);`) and includes parameter types; a function call passes actual arguments without types (`factorial(a);`).
- **Passing literals to `&` parameters:** You can pass `5` or `a + b` to a value parameter (`int y`), **never** to a non-`const` reference parameter (`int& x`), because a reference requires a modifiable variable **(S18, S21)**.
- **Same variable name in different functions:** Declaring `int b;` inside `numbers` **(S23)** creates a new local variable in `numbers`'s stack frame; it has no connection to `b` in `main()`.
- **Array size vs. maximum string length:** `char str[5]` holds **at most 4 characters**, because the 5th byte is required for `'\0'` **(S25, S28)**.
- **Array parameters are mutable even without `&`:** Writing `void doSth(char str[])` passes the starting address of the array, so modifying `str[i]` inside `doSth` permanently alters the caller's string **(S37)** — unlike scalar `int` parameters.
- **`str1 == str2` and `str1 = str2` on C-strings:** `==` compares memory addresses (usually `false` even for identical contents), and `=` fails to compile. Always use `strcmp` and `strcpy` (or `std::string`) **(S38–S40)**.
- **Forgetting to eat `'\n'` after `cin.get(str, n)`:** `cin.get` leaves the delimiter in the input stream; a subsequent `cin.get` will read an empty string unless you consume the delimiter **(S34)**.

## Summary

- **Functions** decompose programs into named, reusable modules declared via prototypes (`return_type name(<args>);`) and invoked from `main()` or other functions **(S3–S12)**.
- **Call by value** (default) copies actual arguments into local formal parameters, protecting the caller and allowing literals/expressions; **call by reference** (`type&`) binds directly to caller variables, enabling permanent updates and multiple return values **(S15–S23)**.
- **C-strings** are contiguous `char` arrays terminated by `'\0'`, requiring `length + 1` bytes of storage **(S24–S25)**.
- Because C++ performs no bounds checking, `cin >> str` risks buffer overflow on long inputs; `cin.get(str, max_size, delim)` enforces bounds safely but requires consuming the leftover delimiter **(S26–S34)**.
- C-strings are passed by address (`char str[]`) and manipulated using `<cstring>` (`strlen`, `strcmp`, `strcpy`) and `<cctype>` (`isspace`, `isalpha`, `ispunct`, `isdigit`, `islower`, `toupper`) **(S35–S41)**.

## Review questions

1. Why do we place a function prototype above `main()` if the function body is written below `main()`?
2. What is the difference between a **formal argument** and an **actual argument**, and why can `factorial(5)` compile while `exercise(5, a)` (where `exercise` takes `int& x, int y`) does not?
3. If `char name[10];` is declared, what is the maximum number of visible characters it can safely store as a C-string, and why?
4. Explain what happens in memory if you run `char s[5]; cin >> s;` and the user types `"hello"`.
5. Suppose you read two lines in a row using `cin.get(line1, 20);` followed immediately by `cin.get(line2, 20);`. Why does `line2` end up empty, and how do you fix it?
6. Why does `if (str1 == str2)` fail to compare the text of two `char` arrays, and which library function should you use instead?

> [!question]- Short answers
> 1. C++ requires every function to be declared before it is called. A prototype at the top informs the compiler of the function's name, return type, and parameter types so calls inside `main()` can be type-checked even when the implementation appears later **(S8–S9)**.
> 2. Formal arguments are the parameter variables declared in the function header; actual arguments are the expressions supplied at the call site **(S15)**. `factorial(5)` passes `5` by value (copied into local parameter `x`), whereas `exercise(5, a)` tries to bind a mutable reference `int& x` to the literal `5`, which has no modifiable variable storage **(S18, S21)**.
> 3. **9 characters**, because one element must hold the terminating null character `'\0'` **(S25, S28)**.
> 4. `cin >> s` writes `'h'`, `'e'`, `'l'`, `'l'`, `'o'` into indices `0..4` and then writes `'\0'` at index `5`, **outside** the 5-byte array — causing a buffer overflow that can corrupt memory or crash the program **(S29)**.
> 5. `cin.get(line1, 20)` stops before `'\n'` and leaves `'\n'` in the input buffer; the second `cin.get` sees `'\n'` immediately and reads zero characters. Fix it by eating the newline with `cin.get();` or `while (cin.get() != '\n');` between the two calls **(S34)**.
> 6. Array names decay to the memory address of their first element, so `str1 == str2` compares addresses rather than characters. Use `strcmp(str1, str2) == 0` from `<string.h>` / `<cstring>` **(S38–S39)**.

## References

- Lecture slides: `CS160_Week4.pdf`, slides 1–43 (private course material, not published).
- Course syllabus: `APCS_CS160_Course syllabus_2025.pdf`, §5 and §7.
- Textbooks (syllabus §7): Stephen Prata, *C++ Primer Plus*, SAMS; Walter Savitch, *Absolute C++*, 6th ed., Addison Wesley.

---

Previous: [[Courses/CS160/Lecture-3-2-Repetition-and-Loops|Lecture 3.2]] | Course index: [[Courses/CS160/index|CS160]]
