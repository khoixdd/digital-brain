---
title: "Lecture 5 — Arrays and Structs"
note_id: cs160-lecture-5
lang: en
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "5"
order: 50
sources:
  - "CS160_Week5.pdf (slides 1–35)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Stephen Prata, C++ Primer Plus (chapters on arrays and structures); Walter Savitch, Absolute C++ (chapters on arrays and structures)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs160, arrays, structs, lecture]
publish: true
---

> [!info] How to read this note
> **Source.** Lecture slides `CS160_Week5.pdf` (slides 1–35). A reference such as **(S12)** points to slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture content with slide references. Blocks titled **Supplementary** add explanations, memory diagrams, worked exercise solutions and runnable code that are not on the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Prerequisite.** [[Courses/CS160/Lecture-4-Functions-and-Strings|Lecture 4]]: functions, pass-by-value vs. pass-by-reference, and C-style character strings.

## Overview

In the CS160 syllabus (§5), Topics 4–6 cover **functions, structures, character strings, and arrays** (the mapping to `CS160_Week5.pdf` is inferred from its title, *Week 5: Arrays & struct*). Building on [[Courses/CS160/Lecture-4-Functions-and-Strings|Lecture 4]] — where functions modularize code and C-strings are stored as `char` arrays — this lecture generalizes homogeneous collections to **1D, 2D, and multi-dimensional arrays**, and introduces **`struct`** to bundle heterogeneous fields into a single user-defined record type (S1–S2).

**Learning objectives.** After this lecture you should be able to:

- declare, initialize, index, and iterate over 1D arrays in C++, and explain why out-of-range access is dangerous;
- pass 1D arrays to functions and explain why changes to elements persist outside the function;
- declare, initialize, and traverse 2D and higher-dimensional arrays, and compute row-major element offsets;
- implement core array operations — traversal, linear/binary search, bubble sort, updating, and matrix transformations;
- define a `struct`, instantiate variables, access members with `.`, brace-initialize records, and explain valid vs. invalid whole-struct operations;
- build and pass arrays of `struct`s (e.g., an inventory system) using value, reference, and `const` reference parameters.

## 1. Arrays of elements and 1D arrays

### 1.1 Motivation and definition

An **array** is a data structure that stores multiple values of the **same type** in **contiguous memory slots** (S3). Arrays are useful when working with large datasets or collections of similar items rather than declaring dozens of separate scalar variables (S3).

### 1.2 Declaring and initializing 1D arrays

A **1-dimensional (1D) array** is a list of variables of the same type stored in contiguous memory locations (S4). Its declaration syntax in C++ is:

```cpp
<data type> <arrayName>[<size>];
```

For example, `int a[5];` allocates five contiguous integer slots (S4):

```text
int a[5];   -->   [ ? ][ ? ][ ? ][ ? ][ ? ]
```

The `<size>` must be a **constant expression known at compile time** (S4).

Arrays can be initialized at the time of declaration; an **uninitialized** local array contains **garbage values** (indeterminate data left in memory) (S5). Slide 5 gives four initialization patterns for 5-element `int` arrays:

```cpp
int a1[5] = {1, 2, 3, 4, 5}; // [1][2][3][4][5] — initialize all elements
int a2[5] = {1, 2};          // [1][2][0][0][0] — initialize some; rest become 0
int a3[5] = {0};             // [0][0][0][0][0] — initialize all elements to 0
int a4[]  = {1, 2, 3, 4, 5}; // [1][2][3][4][5] — compiler deduces size = 5
```

> [!note] Supplementary — 1D array memory layout and address arithmetic
> Because elements of type `T` sit back-to-back without gaps, the address of `a[i]` is computed directly in $O(1)$ time from the base address of `a[0]`:
>
> $$
> \text{addr}(a[i]) = \text{base}(a) + i \cdot \text{sizeof}(T)
> $$
>
> For `int a1[5] = {1, 2, 3, 4, 5};` with 4-byte `int`s starting at byte address `0x1000`:
>
> ```text
> Index:    a1[0]    a1[1]    a1[2]    a1[3]    a1[4]
> Value:  [   1   ][   2   ][   3   ][   4   ][   5   ]
> Address: 0x1000   0x1004   0x1008   0x100C   0x1010
> ```
>
> Also notice why `int a2[5] = {1, 2};` produces `{1, 2, 0, 0, 0}`: in C++, whenever an aggregate initializer list is present, any unspecified trailing elements are value-initialized (zeroed). By contrast, omitting `= {...}` entirely (`int a[5];`) leaves automatic (local) array elements uninitialized.

### 1.3 Accessing elements and iterating

Elements are accessed using a zero-based index inside square brackets (S6):

```cpp
<array name>[<index>]
```

Here `<index>` is an integer in `[0 ... <array size> - 1]` (S6). For a 5-element array `a`:

```cpp
int first = a[0]; // Access the 1st element
int last  = a[4]; // Access the last (5th) element
```

