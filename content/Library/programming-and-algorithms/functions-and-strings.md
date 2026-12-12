---
title: Lecture 4 — Functions and Strings
note_id: programming-and-algorithms-functions-and-strings
lang: en
type: article
order: 40
sources:
  - "Programming: weekly slides 4 (local source) (slides 1–43)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Stephen Prata, C++ Primer Plus; Walter Savitch, Absolute C++, 6th ed. (syllabus §7)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - programming-and-algorithms
  - functions
  - strings
  - c-strings
  - pass-by-reference
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> - **Source.** The lecture slides `Programming: weekly slides 4 (local source)`. **(S12)** means "slide 12".
> - **Lecture vs. extra help.** Normal text explains what the slides say. Boxes titled **Supplementary** are extra help that is not on the slides. **Exam focus** lists what is most likely to be asked on a paper exam.
> - **Every program here was compiled and run** with `g++ -std=c++17`; the output shown is the real output.
> - **Status.** Not yet checked line by line against the slides by the site owner.

## Why this lecture matters

Suppose you must compute $S = a! + b! + c!$ (S3). With what you know so far, you would write the factorial loop **three times**, once for each number. That costs time, and every fix must be made in three places (S3). A **function** lets you write the loop **once**, give it a name, and use it whenever you need it (S4). The second half of the lecture introduces **strings**: how C++ stores text such as a name or a sentence, and how to read, compare and copy it safely.

The lecture in four parts:

1. what a function is, and how to declare, define and call one (S3–S12);
2. arguments: call by value vs. call by reference (S13–S23);
3. C-strings: storing, reading, printing (S24–S37);
4. operations on strings, character tests and exercises (S38–S43).

**Before you start:** [[Library/programming-and-algorithms/repetition-and-loops|Lecture 3.2]] (loops).

## 1. Functions

### 1.1 What a function is

A **function** is a **named block of statements** that performs one task (S5, S7). You **call** (invoke) it from `main` or from another function, so not all the code has to sit in `main` (S5). When designing an algorithm, divide the program into **major tasks**, each one a function called by the main program (S6).

- **Data goes in** through **arguments**, written in parentheses after the name; with no arguments, write empty parentheses `()` (S7).
- **Data comes out** through the **return type**, which can be any type; if the function returns nothing, its return type is `void` (S7).

> [!note] Supplementary — An analogy
> A function is like a vending machine: you put something in (the arguments), it does its job inside, and something comes out (the return value). You do not need to know how it works inside to use it, as with `pow` or `sqrt`.

### 1.2 Declaring, defining and calling

A function has two parts (S8):

- the **prototype** (declaration): return type, name and arguments, ending with `;`;
- the **implementation** (definition): the same header followed by the body.

```cpp
//function prototype/declaration
return_type func_name(<args>);

int main() {
    //do something...
    return 0;
}

//function implementation
return_type func_name(<args>) {
    <variable definitions>
    <executable statements>
    [return value;]
}
```

A function **must be declared before it is used**. So put one-line prototypes at the top of the program; the implementation can be anywhere (S9).

A function you never call is never used (S10). You have already called functions from the math library: `some_variable = pow(x, 3);` (S10). During the call, `main` is **paused**, `pow` runs with the arguments `x` and `3`, and the result is **returned** to `main` (S11).

### 1.3 The factorial example

The slide's version (S12), with one correction: the slide writes `s = s*n;`, but no `n` exists in the function; it must be `s = s*x;`.

```cpp
#include <iostream>
using namespace std;

long long factorial(int x);              // function prototype

int main() {
    int a, b, c;
    cin >> a >> b >> c;
    long long S = factorial(a) + factorial(b) + factorial(c);
    cout << "S = " << S << endl;
    return 0;
}

long long factorial(int x) {             // function implementation
    long long s = 1;
    while (x > 0) {
        s = s * x;                       // the slide writes s*n; it must be x
        --x;
    }
    return s;
}
```

