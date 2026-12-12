---
title: Lecture 5 — Arrays and Structs
note_id: programming-and-algorithms-arrays-and-structs
lang: en
type: article
order: 50
sources:
  - "Programming: weekly slides 5 (local source) (slides 1–35)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Stephen Prata, C++ Primer Plus (chapters on arrays and structures); Walter Savitch, Absolute C++ (chapters on arrays and structures)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - programming-and-algorithms
  - arrays
  - structs
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> - **Source.** The lecture slides `Programming: weekly slides 5 (local source)`. **(S12)** means "slide 12".
> - **Lecture vs. extra help.** Normal text explains what the slides say. Boxes titled **Supplementary** are extra help that is not on the slides. **Exam focus** lists what is most likely to be asked on a paper exam.
> - **Every program here was compiled and run** with `g++ -std=c++17`; the output shown is the real output.
> - **Status.** Not yet checked line by line against the slides by the site owner.

## Why this lecture matters

Imagine storing the scores of 100 students with 100 separate variables: `score1`, `score2`, … and a loop could not even go through them. An **array** stores many values of the **same type** under one name, numbered 0, 1, 2, …, so a loop can process them all. And a shop item has an ID, a name and a price: values of **different types** that belong together. A **struct** groups them into one new type. Arrays and structs together let you model real data, such as a whole shop inventory.

The lecture in three parts:

1. one-dimensional arrays: declaring, initializing, accessing, passing to functions (S3–S11);
2. two- and multi-dimensional arrays, and what arrays are good and bad at (S12–S20);
3. structs, and arrays of structs (S21–S35).

**Before you start:** [[Library/programming-and-algorithms/repetition-and-loops|Lecture 3.2]] (loops) and [[Library/programming-and-algorithms/functions-and-strings|Lecture 4]] (functions, reference arguments, C-strings).

## 1. One-dimensional arrays

### 1.1 What an array is

An **array** is a data structure that stores **multiple values of the same type** in **contiguous memory slots**, one right after another (S3). It is useful for large datasets or collections of similar items (S3).

```cpp
<data type> <arrayName>[<size>];

int a[5];      // 5 integers: a[0], a[1], a[2], a[3], a[4]
```

```text
index:   0     1     2     3     4
a     [  ?  |  ?  |  ?  |  ?  |  ?  ]
```

The **size must be a constant expression known at compile time**, for example `5` or a `const int` (S4).

### 1.2 Initializing

An array can be initialized when it is declared; an **uninitialized** array holds **garbage** (S5):

```cpp
int a1[5]={1, 2, 3, 4, 5};   // 1 2 3 4 5   all elements
int a2[5]={1, 2};            // 1 2 0 0 0   some elements; the rest become 0
int a3[5]={0};               // 0 0 0 0 0   all elements = 0
int a4[]={1, 2, 3, 4, 5};    // 1 2 3 4 5   the size (5) is counted automatically
```

(S5)

### 1.3 Accessing and iterating

Access an element by its **index**, which **starts at 0**: valid indices are 0 to size − 1 (S6).

```cpp
int first=a[0]; //Access the 1st element
int last=a[4];  //Access the last/5th element
```

**Be careful with out-of-range access** (S6): `a[5]` does not exist for `int a[5]`, and C++ will not stop you (Lecture 4, S30).

Use a loop to go through all the elements (S7):

```cpp
for (int i=0; i<size; ++i) {
     cout << a[i] << " ";
}
```

> [!question]- Check yourself
> After `int a[6] = {2, 4};`, what are `a[1]`, `a[5]` and `a[6]`?
>
> **Answer.** `a[1]` is 4; `a[5]` is 0 (the elements not listed become 0); `a[6]` is **out of range**: the array only has indices 0 to 5, so reading it is an error.

### 1.4 Passing an array to a function

```cpp
void doSth(int a[100], int size);   // the slide's "fixed-size" form
void doSth(int a[], int size);      // accepts an int array of any size
```

(S8) Two things to remember:

- the function does not know the size, so **pass the number of elements separately**;
- **the array elements can be changed permanently from inside the function** (S8): an array is passed by its address, not copied. (In fact C++ treats `int a[100]` in a parameter exactly like `int a[]`: the 100 is not checked.)

The slide's complete example (S9):