Slide 6 warns: **be careful with out-of-range access** (S6).

Use a loop to iterate through array elements (S7):

```cpp
for (int i = 0; i < size; ++i) {
    cout << a[i] << " ";
}
```

> [!warning] Supplementary — why out-of-range access is undefined behavior
> C++ does **not** perform runtime bounds checking on built-in arrays `a[i]`. Reading `a[5]` or `a[-1]` on `int a[5]` simply computes `base + 5 * 4` or `base - 4` and accesses adjacent stack memory — silently reading garbage or overwriting neighboring variables (or crashing with a segmentation fault). Always guard indices with `0 <= i && i < size`.

### 1.4 Passing a 1D array to a function

Slide 8 shows two parameter forms when passing a 1D array to a function (S8):

- **Fixed-size array parameter**: `void doSth(int a[100], int size);` — intended on the slide for arrays of 100 elements (S8).
- **General / dynamic-size array parameter**: `void doSth(int a[], int size);` — accepts an array of any size, accompanied by `size` (S8).

Crucially, **array elements can be changed permanently from inside the function** (S8).

Slide 9 provides a complete program demonstrating `inputArray`, `printArray`, and `sumArr` (S9):

```cpp
const int MAX = 1000;
void inputArray(int a[], int& n);
void printArray(int a[], int n);
long long sumArr(int a[], int n);

int main() {
    int a[MAX], size;
    inputArray(a, size);
    printArray(a, size);
    long long sum;
    sum = sumArr(a, size);
    return 0;
}

void printArray(int a[], int n) {
    for (int i = 0; i < n; ++i)
        cout << a[i] << " ";
}

void inputArray(int a[], int& n) {
    cout << "Input the number of elements: ";
    cin >> n;
    for (int i = 0; i < n; ++i) {
        cout << "Element" << i + 1 << " : ";
        cin >> a[i];
    }
}

long long sumArr(int a[], int n) {
    long long sum = 0;
    for (int i = 0; i < n; ++i)
        sum += a[i];
    return sum;
}
```

> [!note] Supplementary — array-to-pointer decay and Slide 9 subtleties
> 1. **Why changes inside functions persist:** Unlike a scalar `int x` (which is copied when passed by value), passing an array `a` passes the memory address of `a[0]` (array-to-pointer decay). Thus `a[i]` inside `inputArray` modifies the caller's array directly; `n`, however, is an `int`, so `inputArray` needs `int& n` to send the entered count back to `main`.
> 2. **About `int a[100]` in a parameter list:** In C++, the compiler treats `void doSth(int a[100], int size)` identically to `void doSth(int* a, int size)` and does **not** reject arrays of size 50 or 200. (To actually enforce length 100 at compile time, C++ requires a reference to an array: `void doSth(int (&a)[100])` or `std::array<int, 100>`.) When a function should only read an array, mark the parameter `const int a[]`.
> 3. **Slide 9 practical notes:** In production code, `inputArray` should clamp or validate `0 <= n && n <= MAX` so the user cannot overflow `a[MAX]`, and `main` would typically print `sum` after calling `sumArr(a, size)`.

### 1.5 1D array exercises

Slides 10–11 pose two sets of 1D array exercises (S10–S11):

1. **(S10)** Given a 1D array of $N$ integers, write functions to:
   - check if the array is sorted in ascending order;
   - print all prime numbers in the **reversed** order of the input;
   - remove all duplicate numbers while keeping the **first** occurrence of each, and print the new array.
2. **(S11)** Given an array `a` of `n` integers, write functions to:
   - find and return the index of `x` in `a`, or `-1` if not found: `int findX(int a[], int n, int x);`
   - assuming `a` is sorted in ascending order:
     - find and return the index of `x` in `a`;
     - find and return the index of the **first** occurrence of `x` in `a`: `int find1stX(int sortedA[], int n, int x);`