With input `3 4 5`: 3! + 4! + 5! = 6 + 24 + 120.

```text
S = 150
```

## 2. Arguments: by value and by reference

### 2.1 Formal and actual arguments

- **Formal arguments** are the variables declared in the function **header**, like `int x` in `factorial` (S14–S15). They behave like local variables that receive their first value from the call (S15).
- **Actual arguments** are the values written in the **call**, like `a` in `factorial(a)` (S15).

C++ checks that the **number and types** of actual arguments match the formal ones, and that the return value is used correctly (S17).

### 2.2 Call by value (the default)

When the function is called, the actual arguments are **copied** into the function's own local storage. If the function changes a formal argument, it changes only **its copy**; the actual argument in the caller **never changes** (S16, S18). That is why you can pass literals and constants, like `factorial(5)` (S18). This is the **default** in C++ (S18).

### 2.3 Call by reference: `&`

With a **reference argument**, written with `&`, the formal argument **is** the caller's variable, not a copy. The function can **permanently change** the actual argument (S19).

| | Call by value | Call by reference |
| --- | --- | --- |
| Syntax | `void f(int x)` | `void f(int& x)` |
| What the function gets | a copy | the caller's variable itself |
| Can it change the caller's variable? | no | **yes** |
| Actual argument may be | any expression: `f(a + 1)`, `f(5)` | **a variable only**, not a literal or constant |
| Typical use | pass information **in** | pass information **out**, e.g. several results |

(S20–S21)

> [!note] Supplementary — An analogy
> Call by value is giving someone a **photocopy** of your notes: they can scribble on it, your original stays clean. Call by reference is handing over **your original notebook**: what they write stays.

### 2.4 The two quizzes

**Quiz 1** (S22): what is printed?

```cpp
void exercise(int& x, int y);
int main() {
    int a=4, b=5;
    exercise(a, b);
    cout << a << " and " << b << endl;
    a = 4; b = 5;
    exercise(b, a);
    cout << a << " and " << b << endl;
    return 0;
}
void exercise(int& x, int y) {
    ++x;
    y = 2*x;
}
```

**Quiz 2** (S23), with `int main` instead of the slide's `void main` (not valid C++) and straight quotes:

```cpp
void numbers(int x, int & y);
int main() {
    int a=10, b=20;
    numbers(a,b);
    cout << a << " " << b << endl;
    numbers(b,a);
    cout << a << " " << b << endl;
}
void numbers(int x, int & y){
    int b;
    x += 40;
    y += 55;
    b = 10;
}
```

> [!question]- Check yourself: trace both quizzes before reading the answer
> **Quiz 1.** In `exercise(a, b)`, `x` **is** `a` (reference) and `y` is a copy of `b`. `++x` makes `a` = 5; `y = 2*x` changes only the copy. Prints `5 and 5`. Then `exercise(b, a)`: now `x` **is** `b`, so `b` = 6; `a` stays 4. Prints `4 and 6`.
>
> **Quiz 2.** In `numbers(a, b)`, `x` is a copy of `a`, `y` **is** `b`. `x += 40` changes only the copy; `y += 55` makes `b` = 75; the local `b = 10` is a **different** variable inside the function and does not touch `main`'s `b`. Prints `10 75`. Then `numbers(b, a)`: `y` **is** `a`, so `a` = 10 + 55 = 65. Prints `65 75`.
>
> Both programs were compiled and run; the output matches the slides:
>
> ```text
> 5 and 5
> 4 and 6
> 10 75
> 65 75
> ```

## 3. C-strings

### 3.1 A string is an array of characters

C++ has no built-in string type in the language itself; the `string` **class** comes from a library (S24). A **string** means a sequence of characters, such as a name or an address, and in C and C++ it is stored as an **array of characters**: characters placed one after another in memory (S24).

A **C-string** (null-terminated string) is an array of `char` that ends with the special character `'\0'`, the **terminating null** (S25). So it needs **one extra place** (S25):