```cpp
const int MAX=1000;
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
    for (int i=0; i<n; ++i)
        cout << a[i] << " ";
}

void inputArray(int a[], int& n) {
    cout<<"Input the number of elements: ";
    cin >> n;
    for (int i=0; i<n; ++i) {
        cout << "Element" << i+1 << " : ";
        cin >> a[i];
    }
}

long long sumArr(int a[], int n) {
    long long sum=0;
    for (int i=0; i<n; ++i)
        sum += a[i];
    return sum;
}
```

Notice the pattern: the array is declared with a **maximum** size (`MAX`), and a separate variable (`size`) counts how many elements are **actually used**. `inputArray` takes `int& n` because it must **give the count back** to `main`, while the array needs no `&`.

### 1.5 Exercises (S10–S11)

For an array of N integers, write functions to:

1. check whether the array is **sorted in ascending order**;
2. print all the **prime numbers in reverse order** of input;
3. **remove duplicated numbers**, keeping the first of each, and print the new array;
4. `int findX(int a[], int n, int x);` return the **index of x**, or −1 if not found;
5. if the array is **sorted ascending**: find the index of x again, and find the index of the **first** x: `int find1stX(int sortedA[], int n, int x);`

> [!example]- Supplementary — Solutions (try first!)
> ```cpp
> #include <iostream>
> using namespace std;
>
> bool isAscending(int a[], int n) {
>     for (int i = 0; i + 1 < n; ++i)
>         if (a[i] > a[i + 1]) return false;      // one pair out of order is enough
>     return true;
> }
>
> bool isPrime(int x) {
>     if (x < 2) return false;
>     for (int d = 2; d * d <= x; ++d)
>         if (x % d == 0) return false;
>     return true;
> }
>
> void printPrimesReversed(int a[], int n) {
>     for (int i = n - 1; i >= 0; --i)            // walk from the end
>         if (isPrime(a[i])) cout << a[i] << " ";
>     cout << endl;
> }
>
> void removeDuplicates(int a[], int& n) {        // n changes, so pass it by reference
>     int k = 0;                                  // number of values kept so far
>     for (int i = 0; i < n; ++i) {
>         bool seen = false;
>         for (int j = 0; j < k; ++j)
>             if (a[j] == a[i]) seen = true;
>         if (!seen) a[k++] = a[i];
>     }
>     n = k;
> }
>
> int findX(int a[], int n, int x) {              // linear search
>     for (int i = 0; i < n; ++i)
>         if (a[i] == x) return i;
>     return -1;
> }
>
> int find1stX(int sortedA[], int n, int x) {     // binary search for the FIRST x
>     int lo = 0, hi = n - 1, answer = -1;
>     while (lo <= hi) {
>         int mid = (lo + hi) / 2;
>         if (sortedA[mid] < x) lo = mid + 1;
>         else if (sortedA[mid] > x) hi = mid - 1;
>         else { answer = mid; hi = mid - 1; }    // found: remember it, keep looking left
>     }
>     return answer;
> }
>
> int main() {
>     int a[] = {7, 4, 7, 11, 4, 9, 2};
>     int n = 7;
>     cout << isAscending(a, n) << endl;
>     printPrimesReversed(a, n);
>     removeDuplicates(a, n);
>     for (int i = 0; i < n; ++i) cout << a[i] << " ";
>     cout << "(n = " << n << ")" << endl;
>     cout << findX(a, n, 11) << " " << findX(a, n, 5) << endl;
>
>     int s[] = {1, 3, 3, 3, 5, 8};
>     cout << isAscending(s, 6) << " " << find1stX(s, 6, 3) << " " << find1stX(s, 6, 4) << endl;
>     return 0;
> }
> ```
>
> Output:
>
> ```text
> 0
> 2 11 7 7 
> 7 4 11 9 2 (n = 5)
> 2 -1
> 1 1 -1
> ```
>
> **Why a sorted array helps.** Linear search looks at elements one by one: up to n steps. **Binary search** compares x with the **middle** element and throws away the half where x cannot be, so it needs only about $\log_2 n$ steps (about 10 for 1000 elements). To find the **first** x, keep searching **to the left** after a match: in `1 3 3 3 5 8`, the first 3 is at index 1.

## 2. Two- and multi-dimensional arrays

### 2.1 A table of rows and columns

A **2D array** is an **array of arrays**, used for matrices, tables or grids (S12):