> [!example]- Supplementary — worked C++ solutions for 1D array exercises (S10–S11)
> All functions below were compiled and tested with `g++ -std=c++17`:
>
> ```cpp
> bool isSortedAscending(const int a[], int n) {
>     for (int i = 0; i < n - 1; ++i) {
>         if (a[i] > a[i + 1]) return false;
>     }
>     return true;
> }
>
> bool isPrime(int x) {
>     if (x < 2) return false;
>     for (int d = 2; d * d <= x; ++d) {
>         if (x % d == 0) return false;
>     }
>     return true;
> }
>
> void printPrimesReversed(const int a[], int n) {
>     for (int i = n - 1; i >= 0; --i) {
>         if (isPrime(a[i])) cout << a[i] << " ";
>     }
>     cout << "\n";
> }
>
> int removeDuplicates(int a[], int n) {
>     int newLen = 0;
>     for (int i = 0; i < n; ++i) {
>         bool seen = false;
>         for (int j = 0; j < newLen; ++j) {
>             if (a[j] == a[i]) {
>                 seen = true;
>                 break;
>             }
>         }
>         if (!seen) {
>             a[newLen++] = a[i];
>         }
>     }
>     return newLen;
> }
>
> int findX(const int a[], int n, int x) {
>     for (int i = 0; i < n; ++i) {
>         if (a[i] == x) return i;
>     }
>     return -1;
> }
>
> int binarySearchAny(const int sortedA[], int n, int x) {
>     int lo = 0, hi = n - 1;
>     while (lo <= hi) {
>         int mid = lo + (hi - lo) / 2;
>         if (sortedA[mid] == x) return mid;
>         if (sortedA[mid] < x) lo = mid + 1;
>         else hi = mid - 1;
>     }
>     return -1;
> }
>
> int find1stX(const int sortedA[], int n, int x) {
>     int lo = 0, hi = n - 1, ans = -1;
>     while (lo <= hi) {
>         int mid = lo + (hi - lo) / 2;
>         if (sortedA[mid] == x) {
>             ans = mid;      // record candidate and keep searching left
>             hi = mid - 1;
>         } else if (sortedA[mid] < x) {
>             lo = mid + 1;
>         } else {
>             hi = mid - 1;
>         }
>     }
>     return ans;
> }
> ```
>
> Sample verified run: on `{4, 7, 2, 7, 11, 4, 5}`, `isSortedAscending` returns `0` (`false`), `printPrimesReversed` prints `5 11 7 2 7`, and `removeDuplicates` compacts the array to length `5`: `4 7 2 11 5`. On `{1, 3, 3, 3, 5, 8, 10}`, `findX(..., 5)` returns `4`, `binarySearchAny(..., 3)` returns `3`, and `find1stX(..., 3)` returns `1`.

## 2. Two-dimensional and multi-dimensional arrays

### 2.1 Declaring, initializing, and accessing 2D arrays

A **2D array** can be thought of as an **array of arrays**, often used to represent matrices, tables, or grids (S12). Its declaration syntax is:

```cpp
<data type> <array name>[<rows>][<columns>];
```

Both `<rows>` and `<columns>` must be compile-time constants (S12). For example, `int matrix[3][4];` creates a table with 3 rows and 4 columns (S12).

To initialize a 2D array, use nested braces where **each inner brace represents a row** (S13):

```cpp
int matrix[2][3] = {{1, 2, 3}, {4, 5, 6}};
```

Elements are accessed using row and column indices (S14):

```cpp
<array name>[<row index>][<column index>]
```

with `<row index>` in `[0 .. <rows> - 1]` and `<column index>` in `[0 .. <columns> - 1]` (S14). For example (S14):

```cpp
// Accesses the element in the 2nd row, 3rd column
int val = matrix[1][2];
```

> [!note] Supplementary — row-major memory layout and index arithmetic
> Even though we visualize `int matrix[2][3] = {{1, 2, 3}, {4, 5, 6}};` as a 2-by-3 grid, physical RAM is one-dimensional. C++ stores 2D arrays in **row-major order**: all elements of row `0` appear contiguously, immediately followed by all elements of row `1`.
>
> ```mermaid
> flowchart LR
>     R0["Row 0: matrix[0][0]=1 | matrix[0][1]=2 | matrix[0][2]=3"] --> R1["Row 1: matrix[1][0]=4 | matrix[1][1]=5 | matrix[1][2]=6"]
> ```
>
> For an array `T m[R][C]` with $R$ rows and $C$ columns, the linear element offset and byte address of `m[r][c]` are:
>
> $$
> \text{offset}(r, c) = r \cdot C + c, \qquad \text{addr}(m[r][c]) = \text{base}(m) + (r \cdot C + c) \cdot \text{sizeof}(T)
> $$
>
> Notice two consequences:
> - `matrix[1][2]` has offset $1 \cdot 3 + 2 = 5$, which holds `6` (the 2nd row, 3rd column).
> - When passing a 2D array to a function, the **column count $C$ must be fixed in the parameter**, e.g. `void f(int m[][3], int rows)`, because the compiler needs $C$ to compute $r \cdot C + c$.

### 2.2 Iterating over 2D arrays and multi-dimensional arrays

Use nested loops to iterate through a 2D array (S15):

```cpp
for (int i = 0; i < n; ++i) {
    for (int j = 0; j < m; ++j) {
        cout << matrix[i][j] << " ";
    }
    cout << endl;
}
```

C++ supports **multi-dimensional arrays** with more than two dimensions (S16):

```cpp
<dataType> <arrayName>[size1][size2]..[sizeN];
int tensor[2][3][4]; // 2x3x4 3D-array
```

> [!tip] Supplementary — row-major loop order and cache locality
> Because `matrix[i][j]` is contiguous along the last index `j`, the nested loop order on Slide 15 (`i` outer, `j` inner) walks memory sequentially (`offset 0, 1, 2, ...`), maximizing CPU cache hits. Reversing the loop order (`j` outer, `i` inner) jumps by $C \cdot \text{sizeof}(T)$ bytes on every access, which can be noticeably slower on large matrices.