```cpp
char <string name> [ <string length> + 1 ];

char str1[5];          // room for at most 4 characters + '\0'
char str2[]{"hello"};  // the compiler makes it 6 chars: h e l l o '\0'
```

### 3.2 Reading a string with `cin >>`

For a string **without spaces**, such as a first name, `cin >> str;` works (S26). If you type `hi`, the array holds `'h' 'i' '\0'` (S26). `cin >>` **skips leading whitespace**, reads characters **until a whitespace** character, and then **adds `'\0'` automatically** (S27).

**Danger** (S28–S30). An array of size 5 has 5 bytes, so it can hold **at most 4 characters** plus `'\0'` (S28). If the user types `hello`, `cin >> str` stores `'h' 'e' 'l' 'l' 'o' '\0'`: the `'\0'` lands in memory **outside the array**. That is extremely dangerous and can crash the program (segmentation fault) (S29). C++ **does not check array bounds**; it assumes you know what you are doing (S30).

### 3.3 Reading safely with `cin.get`

`cin.get` has three forms (S31–S33):

```cpp
char ch;
ch = cin.get();      // or cin.get(ch); reads the next character, even a space or '\n'

char str[5];
cin.get(str, 5);           // reads at most 4 characters, stops at '\n'
cin.get(str, 5, '\n');     // the same, with the stopping character written out
```

The general form is `cin.get(string, max_size, delimiting_char);`. It reads until `max_size − 1` characters have been read **or** the delimiting character is met, so it never writes outside the array. Because the delimiter need not be a space, it can read **a whole name, a sentence or a paragraph** (S33).

**The gotcha** (S34): `cin.get` with a string **does not read the delimiting character**; it stays in the input. You must "eat" it before the next read, with `cin.get();` or `while (cin.get() != '\n');`.