```cpp
<data type> <array name>[<rows>][<columns>];

int matrix[3][4];    // 3 rows, 4 columns; rows and columns must be constants
```

Initialize it with **nested braces**, one inner brace per row (S13):

```cpp
int matrix[2][3]={{1, 2, 3}, {4, 5, 6}};
```

```text
           column 0   column 1   column 2
row 0         1          2          3
row 1         4          5          6
```

Access an element with **row index, then column index**, both starting at 0 (S14):

```cpp
int val=matrix[1][2];   // 2nd row, 3rd column: 6
```

Go through it with **nested loops**: the outer loop over rows, the inner loop over columns (S15):

```cpp
for (int i=0; i<n; ++i){
    for (int j=0; j<m; ++j){
        cout << matrix[i][j] << " ";
    }
    cout << endl;
}
```

C++ also allows more dimensions, for example `int tensor[2][3][4];`, a 2 × 3 × 4 array (S16).

> [!question]- Check yourself
> For `int t[3][4];`, how many elements are there, and what are the first and last valid elements?
>
> **Answer.** 3 × 4 = 12 elements; the first is `t[0][0]`, the last is `t[2][3]`.

### 2.2 Common operations, pros and cons

Common operations on arrays (S17): **traversing** (visiting every element), **searching** (e.g. linear search), **sorting** (e.g. bubble sort) and **updating** an element.

| Advantages | Disadvantages |
| --- | --- |
| **fast access** to any element by index ("random access") | **fixed size** |
| suitable for **static** data (a size known in advance) | cannot **resize** like a `vector` |

(S18) In short: 1D arrays store a list of items of one type, 2D arrays store a matrix-like table, and arrays are efficient but fixed in size (S19).

### 2.3 Exercises on 2D arrays (S20)

For an N × M array:

1. print the sum of each **row**, each **column**, the **diagonal** and the **anti-diagonal**;
2. **rotate** it 90° clockwise and 90° counter-clockwise, and print both results;
3. **multiply** it by another 2D array and return the product.

> [!example]- Supplementary — Solutions (try first!)
> ```cpp
> #include <iostream>
> using namespace std;
>
> const int MAXN = 10;
>
> void print(int m[][MAXN], int rows, int cols) {
>     for (int i = 0; i < rows; ++i) {
>         for (int j = 0; j < cols; ++j) cout << m[i][j] << " ";
>         cout << endl;
>     }
> }
>
> int main() {
>     int a[MAXN][MAXN] = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
>     int n = 3, m = 3;
>
>     // sums of each row and each column
>     for (int i = 0; i < n; ++i) {
>         int sum = 0;
>         for (int j = 0; j < m; ++j) sum += a[i][j];
>         cout << "row " << i << ": " << sum << endl;
>     }
>     for (int j = 0; j < m; ++j) {
>         int sum = 0;
>         for (int i = 0; i < n; ++i) sum += a[i][j];
>         cout << "column " << j << ": " << sum << endl;
>     }
>     // diagonal and anti-diagonal (square matrix)
>     int d = 0, ad = 0;
>     for (int i = 0; i < n; ++i) { d += a[i][i]; ad += a[i][n - 1 - i]; }
>     cout << "diagonal: " << d << ", anti-diagonal: " << ad << endl;
>
>     // rotate 90 degrees clockwise: an n x m array becomes m x n
>     int cw[MAXN][MAXN], ccw[MAXN][MAXN];
>     for (int i = 0; i < n; ++i)
>         for (int j = 0; j < m; ++j) {
>             cw[j][n - 1 - i] = a[i][j];
>             ccw[m - 1 - j][i] = a[i][j];
>         }
>     cout << "clockwise:" << endl;         print(cw, m, n);
>     cout << "counter-clockwise:" << endl; print(ccw, m, n);
>
>     // multiply a (n x m) by b (m x p)
>     int b[MAXN][MAXN] = {{1, 0}, {0, 1}, {1, 1}};
>     int p = 2, c[MAXN][MAXN];
>     for (int i = 0; i < n; ++i)
>         for (int j = 0; j < p; ++j) {
>             c[i][j] = 0;
>             for (int k = 0; k < m; ++k) c[i][j] += a[i][k] * b[k][j];
>         }
>     cout << "product:" << endl; print(c, n, p);
>     return 0;
> }
> ```
>
> Output:
>
> ```text
> row 0: 6
> row 1: 15
> row 2: 24
> column 0: 12
> column 1: 15
> column 2: 18
> diagonal: 15, anti-diagonal: 15
> clockwise:
> 7 4 1 
> 8 5 2 
> 9 6 3 
> counter-clockwise:
> 3 6 9 
> 2 5 8 
> 1 4 7 
> product:
> 4 5 
> 10 11 
> 16 17 
> ```
>
> **Ideas to remember.** The main diagonal is `a[i][i]`; the anti-diagonal is `a[i][n-1-i]`. Rotating clockwise sends element `(i, j)` to `(j, n-1-i)`: the first row becomes the last column. The product needs the number of columns of `a` to equal the number of rows of `b`, and `c[i][j]` is the sum over k of `a[i][k] * b[k][j]` (row i of `a` times column j of `b`). When a 2D array is a function parameter, all sizes except the first must be written: `int m[][MAXN]`.