### 2.3 Common array operations, trade-offs, and summary

Slide 17 highlights four fundamental operations on arrays (S17):

- **Traversing**: iterating through elements;
- **Searching**: finding a specific element (e.g., linear search);
- **Sorting**: arranging elements in order (e.g., bubble sort);
- **Updating**: changing the value of an element.

Arrays involve clear trade-offs (S18):

| Aspect | Arrays in C++ (S18) |
| --- | --- |
| **Advantages** | Fast access (**random access** in $O(1)$) using indices; suitable for static data structures |
| **Disadvantages** | **Fixed size** (compile-time); cannot resize dynamically like `std::vector` |

**Array summary (S19):** 1D arrays store a list of items of the same type; 2D arrays store data in a matrix-like format; arrays are efficient but have fixed sizes (S19).

> [!note] Supplementary — Bubble Sort and Linear vs. Binary Search
> Connecting Slide 11 and Slide 17:
> - **Linear search** (`findX`) scans `0..n-1` in $O(n)$ time and works on **any** array (sorted or unsorted).
> - **Binary search** (`find1stX`) requires the array to be **sorted** and halves the search interval at each step, running in $O(\log n)$ time.
> - **Bubble sort** repeatedly sweeps adjacent pairs `a[j], a[j+1]` and swaps out-of-order neighbors so the largest remaining value "bubbles" to the end in $O(n^2)$ worst-case time:
>
> ```cpp
> void bubbleSort(int a[], int n) {
>     for (int i = 0; i < n - 1; ++i) {
>         bool swapped = false;
>         for (int j = 0; j < n - 1 - i; ++j) {
>             if (a[j] > a[j + 1]) {
>                 int tmp = a[j];
>                 a[j] = a[j + 1];
>                 a[j + 1] = tmp;
>                 swapped = true;
>             }
>         }
>         if (!swapped) break;
>     }
> }
> ```

### 2.4 2D array exercises

Slide 20 poses three 2D array exercises on an $N \times M$ integer matrix (S20):

1. Print the sum of all elements on each row, each column, and each diagonal / anti-diagonal.
2. Rotate the 2D array $90^\circ$ clockwise and $90^\circ$ counter-clockwise, and print the two output arrays.
3. Given a second 2D array, multiply the two 2D arrays and return (populate) a new output 2D array.

> [!example]- Supplementary — worked C++ solutions for 2D array exercises (S20)
> Assume a constant column bound `const int MAXC = 10;` for parameter passing:
>
> - **90° clockwise rotation** of an $r \times c$ matrix produces a $c \times r$ matrix where `out[j][r - 1 - i] = a[i][j]`.
> - **90° counter-clockwise rotation** of an $r \times c$ matrix produces a $c \times r$ matrix where `out[c - 1 - j][i] = a[i][j]`.
> - **Matrix multiplication** of $A_{r_1 \times c_1}$ and $B_{r_2 \times c_2}$ is defined when $c_1 = r_2$, yielding $C_{r_1 \times c_2}$ with $C[i][j] = \sum_{k=0}^{c_1 - 1} A[i][k] B[k][j]$.
>
> ```cpp
> const int MAXC = 10;
>
> void rowColDiagSums(const int a[][MAXC], int r, int c) {
>     cout << "Row sums:";
>     for (int i = 0; i < r; ++i) {
>         int s = 0;
>         for (int j = 0; j < c; ++j) s += a[i][j];
>         cout << " " << s;
>     }
>     cout << "\nCol sums:";
>     for (int j = 0; j < c; ++j) {
>         int s = 0;
>         for (int i = 0; i < r; ++i) s += a[i][j];
>         cout << " " << s;
>     }
>     cout << "\n";
>     if (r == c) {
>         int mainD = 0, antiD = 0;
>         for (int i = 0; i < r; ++i) {
>             mainD += a[i][i];
>             antiD += a[i][r - 1 - i];
>         }
>         cout << "Main diag: " << mainD << ", Anti-diag: " << antiD << "\n";
>     }
> }
>
> void rotate90CW(const int a[][MAXC], int r, int c, int out[][MAXC]) {
>     for (int i = 0; i < r; ++i)
>         for (int j = 0; j < c; ++j)
>             out[j][r - 1 - i] = a[i][j];
> }
>
> void rotate90CCW(const int a[][MAXC], int r, int c, int out[][MAXC]) {
>     for (int i = 0; i < r; ++i)
>         for (int j = 0; j < c; ++j)
>             out[c - 1 - j][i] = a[i][j];
> }
>
> void multiplyMatrices(const int a[][MAXC], int r1, int c1,
>                       const int b[][MAXC], int r2, int c2,
>                       int out[][MAXC]) {
>     if (c1 != r2) return;
>     for (int i = 0; i < r1; ++i) {
>         for (int j = 0; j < c2; ++j) {
>             int sum = 0;
>             for (int k = 0; k < c1; ++k) sum += a[i][k] * b[k][j];
>             out[i][j] = sum;
>         }
>     }
> }
> ```
>
> Verified on `m = {{1,2,3},{4,5,6},{7,8,9}}`: row sums are `6 15 24`, column sums are `12 15 18`, main/anti-diagonal sums are `15` and `15`, first row of CW is `7 4 1`, and first row of CCW is `3 6 9`. Multiplying `A = {{1,2,3},{4,5,6}}` ($2 \times 3$) by `B = {{7,8},{9,10},{11,12}}` ($3 \times 2$) yields `{{58, 64}, {139, 154}}`.