> [!example] Supplementary — `cin.get` in action
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     char name[20];
>     char word[5];
>
>     cin.get(name, 20, '\n');   // reads a whole line, at most 19 characters
>     cin.get();                 // "eat" the '\n' that cin.get left behind
>     cin.get(word, 5);          // at most 4 characters, then '\0'
>
>     cout << "[" << name << "]" << endl;
>     cout << "[" << word << "]" << endl;
>     return 0;
> }
> ```
>
> With the two input lines `Ho Chi Minh City` and `hello`:
>
> ```text
> [Ho Chi Minh City]
> [hell]
> ```
>
> The spaces were kept (unlike `cin >>`), and `hello` was safely cut to 4 characters. Without the `cin.get();` line, the second read would stop immediately at the leftover `'\n'` and `word` would be empty.

### 3.4 Using, printing and passing strings

- Access one character by index: `str[3] = 'a';` (S35).
- Go through a C-string until the `'\0'` (or up to `strlen(str)`) (S35):

```cpp
for (int i=0; str[i]!='\0'; ++i) {
     //do something
}
```

- Print with `cout << str;`: it prints characters **until the `'\0'`**. Without the `'\0'`, it would keep printing garbage from memory (S36).
- Pass a string to a function as `void doSth(char str[]);`. The function can **change the string permanently**, because an array is passed by its address (S37).

## 4. Operations on strings

### 4.1 Comparing: `strcmp`, not `==`

You **cannot** compare two C-strings with `==` (S38). An array name is the **address** of its first element, so `str1 == str2` compares two addresses, not the characters (S38). Instead, include `<string.h>` (in C++, `<cstring>`) and call `strcmp(first, second)`, which returns (S39):

- **0** if the strings are equal;
- **< 0** if the first comes before the second (alphabetical order);
- **> 0** if the first comes after the second.

### 4.2 Copying: `strcpy`, not `=`

You also **cannot** copy with `=`: `str1 = str2;` is illegal, because an array name is a **constant** address, and assignment would try to move the array (S40). Use `strcpy(str1, str2);` which copies the characters of `str2` into `str1` (S40).

> [!example] Supplementary — `==` vs `strcmp`, `=` vs `strcpy`
> ```cpp
> #include <cstring>
> #include <iostream>
> using namespace std;
>
> int main() {
>     char str1[10] = "apple", str2[10] = "apple";
>     cout << (str1 == str2) << endl;            // compares addresses: 0
>     cout << strcmp(str1, str2) << endl;        // compares characters: 0 means equal
>     cout << (strcmp("apple", "banana") < 0) << endl;
>     strcpy(str1, "kiwi");                      // instead of str1 = ...
>     cout << str1 << endl;
>     return 0;
> }
> ```
>
> Output:
>
> ```text
> 0
> 0
> 1
> kiwi
> ```
>
> The two arrays hold the same text, but `==` says "not equal" (0) because they are two different arrays at two addresses; the compiler even warns "comparison between two arrays". `strcmp` returns 0: equal. Remember the trap: for `strcmp`, **0 means equal**.

### 4.3 Character tests: `<ctype.h>`

`<ctype.h>` (in C++, `<cctype>`) classifies single characters (S41):

| Function | True for |
| --- | --- |
| `isspace(c)` | `' '`, `'\t'`, `'\n'`, `'\r'` |
| `isalpha(c)` | letters `'A'–'Z'`, `'a'–'z'` |
| `ispunct(c)` | punctuation: `.` `,` `?` `!` … |
| `isdigit(c)` | digits `'0'–'9'` |
| `islower(c)` | lowercase letters |
| `toupper(c)` | converts to uppercase (for a lowercase letter, that is `c - 32` in ASCII) |

### 4.4 Exercises (S42–S43)

For an input string, write functions to:

1. count the **vowels**;
2. count the **words**, where words are separated by at least one space;
3. **trim** redundant spaces at the beginning, at the end and between words: `"  I go   to school today.  "` → `"I go to school today."`;
4. check whether `str2` is a **substring** of `str`;
5. check whether `str` is a **palindrome** (reads the same backwards);
6. **remove duplicated characters**, keeping the first one;
7. find every occurrence of `str1` in `str` and **replace** it by `str2`.

> [!example]- Supplementary — Solutions (try first!)
> ```cpp
> #include <cctype>
> #include <cstring>
> #include <iostream>
> using namespace std;
>
> int countVowels(const char str[]) {
>     int count = 0;
>     for (int i = 0; str[i] != '\0'; ++i) {
>         char c = tolower(str[i]);
>         if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') count++;
>     }
>     return count;
> }
>
> int countWords(const char str[]) {
>     int count = 0;
>     for (int i = 0; str[i] != '\0'; ++i)
>         if (str[i] != ' ' && (i == 0 || str[i - 1] == ' '))   // a word starts here
>             count++;
>     return count;
> }
>
> void trim(char str[]) {
>     int j = 0;                                   // where the next kept character goes
>     for (int i = 0; str[i] != '\0'; ++i) {
>         if (str[i] != ' ')
>             str[j++] = str[i];
>         else if (j > 0 && str[j - 1] != ' ')     // keep one space between words
>             str[j++] = ' ';
>     }
>     if (j > 0 && str[j - 1] == ' ') j--;         // remove a space at the end
>     str[j] = '\0';
> }
>
> bool isSubstring(const char str[], const char str2[]) {
>     int n = strlen(str), m = strlen(str2);
>     for (int start = 0; start + m <= n; ++start) {
>         int k = 0;
>         while (k < m && str[start + k] == str2[k]) k++;
>         if (k == m) return true;
>     }
>     return false;
> }
>
> bool isPalindrome(const char str[]) {
>     int i = 0, j = strlen(str) - 1;
>     while (i < j) {
>         if (str[i] != str[j]) return false;
>         i++; j--;
>     }
>     return true;
> }
>
> void removeDuplicates(char str[]) {
>     int j = 0;
>     for (int i = 0; str[i] != '\0'; ++i) {
>         bool seen = false;
>         for (int k = 0; k < j; ++k)
>             if (str[k] == str[i]) seen = true;
>         if (!seen) str[j++] = str[i];
>     }
>     str[j] = '\0';
> }
>
> void replaceAll(const char str[], const char str1[], const char str2[], char result[]) {
>     int n = strlen(str), m = strlen(str1), r = 0;
>     int i = 0;
>     while (i < n) {
>         if (m > 0 && strncmp(str + i, str1, m) == 0) {   // str1 starts at position i
>             strcpy(result + r, str2);
>             r += strlen(str2);
>             i += m;
>         } else {
>             result[r++] = str[i++];
>         }
>     }
>     result[r] = '\0';
> }
>
> int main() {
>     char s[] = "  I go   to school today.  ";
>     cout << countVowels(s) << " vowels, " << countWords(s) << " words" << endl;
>     trim(s);
>     cout << "[" << s << "]" << endl;
>
>     cout << isSubstring("hello world", "lo w") << isSubstring("hello", "hex") << endl;
>     cout << isPalindrome("level") << isPalindrome("hello") << endl;
>
>     char d[] = "programming";
>     removeDuplicates(d);
>     cout << d << endl;
>
>     char result[100];
>     replaceAll("the cat sat on the mat", "at", "og", result);
>     cout << result << endl;
>     return 0;
> }
> ```
>
> Output:
>
> ```text
> 7 vowels, 5 words
> [I go to school today.]
> 10
> 10
> progamin
> the cog sog on the mog
> ```
>
> **Ideas to remember.** A word **starts** at a non-space character that is first or follows a space. Trimming and removing duplicates both use **two indexes**: `i` reads, `j` writes the characters we keep, and a `'\0'` is placed at `j` at the end. `const char str[]` promises the function will not change the string. (`strncmp(a, b, m)` compares only the first m characters.)

## Exam focus

> [!tip] What a paper exam is likely to ask
> - **Trace call by value vs. call by reference** (like the quizzes on S22–S23): mark which formal arguments are copies and which **are** the caller's variables; a local variable with the same name as a variable in `main` is a **different** variable.
> - **Prototype vs. implementation**: the prototype ends with `;` and must come before the first call.
> - **Why a reference argument needs a variable**: `f(5)` is not allowed for `void f(int& x)`.
> - **C-string size**: `char s[N]` holds at most N − 1 characters; `"hello"` needs 6 bytes.
> - **`cin >>` vs `cin.get`**: `>>` stops at whitespace and does not check the size; `cin.get(s, n)` reads spaces, stops at n − 1 characters, and **leaves the `'\n'`**.
> - **`==` and `=` do not work on C-strings**: use `strcmp` (0 means equal) and `strcpy`.
> - **Write a short string function** with a loop to `'\0'`: count, search, reverse, check a palindrome.

## Common misconceptions and important distinctions

- **"Changing a parameter changes the caller's variable."** Only for reference parameters `&` (S16, S19).
- **"A local `b` inside a function is `main`'s `b`."** No: each function has its own variables (S23).
- **"`char s[5]` holds 5 characters."** It holds 4 plus `'\0'` (S28).
- **"`cin >> s` is safe."** It can write past the end of the array (S29–S30).
- **"`str1 == str2` compares the text."** It compares addresses (S38).
- **"`strcmp` returns true when equal."** It returns **0** when equal (S39).
- **`void main()`** (slide 23) is not valid C++; use `int main()`.

## Summary

| Idea | Code | Slides |
| --- | --- | --- |
| Why functions | avoid repeating code; one fix in one place | S3–S4 |
| Function | named block; arguments in, return value out; `void` if nothing | S5–S7 |
| Prototype / implementation | `long long factorial(int x);` / header + body | S8–S9, S12 |
| Call | `S1 = factorial(a);` pauses the caller | S10–S11 |
| Formal / actual arguments | in the header / in the call | S14–S15 |
| Call by value | copy; the caller's variable never changes | S16–S20 |
| Call by reference | `int& x`; the function can change the caller's variable | S19, S21 |
| C-string | `char s[len + 1]`, ends with `'\0'` | S24–S25 |
| Reading | `cin >> s` (no spaces, unsafe size); `cin.get(s, n, '\n')` then eat `'\n'` | S26–S34 |
| Printing, passing | `cout << s`; `void f(char s[])` can change `s` | S36–S37 |
| Compare / copy | `strcmp` / `strcpy` from `<cstring>` | S38–S40 |
| Character tests | `isspace`, `isalpha`, `ispunct`, `isdigit`, `islower`, `toupper` | S41 |

## Key terms

| Term | Meaning in plain words |
| --- | --- |
| **function** | a named block of code that does one task and can be called many times |
| **call / invoke** | run a function from another place in the program |
| **prototype (declaration)** | the function's header with a `;`, announcing it before use |
| **implementation (definition)** | the function's header plus its body |
| **return type** | the type of the value the function gives back; `void` if none |
| **formal argument (parameter)** | a variable in the function header |
| **actual argument** | the value or variable written in the call |
| **call by value** | the function gets a copy |
| **call by reference** | the function gets the caller's variable itself (`&`) |
| **C-string** | an array of `char` ending with `'\0'` |
| **terminating null `'\0'`** | the special character that marks the end of a C-string |
| **delimiter** | the character at which reading stops, such as `'\n'` |

## Review questions

1. What problem do functions solve in $S = a! + b! + c!$?
2. What is the difference between a function's prototype and its implementation? Where must the prototype be?
3. What is wrong with `s = s*n;` on slide 12?
4. Define formal and actual arguments.
5. Compare call by value and call by reference: syntax, effect on the caller, allowed actual arguments.
6. Trace quiz 2 (slide 23). Why does the local `b = 10` not change `main`'s `b`?
7. How many characters can `char str[5]` hold? What happens with `cin >> str` and the input `hello`?
8. What does `cin.get(str, 5, '\n')` do, and what must you do afterwards?
9. Why can you not write `if (str1 == str2)` or `str1 = str2` for C-strings? What do you use instead?
10. What does `strcmp` return when the strings are equal?

> [!question]- Short answers
> 1. It removes the repeated factorial loop: write it once as `factorial(x)` and call it three times (S3–S4).
> 2. The prototype is the header with `;`; the implementation is the header with the body. The prototype must come before the first call, usually at the top (S8–S9).
> 3. There is no variable `n` in the function; it should be `s = s*x;` (S12).
> 4. Formal arguments are declared in the function header; actual arguments are the values in the call (S15).
> 5. By value: `int x`, a copy, the caller is not changed, any expression allowed. By reference: `int& x`, the caller's variable, can be changed, must be a variable (S19–S21).
> 6. It prints `10 75` then `65 75`. The function's `b` is a separate local variable (S23).
> 7. 4 characters plus `'\0'`. With `hello`, the `'\0'` is written outside the array, which can crash the program (S28–S29).
> 8. It reads at most 4 characters, or up to `'\n'`, and adds `'\0'`; it does not read the `'\n'`, so eat it with `cin.get();` (S32–S34).
> 9. An array name is a constant address: `==` compares addresses and `=` cannot move an array. Use `strcmp` and `strcpy` (S38–S40).
> 10. 0 (S39).

## References

- Lecture slides: `Programming: weekly slides 4 (local source)` (*Week 4: Functions & String*, slides 1–43), Programming & Algorithmic Thinking Introduction to Computer Science (course material, not published).
- Programming & Algorithmic Thinking syllabus: `Programming & Algorithmic Thinking syllabus (local source)`, §5 teaching plan and §7 textbooks.
- Stephen Prata, *C++ Primer Plus*: chapters on functions and C-style strings.
- Walter Savitch, *Absolute C++*, 6th ed.: chapters on functions and strings.

Previous: [[Library/programming-and-algorithms/repeated-computation-and-invariants|Topic 3]] · Next: [[Library/programming-and-algorithms/arrays-and-structs|Lecture 5]] · Course: [[Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