## 3. Structs

### 3.1 Why structs

A **structure** groups **different types of data under one name** (S21). It is useful for modelling real-world things: a person, a house, a laptop, a product (S21). With arrays alone, a shop inventory would need a separate array for the names, another for the prices and another for the barcodes (S21). With a structure, each product groups its description (a character array), its price and cost (two floats) and its barcode (an int), and the whole inventory becomes **one array of products** (S22).

### 3.2 Defining a struct

Structures are usually defined **globally**, outside `main`, because a struct is like a **specification of a new data type**, and all functions should be able to use it (S23). Each component is a **member**, referred to by its **name**, not by an index; unlike array elements, members may have **different types** (S24).

```cpp
struct Item {               // struct <Name> {
    int ID;                 //     <type1> member1;
    char sName[50];         //     <type2> member2;
    float price;            //     ...
};                          // };   <- note the semicolon
```

(S25) `ID`, `sName` and `price` are **member names**; `Item` is a new **user-defined type**.

### 3.3 Variables of a struct type, and their members

Once the type exists, declare **instances** (variables, or "objects") of it as usual (S26):

```cpp
Item one_item;
```

Access a member with the **dot**, the "direct member access" operator (S27):

```cpp
one_item.ID         //an int, ID of the item
one_item.sName      //sName of the item
one_item.sName[0]   //1st char of sName
one_item.price      //a float, the price
```

Members work like ordinary variables of their type (S28): `cin >> one_item.price;`, `cout << one_item.sName;`. A struct can be **initialized with braces**, in the order of its members (S29):

```cpp
Item one_item = {17, "Coffee", 5.7};
```

### 3.4 What you can do with a whole struct

Very little (S30): you **cannot** read or write a whole struct with `cin`/`cout`, and you **cannot** use arithmetic on it. You **can** assign one struct variable to another: this does a **member-wise copy**, copying each member (S30).

> [!question]- Check yourself
> Which of these are allowed for `Item x, y;`? (a) `x = y;` (b) `cin >> x;` (c) `x.price = y.price * 2;` (d) `if (x == y)`
>
> **Answer.** (a) yes, member-wise copy; (c) yes, it works on members. (b) and (d) are not allowed on a whole struct (S30).

### 3.5 Arrays of structs

An inventory of 100 items is an **array of 100 structs** (S31):

```cpp
Item shop[100];
```

Unlike a character array, an array of structs (or of `int`, `float`, …) **does not need an extra place** for a terminating null. So you must **keep track of how many items are actually stored** in a separate variable (S32).

Each element is reached by index, then each member by the dot (S33):

```cpp
Item shop[100];
int n; //number of items
cout << "How many items? ";
cin >> n; //number of items

//input N items of the shop
for (int i=0; i<n; ++i) {
   cout << "Item " << i+1 << ": " << endl;
   cout << "ID: ";
   cin >> shop[i].ID;
   cout << "Name: ";
   cin.ignore(1000, '\n');
   cin.get(shop[i].sName, 50, '\n');
   cout << "Price: ";
   cin >> shop[i].price;
}
```

`cin.ignore(1000, '\n')` throws away the rest of the previous line (the `'\n'` left after the ID) before `cin.get` reads a name with spaces (Lecture 4). (The slide shows some curly quotes; use straight quotes.)

### 3.6 Passing a struct to a function

Choose call by reference or call by value (S34):