## 3. Structures (`struct`)

### 3.1 Why `struct`? Moving beyond parallel arrays

An array restricts every element to a **single data type** (S21). To manage a store inventory using only arrays, we would need separate parallel arrays — one for product names, another for prices, and another for barcodes — which is awkward and error-prone (S21).

A **structure (`struct`)** groups different types of data together under a common name, making it natural to model real-world entities such as a person, house, laptop, or product (S21). For example, one product `struct` can combine a character array for its description, two `float`s for price and cost, and an `int` for its barcode; the entire inventory can then be stored as a single array of these product structures (S22).

### 3.2 Defining a `struct` and declaring variables

Structures are typically defined **globally** (outside `main`) because a `struct` acts as a specification — a new user-defined **data type** — so all functions in the program should have access to that type rather than confining it to one function (S23).

Each component inside a structure is called a **member** and is referenced by a **member name (identifier)** (S24). Unlike arrays, members of a `struct` do not have to share the same type, and members are **not** referenced by a numeric index (S24).

The general syntax and the lecture's `Item` example are shown on Slide 25 (S25):

```cpp
struct <Name> {
    <type1> member1;
    <type2> member2;
    <type3> member3;
    ...
};

struct Item {
    int ID;
    char sName[50];
    float price;
};
```

Do not forget the **trailing semicolon `;`** after the closing brace (S25). Here `ID`, `sName`, and `price` are member names, and `Item` is a new user-defined data type (S25).

Once the `struct` type is defined, we can declare variables (instances / "objects") of that type just like built-in types (S26):

```cpp
Item one_item;
```

If this declaration appears inside a function, `one_item` is a local variable of that function (S26).

> [!note] Supplementary — `struct` memory layout, alignment, and padding
> Unlike an array (where all slots have the same type and size), a `struct` lays out its members sequentially in memory in declaration order, subject to **alignment padding** so each member starts at a byte offset divisible by its alignment requirement.
>
> Using `g++ -std=c++17` on a typical 64-bit platform for `struct Item`:
>
> ```text
> Byte offset:  0..3        4..53              54..55      56..59
>             [  ID  ] [ sName[50] (50 B) ] [ padding ] [ price  ]
> Size:          4 B          50 B              2 B         4 B     --> sizeof(Item) = 60 bytes
> ```
>
> - `offsetof(Item, ID) == 0` (4 bytes)
> - `offsetof(Item, sName) == 4` (50 bytes, ending at byte 53)
> - 2 bytes of padding at bytes 54–55 align the 4-byte `float price` to offset 56 (`56 % 4 == 0`)
> - `offsetof(Item, price) == 56` (4 bytes)
> - `sizeof(Item) == 60` (which is $4 + 50 + 2 + 4$, larger than $4 + 50 + 4 = 58$!).

### 3.3 Accessing members, initialization, and valid operations

To access a member of a `struct` variable, use the **dot operator `.`** (the **direct member access** operator) after the variable's identifier (S27):

```cpp
Item one_item;
one_item.ID        // an int, ID of the item
one_item.sName     // char[50], sName of the item
one_item.sName[0]  // 1st char of sName
one_item.price     // a float, the price
```

Individual members behave just like ordinary variables of their respective types, so we can read into them or print them directly (S28):

```cpp
cin >> one_item.price;
cout << one_item.sName;
```

Structs can be initialized at declaration using braces (S29):

```cpp
Item one_item = {17, "Coffee", 5.7};
```

Just like arrays, **very few operations can be performed on an entire `struct` variable** (S30):

- We **cannot** read an entire `struct` with `cin >> one_item`, write an entire `struct` with `cout << one_item`, or apply arithmetic operators (`+`, `-`, etc.) directly to structs (S30).
- We **can** use assignment (`=`) to perform a **member-wise copy**, copying each member from one `struct` variable to another of the same type (S30).

> [!note] Supplementary — partial initialization and member-wise copy
> - Just like arrays, partial brace initialization `Item x = {17};` sets `ID = 17` and zero-initializes `sName` (all `'\0'`) and `price` (`0.0f`).
> - Note that `a = b;` copies every member, including fixed-size array members like `char sName[50]` (unlike standalone arrays, which cannot be assigned with `=`). Also, C++ does **not** automatically generate `==` or `<` for structs; to compare two `Item`s, compare their fields explicitly (e.g., `a.ID == b.ID`).

## 4. Arrays of `struct`s and passing `struct`s to functions

### 4.1 Declaring and using an array of `struct`s

To represent a full inventory of up to 100 products, combine structs and arrays into an **array of structs** (S31):

```cpp
Item shop[100];
```

Unlike C-style strings (`char` arrays), arrays of `struct`s (just like arrays of `int` or `float`) do **not** reserve an extra slot for a terminating null character (`'\0'`) (S32). Consequently, we must keep track of `n` — the actual number of items currently stored in the array (S32).

Slide 33 illustrates reading `n` items into `Item shop[100]` using `shop[i].<member>` (S33):

```cpp
Item shop[100];
int n; // number of items

cout << "How many items? ";
cin >> n; // number of items

// input N items of the shop
for (int i = 0; i < n; ++i) {
    cout << "Item " << i + 1 << ": " << endl;
    cout << "ID: ";
    cin >> shop[i].ID;
    cout << "Name: ";
    cin.ignore(1000, '\n');
    cin.get(shop[i].sName, 50, '\n');
    cout << "Price: ";
    cin >> shop[i].price;
}
```

> [!tip] Supplementary — mixing `cin >>` and `cin.get` in Slide 33
> After `cin >> shop[i].ID;` reads the integer ID, the newline `'\n'` remains in the input buffer. Without `cin.ignore(1000, '\n');`, `cin.get(shop[i].sName, 50, '\n');` would stop immediately on that leftover newline and store an empty string `""`. Also note that `cin.get` leaves the trailing `'\n'` in the stream; the subsequent `cin >> shop[i].price;` safely skips leading whitespace, and the next iteration's `cin.ignore` clears the buffer again. (Remember to also ensure `0 <= n && n <= 100`.)

### 4.2 Passing a `struct` (and array of `struct`s) to functions

When passing a `struct` to a function, choose between **pass by reference** and **pass by value** (S34):

- **By reference** (`void doSth(Item& one_item);`) — **efficient** because it avoids copying the entire `struct` (especially important when structs contain large arrays like `sName[50]`), and allows modifying the caller's variable (S34).
- **By `const` reference** (`void doSth(const Item& one_item);`) — keeps the efficiency of pass-by-reference while **locking the item from being modified** inside the function (S34).
- **By value** (`Item doSth(Item one_item);`) — passes a copy and can also return a `struct` by value (S34).
- **Whole array of structs** (`Item doSthElse(Item shop[], int n);`) — passes the array (decayed to a pointer to `shop[0]`) together with the active item count `n` (S34).

### 4.3 Shop Management System exercise

Slide 35 asks you to build a **Shop Management System** with up to 1000 items, each having `ID`, `Name`, `Price`, and `Stock_level`, supporting (S35):

- inputting items one by one;
- searching for an item by different criteria (e.g., by `ID` or by `Name`);
- selling items to buyers and displaying the total amount to pay;
- reloading / importing new stock.

> [!example]- Supplementary — modular Shop Management System in C++ (S35)
> Below is a verified C++17 core module implementing search, sell, and reload operations on `ShopItem shop[1000]`:
>
> ```cpp
> struct ShopItem {
>     int ID;
>     char name[50];
>     float price;
>     int stock_level;
> };
>
> int findByID(const ShopItem shop[], int n, int targetID) {
>     for (int i = 0; i < n; ++i) {
>         if (shop[i].ID == targetID) return i;
>     }
>     return -1;
> }
>
> int findByName(const ShopItem shop[], int n, const char targetName[]) {
>     for (int i = 0; i < n; ++i) {
>         if (strcmp(shop[i].name, targetName) == 0) return i;
>     }
>     return -1;
> }
>
> bool sellItem(ShopItem shop[], int n, int targetID, int qty, float& totalCost) {
>     int idx = findByID(shop, n, targetID);
>     if (idx == -1 || qty <= 0 || shop[idx].stock_level < qty) return false;
>     shop[idx].stock_level -= qty;
>     totalCost = shop[idx].price * qty;
>     return true;
> }
>
> void reloadStock(ShopItem shop[], int n, int targetID, int addedQty) {
>     int idx = findByID(shop, n, targetID);
>     if (idx != -1 && addedQty > 0) shop[idx].stock_level += addedQty;
> }
> ```
>
> Verified output on `{{101, "Coffee", 3.5f, 20}, {102, "Green Tea", 2.75f, 15}}`: selling 4 units of `101` succeeds with `bill = 14` and `remaining = 16`; reloading `10` units updates stock to `26`; `findByName(shop, 2, "Green Tea")` returns index `1`.

## 5. Supplementary — row-major offsets, searching/sorting, and `struct` layout in Python