```cpp
void doSth(Item& one_item);         // by reference: efficient, can change the item
void doSth(const Item& one_item);   // by reference, but locked against changes
Item doSth(Item one_item);          // by value: pass a copy, return an item
Item doSthElse(Item shop[], int n); // a whole array of items
```

Passing **by reference is efficient** because a struct can be large, and copying it costs time and memory. Add `const` when the function only needs to **read** the item (S34).

### 3.7 Exercise: a Shop Management System (S35)

Build a program that can: input items (ID, name, price, stock level), one by one, up to **1000 items**; **search** for an item by ID, by name, etc.; **sell** items to a buyer and show the total to pay; **reload/import** new items; and so on.

> [!example]- Supplementary — The core functions (try first!)
> This shows the key ideas: an array with a counter `n`, searching, and a function that changes the array.
>
> ```cpp
> #include <cstring>
> #include <iostream>
> using namespace std;
>
> struct Item {
>     int ID;
>     char sName[50];
>     float price;
>     int stock;
> };
>
> const int MAX_ITEMS = 1000;
>
> int findByID(const Item shop[], int n, int id) {
>     for (int i = 0; i < n; ++i)
>         if (shop[i].ID == id) return i;
>     return -1;
> }
>
> int findByName(const Item shop[], int n, const char name[]) {
>     for (int i = 0; i < n; ++i)
>         if (strcmp(shop[i].sName, name) == 0) return i;
>     return -1;
> }
>
> // Sell quantity units of item id; return the money to pay, or -1 if impossible.
> float sell(Item shop[], int n, int id, int quantity) {
>     int i = findByID(shop, n, id);
>     if (i == -1 || quantity <= 0 || quantity > shop[i].stock) return -1;
>     shop[i].stock -= quantity;            // shop is an array: the change is permanent
>     return quantity * shop[i].price;
> }
>
> int main() {
>     Item shop[MAX_ITEMS];
>     int n = 0;
>     shop[n++] = {17, "Coffee", 5.7f, 10};
>     shop[n++] = {21, "Green Tea", 4.0f, 3};
>
>     cout << findByID(shop, n, 21) << " " << findByName(shop, n, "Coffee") << endl;
>     cout << sell(shop, n, 17, 2) << " " << shop[0].stock << endl;
>     cout << sell(shop, n, 21, 5) << endl;        // not enough stock
>     return 0;
> }
> ```
>
> Output:
>
> ```text
> 1 0
> 11.4 8
> -1
> ```
>
> Names are compared with `strcmp`, not `==` (Lecture 4). `shop[n++] = {…}` stores the item at position `n`, then adds 1 to `n`. Lecture 7.1 revisits this system with dynamically allocated names.

## Exam focus

> [!tip] What a paper exam is likely to ask
> - **Indices run from 0 to size − 1**; `a[size]` is out of range, and C++ does not check.
> - **Initialization rules**: `{1, 2}` fills the rest with 0; `{0}` sets all to 0; `int a[] = {…}` counts the size; an uninitialized local array holds garbage.
> - **Passing arrays**: no `&` is needed for the elements to change; pass the count separately; use `int& n` if the function changes the count.
> - **Trace nested loops over a 2D array**: `a[i][j]` is row i, column j; know the formulas for diagonal (`a[i][i]`), anti-diagonal (`a[i][n-1-i]`) and rotation.
> - **Linear vs. binary search**: binary search needs a **sorted** array and takes about $\log_2 n$ steps.
> - **Struct syntax**: the `;` after the closing brace; access with `.`; initialization in member order; only assignment works on a whole struct.
> - **Array of structs**: `shop[i].price`; keep a separate count.
> - **Passing a struct**: `Item&` (efficient, can change), `const Item&` (efficient, read-only), `Item` (a copy).

## Common misconceptions and important distinctions

- **"An array of 5 has indices 1 to 5."** They are 0 to 4 (S6).
- **"An array parameter is a copy."** No: changes inside the function are permanent (S8).
- **"The function knows the array's size."** It does not; pass it (S8–S9).
- **Arrays vs. structs**: an array holds many values of **one** type, reached by **index**; a struct holds members of **different** types, reached by **name** (S24).
- **"I can `cin >>` a whole struct or compare two structs with `==`."** Not allowed; only assignment works on a whole struct (S30).
- **Character arrays need room for `'\0'`; arrays of structs or numbers do not**, but they need a separate count (S32).