The runnable standard-library script below simulates four core ideas from this lecture: 1D/2D row-major address calculation (S4, S13–S14), linear vs. binary search including `find1stX` (S11), Bubble Sort (S17), and `struct Item` layout with alignment padding plus inventory lookup (S25, S35).

```python
from dataclasses import dataclass


def addr_1d(base, index, elem_size=4):
    """Address of a[index] for contiguous 1D array elements."""
    return base + index * elem_size


def addr_2d_row_major(base, r, c, num_cols, elem_size=4):
    """Address of matrix[r][c] in C++ row-major order."""
    return base + (r * num_cols + c) * elem_size


def find_x(arr, x):
    """Linear search: return first index of x or -1."""
    for i, val in enumerate(arr):
        if val == x:
            return i
    return -1


def find_first_x(sorted_arr, x):
    """Binary search for the FIRST occurrence of x in a sorted array."""
    lo, hi, ans = 0, len(sorted_arr) - 1, -1
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        if sorted_arr[mid] == x:
            ans = mid
            hi = mid - 1
        elif sorted_arr[mid] < x:
            lo = mid + 1
        else:
            hi = mid - 1
    return ans


def bubble_sort(arr):
    """In-place ascending bubble sort on a copy of arr."""
    a = list(arr)
    n = len(a)
    for i in range(n - 1):
        swapped = False
        for j in range(n - 1 - i):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
                swapped = True
        if not swapped:
            break
    return a


def compute_struct_layout(fields):
    """Compute member offsets (with alignment) and total sizeof for C struct fields."""
    offset = 0
    max_align = 1
    offsets = []
    for name, size, align in fields:
        if offset % align != 0:
            offset += align - (offset % align)
        offsets.append((name, offset, size))
        offset += size
        max_align = max(max_align, align)
    total = offset if offset % max_align == 0 else offset + (max_align - offset % max_align)
    return offsets, total


@dataclass
class ShopItem:
    id: int
    name: str
    price: float
    stock_level: int


# 1. 1D & 2D row-major addresses (hex base 0x1000 = 4096)
print(f"1D a[3] addr: {hex(addr_1d(0x1000, 3))}")
matrix = [[1, 2, 3], [4, 5, 6]]
print(f"2D matrix[1][2]={matrix[1][2]} addr: {hex(addr_2d_row_major(0x1000, 1, 2, 3))}")

# 2. Search and sort
nums = [5, 1, 4, 2, 8]
sorted_dups = [1, 3, 3, 3, 5, 8, 10]
print("bubble_sort:", bubble_sort(nums))
print("find_x(5):", find_x(sorted_dups, 5), "| find_first_x(3):", find_first_x(sorted_dups, 3))

# 3. struct Item { int ID; char sName[50]; float price; } layout & ShopItem record
layout, total_bytes = compute_struct_layout([("ID", 4, 4), ("sName[50]", 50, 1), ("price", 4, 4)])
print("Item sizeof:", total_bytes, "| offsets:", [(n, o) for n, o, _ in layout])
shop = [ShopItem(101, "Coffee", 3.5, 20), ShopItem(102, "Green Tea", 2.75, 15)]
shop[0].stock_level -= 4
print(f"Sold 4x {shop[0].name}: bill={4 * shop[0].price:.2f}, stock={shop[0].stock_level}")
# 1D a[3] addr: 0x100c
# 2D matrix[1][2]=6 addr: 0x1014
# bubble_sort: [1, 2, 4, 5, 8]
# find_x(5): 4 | find_first_x(3): 1
# Item sizeof: 60 | offsets: [('ID', 0), ('sName[50]', 4), ('price', 56)]
# Sold 4x Coffee: bill=14.00, stock=16
```

## Common misconceptions and important distinctions

- **Valid array index range is `0` to `size - 1`, never `size`.** Accessing `a[size]` is out-of-range undefined behavior; C++ will not warn you at runtime (S6).
- **`int a[5] = {1, 2};` vs. `int a[5];`.** Partial brace initialization zero-fills the remaining elements (`{1, 2, 0, 0, 0}`), whereas omitting an initializer leaves local array elements with garbage values (S5).
- **Arrays are not passed by value.** Passing `a` to `void f(int a[], int n)` allows `f` to modify the caller's array elements permanently; use `const int a[]` when the function should only read them (S8).
- **Fixed-size arrays cannot be resized.** Their capacity is locked at compile time; if you need dynamic resizing, you must use `std::vector` (S18) or dynamic allocation (covered later in the course).
- **`struct` vs. array.** An array holds homogeneous elements indexed by position (`a[i]`); a `struct` holds heterogeneous members accessed by identifier (`item.price`) (S24).
- **No `'\0'` sentinel on non-string arrays.** `Item shop[100];` does not end with a null element; you must track the active count `n` explicitly (S32).
- **Do not forget the `;` after `struct ... { ... };`**, and remember that `=` works on whole structs (member-wise copy), whereas `cin >>`, `cout <<`, and `+` do not (S25, S30).
- **Prefer `const Item&` over pass-by-value for read-only `struct` parameters.** Passing by `const` reference avoids copying large structs (e.g., containing `char sName[50]`) while preventing accidental edits (S34).

## Summary

- A **1D array** stores same-type elements in contiguous memory (`T a[N];`), indexed from `0` to `N - 1` for $O(1)$ random access (S3–S6).
- Functions receive arrays with their element storage shared with the caller, so updates inside a function persist; pass `n` alongside `a[]` to track active elements (S8–S9, S32).
- A **2D array** (`T m[R][C];`) is an array of arrays stored in **row-major order**, traversed with nested loops (S12–S15); higher dimensions generalize naturally (S16).
- Common array operations include traversal, linear/binary search, sorting (e.g., bubble sort), and updating (S11, S17).
- A **`struct`** bundles fields of different types into a user-defined data type (typically defined globally), accessed via `.` and initialized with braces (S21–S29).
- Whole-struct assignment `=` performs member-wise copy, while I/O and arithmetic must act on individual members (S30).
- Combining both tools gives an **array of structs** (`Item shop[100];`), passed efficiently to functions via `Item[]`, `Item&`, or `const Item&` (S31–S35).

## Review questions

1. Why must the size of a standard C++ array declaration like `int a[N];` be a compile-time constant, and what happens if you do not initialize `a` inside a function?
2. After `int a2[5] = {1, 2};` and `int a3[5] = {0};`, what are all five elements of `a2` and `a3`?
3. Explain why `inputArray(int a[], int& n)` on Slide 9 needs `&` on `n`, but does **not** need `&` on `a` to modify `a`'s elements inside `main`.
4. Given `int matrix[2][3] = {{1, 2, 3}, {4, 5, 6}};`, what value is `matrix[1][2]`, and at what linear offset from `matrix[0][0]` does it sit in row-major memory?
5. Why does `find1stX(int sortedA[], int n, int x)` outperform `findX(int a[], int n, int x)` on large sorted arrays, and what extra step is needed in binary search to guarantee the **first** index of `x`?
6. Name two advantages and two disadvantages of built-in arrays compared to `std::vector`.
7. Why are `struct` definitions usually placed globally (outside `main`), and what syntax punctuation is required at the end of a `struct` definition?
8. What whole-struct operations are forbidden on `Item a, b;`, and what does `a = b;` do?
9. Why does `Item shop[100];` not reserve an extra slot for a terminating null character like a C-string does?
10. Compare `void f(Item x)`, `void f(Item& x)`, and `void f(const Item& x)` in terms of copying cost and mutability.

> [!question]- Short answers
> 1. The compiler needs a constant size to reserve fixed contiguous stack storage; an uninitialized local array holds indeterminate garbage values (S4–S5).
> 2. `a2` is `{1, 2, 0, 0, 0}`; `a3` is `{0, 0, 0, 0, 0}` (S5).
> 3. `n` is an `int` (passed by value without `&`), so `&` is needed to return the inputted count; `a` decays to the address of `a[0]`, so element writes inside the function directly modify the caller's array (S8–S9).
> 4. `matrix[1][2]` is `6` (2nd row, 3rd column), at row-major offset $1 \cdot 3 + 2 = 5$ (S13–S14).
> 5. Binary search runs in $O(\log n)$ instead of $O(n)$ by halving the range; when `sortedA[mid] == x`, record `ans = mid` and continue searching the left half (`hi = mid - 1`) (S11).
> 6. Advantages: $O(1)$ random access by index and simplicity for static data. Disadvantages: fixed compile-time size and inability to resize dynamically (S18).
> 7. Defining it globally makes the new type visible to all functions; a semicolon `;` is required after the closing brace `}` (S23, S25).
> 8. Whole-struct `cin >>`, `cout <<`, and arithmetic operators (`+`, `-`, etc.) are invalid; `a = b;` performs a member-wise copy (S30).
> 9. Only C-strings rely on a `'\0'` sentinel to mark string end; arrays of structs (or `int`s/`float`s) have no sentinel and require tracking the count `n` explicitly (S32).
> 10. `Item x` copies the whole struct (higher cost, caller unaffected); `Item& x` avoids copying and can modify the caller's struct; `const Item& x` avoids copying while preventing modification (S34).

## References

- Lecture slides: `CS160_Week5.pdf` (*Week 5: Arrays & struct*, slides 1–35), CS160 Introduction to Computer Science (private course material, not published).
- CS160 syllabus: `APCS_CS160_Course syllabus_2025.pdf`, §5 Teaching plan and §7 Textbooks (private).
- Stephen Prata, *C++ Primer Plus*, SAMS — chapters on compound types (arrays and structures).
- Walter Savitch, *Absolute C++*, 6th ed., Addison-Wesley — chapters on arrays and structures.

Previous: [[Courses/CS160/Lecture-4-Functions-and-Strings|Lecture 4]] · Course: [[Courses/CS160/index|CS160]]