## Summary

| Idea | Code | Slides |
| --- | --- | --- |
| 1D array | `int a[5];` contiguous, same type, constant size | S3–S4 |
| Initialization | `{1, 2}` → `1 2 0 0 0`; `{0}`; `int a[] = {…}` | S5 |
| Access | `a[i]`, i from 0 to size − 1 | S6 |
| Iterate | `for (int i = 0; i < size; ++i)` | S7 |
| Pass to a function | `void f(int a[], int n)`; changes are permanent | S8–S9 |
| 2D array | `int m[rows][cols];` `m[i][j]`; nested loops | S12–S15 |
| More dimensions | `int t[2][3][4];` | S16 |
| Pros / cons | fast index access / fixed size | S18 |
| struct | `struct Item { int ID; char sName[50]; float price; };` | S21–S25 |
| Members | `one_item.price`; brace initialization | S26–S29 |
| Whole-struct operations | assignment (member-wise copy) only | S30 |
| Array of structs | `Item shop[100];` + a count; `shop[i].ID` | S31–S33 |
| Pass a struct | `Item&`, `const Item&`, `Item` | S34 |

## Key terms

| Term | Meaning in plain words |
| --- | --- |
| **array** | many values of the same type, stored next to each other, numbered from 0 |
| **element** | one value in an array |
| **index** | the position number of an element, starting at 0 |
| **out-of-range access** | using an index outside 0 … size − 1 |
| **2D array** | an array of arrays: a table of rows and columns |
| **linear search** | checking the elements one by one |
| **binary search** | repeatedly halving a sorted array to find a value |
| **struct** | a user-defined type that groups members of different types |
| **member** | one named component of a struct |
| **instance** | a variable of a struct type |
| **dot operator `.`** | accesses a member: `item.price` |
| **member-wise copy** | assigning one struct to another copies every member |

## Review questions

1. What does `int a2[5] = {1, 2};` contain? And an uninitialized `int a[5];`?
2. What are the valid indices of `int a[8];`?
3. Why does `inputArray(int a[], int& n)` use `&` for `n` but not for `a`?
4. Write a loop that prints a 2D array of `n` rows and `m` columns, one row per line.
5. Which element is `matrix[1][2]` in `int matrix[2][3] = {{1,2,3},{4,5,6}};`?
6. Give two advantages and two disadvantages of arrays.
7. Define a struct `Student` with an ID, a name of up to 30 characters and a GPA. How do you print a student's GPA?
8. Which operations are allowed on a whole struct?
9. Why does an array of structs need a separate count variable?
10. What is the difference between `void f(Item x)`, `void f(Item& x)` and `void f(const Item& x)`?

> [!question]- Short answers
> 1. `1 2 0 0 0`; garbage (S5).
> 2. 0 to 7 (S6).
> 3. Array elements can be changed through the array parameter anyway; `n` is an ordinary `int`, so it needs `&` for its new value to reach `main` (S8–S9).
> 4. `for (int i = 0; i < n; ++i) { for (int j = 0; j < m; ++j) cout << a[i][j] << " "; cout << endl; }` (S15).
> 5. 6: row 1, column 2 (S14).
> 6. Fast index access, suits static data; fixed size, cannot be resized (S18).
> 7. `struct Student { int ID; char name[31]; float gpa; };` then `cout << s.gpa;` (S25, S27).
> 8. Assignment, which copies member by member (S30).
> 9. There is no terminating marker as with C-strings, so the program must remember how many elements are used (S32).
> 10. A copy; the original, which can be changed; the original, read-only (S34).

## References

- Lecture slides: `Programming: weekly slides 5 (local source)` (*Week 5: Arrays & struct*, slides 1–35), Programming & Algorithmic Thinking Introduction to Computer Science (course material, not published).
- Programming & Algorithmic Thinking syllabus: `Programming & Algorithmic Thinking syllabus (local source)`, §5 teaching plan.
- Stephen Prata, *C++ Primer Plus*: chapters on arrays and structures.
- Walter Savitch, *Absolute C++*: chapters on arrays and structures.

Previous: [[Library/programming-and-algorithms/functions-and-strings|Lecture 4]] · Next: [[Library/programming-and-algorithms/arrays-and-indexed-data|Topic 4]] · Course: [[Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
