---
title: Lecture 7.1 — Pointers and Dynamic Memory
note_id: programming-and-algorithms-pointers-and-dynamic-memory
lang: en
type: article
order: 71
sources:
  - "Programming: weekly slides 7a (local source) (slides 1–32)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Stephen Prata, C++ Primer Plus (chapters on pointers, memory models, and dynamic allocation); Walter Savitch, Absolute C++ (chapters on pointers and dynamic arrays)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - programming-and-algorithms
  - pointers
  - dynamic-memory
  - memory-management
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> - **Source.** The lecture slides `Programming: weekly slides 7a (local source)`. **(S12)** means "slide 12".
> - **Lecture vs. extra help.** Normal text explains what the slides say. Boxes titled **Supplementary** are extra help that is not on the slides: analogies, step-by-step traces, programs and answers. Boxes titled **Going further** are optional; skip them on a first reading.
> - **Every program here was compiled and run** with `g++ -std=c++17`; the output shown is the real output.
> - **Status.** Not yet checked line by line against the slides by the site owner.

## Why this lecture matters

Until now, every array you wrote had a size fixed **when the program was written**: `int a[5];`, `Item shop[100];` ([[Library/programming-and-algorithms/arrays-and-structs|Lecture 5]]). But often the size is only known **while the program runs**: how many students are in the file? How many items does the user want to enter? Pointers solve this. They let a program ask for memory while it is running, so that data structures can **grow and shrink** as needed (S9–S10).

This lecture builds that ability in five steps:

1. how memory is organized, and what an **address** is (S3–S4);
2. what a **pointer** is and how to declare one (S5–S12);
3. how to ask for memory with `new` and give it back with `delete` (S13–S18);
4. how pointers work with **functions** and **structs** (S19–S21);
5. **dynamic arrays**: arrays whose size is decided at run time (S22–S32).

**Before you start**, make sure you are comfortable with: variables and types, arrays and `struct` ([[Library/programming-and-algorithms/arrays-and-structs|Lecture 5]]), and pass-by-reference parameters (`int& x`, [[Library/programming-and-algorithms/functions-and-strings|Lecture 4]]).

## 1. Memory: a long row of numbered boxes

### 1.1 Cells and addresses

When a program runs, its variables live in **RAM** (Random Access Memory), the computer's **primary memory**. Files on a disk are **secondary memory** (S3). RAM is shared: the **operating system** uses part of it, and each **application** uses part of it for its variables and functions (S3).

Picture RAM as a very long row of boxes (S3):

- each box, called a **cell**, holds **1 byte** (8 bits);
- each cell has a number, its **address**, starting at 0;
- a 4 GB RAM has about 4 billion cells, with addresses from $0$ to $2^{32} - 1$ (S3).

```text
address:   0     1     2     3    ...   65    66    67    68   ...   2^32-1
         [   ] [   ] [   ] [   ]  ... [   ] [   ] [   ] [   ]  ...  [   ]
```

> [!note] Supplementary — An analogy
> Think of a street with houses numbered 0, 1, 2, … Every house can hold one small thing (one byte). To find something, you need its **house number**. In a computer, the house number is the **address**.

### 1.2 Where a variable lives

What happens when you write `int x;`? (S4)

1. The computer reserves a **group of neighbouring cells**.
2. The name `x` is attached to the **first** of those cells.
3. **How many** cells? That depends on the type. An `int` usually needs 4 bytes, so 4 cells.

So the **address of a variable is the address of its first cell** (S4). If `x` occupies cells 65, 66, 67 and 68, then the address of `x` is 65. Right after `int x;`, the cells hold whatever was there before: unknown values, shown as `?`.

```text
int x;
          65    66    67    68
   x   [  ? ] [  ? ] [  ? ] [  ? ]        address of x = 65
```

When you assign `x = 1057;`, the value is **split into bytes**, and the bytes are stored one per cell, **starting from the first cell** (S4). The slide shows the result as `21 4 0 0`:

```text
x = 1057;
          65    66    67    68
   x   [ 21 ] [  4 ] [  0 ] [  0 ]
```

> [!example]- Going further — Why is 1057 stored as `21 4 0 0`?
> The slide writes the bytes in **hexadecimal** (base 16). In hexadecimal, $1057 = 4 \times 256 + 33$, so 1057 is `0x421`: the low byte is `0x21` (33 in decimal) and the next byte is `0x04`. Most PCs store the **lowest byte first**; this order is called *little-endian*. So the four cells hold `21`, `4`, `0`, `0`.
>
> You can check it yourself. This program prints the four bytes of `x` in hexadecimal:
>
> ```cpp
> #include <cstdio>
>
> int main() {
>     int x = 1057;
>     const unsigned char* b = reinterpret_cast<const unsigned char*>(&x);
>     for (int i = 0; i < 4; i++)
>         std::printf("%x ", b[i]);   // print each byte in hexadecimal
>     std::printf("\n");
>     return 0;
> }
> ```
>
> Output:
>
> ```text
> 21 4 0 0
> ```

> [!question]- Check yourself
> A `double` usually takes 8 bytes. If `double d;` is placed starting at cell 200, which cells does it occupy, and what is the address of `d`?
>
> **Answer.** Cells 200 to 207; the address of `d` is 200, the address of its first cell.

## 2. What is a pointer?

### 2.1 A variable that stores an address

A **pointer** is just another kind of variable (S5). An `int` variable stores a whole number; a `float` variable stores a real number; a **pointer variable stores an address**, the location of another variable or object in memory (S5–S6). We say the pointer **points to** that variable.

Like any variable, a pointer has its own cells in memory. What is written in those cells is an address (S6). So **the value of a pointer is a memory location** (S6).

```text
     p                        x
  [  65  ]  ───────────►  [ 1057 ]
  a pointer               an int at address 65
  (its value is 65)
```

> [!note] Supplementary — The analogy continued
> If `x` is a house, a pointer is a **piece of paper with the house number written on it**. The paper is not the house. But if you hold the paper, you can go to the house, look inside, or change what is inside.

A pointer must be **defined** (declared) and **initialized** (given a starting value) before you use it (S5). We can have pointers to integers, to floating-point numbers, to characters, to structs and to objects. **Each of these is a different pointer type**: a pointer to `int` is not the same type as a pointer to `float` (S7).

> [!note] Supplementary — Why does the type matter?
> An address only says where something **starts**. The type tells the computer **how many cells to read and how to interpret them**: 4 cells as a whole number for `int*`, 1 cell as a character for `char*`, and so on.

### 2.2 Declaring a pointer

Put a `*` after the type (S8):

```cpp
int* p1;    // p1 can store the address of an int
float* p2;  // p2 can store the address of a float
```

Read `int* p1` as "**p1 is a pointer to int**".

A second way gives the pointer type a new name with `typedef` (S8):

```cpp
typedef int* int_pointer;  // int_pointer now means "int*"
int_pointer p1;            // same as: int* p1;
```

### 2.3 Why do we need pointers?

You may be wondering why pointers are needed at all (S9). They make it possible to use **data structures that grow and shrink while the program is running** (S9). The first use you will see: choosing the **size of an array at run time** instead of at compile time. A list of names, for example, can get its size from the user while the program runs, which a simple fixed-size array cannot do (S10). Section 5 shows how.

### 2.4 A trap, and the best starting value

What are the types of these variables? (S11)

```cpp
int* ptr1, obj1;      // watch out!
char* ptr2, *ptr3;
float obj2, *ptr4;
```

The `*` belongs to **each name separately**, not to the type at the front:

| Variable | Type | Why |
| --- | --- | --- |
| `ptr1` | `int*` | it has a `*` |
| `obj1` | `int` | **no `*`**, so it is a plain `int`: the trap |
| `ptr2`, `ptr3` | `char*` | both have a `*` |
| `obj2` | `float` | no `*` |
| `ptr4` | `float*` | it has a `*` |

**What value does a local pointer start with?** The slide's answer: **garbage** (S11). Like an uninitialized `int`, an uninitialized pointer holds whatever bits were left in its cells, so it "points" to a random place. Using it is a serious bug.

The **best initial value for a pointer is `nullptr`** (S11). `nullptr` means "this pointer points to nothing yet", and you can test for it.

```cpp
int* p = nullptr;   // safe: clearly points nowhere
```

> [!tip] Supplementary — A habit that avoids the trap
> Declare **one pointer per line** and always give it a value: `int* p = nullptr;`

### 2.5 Getting an address with `&`

To make a pointer point to an existing variable, use the **address-of operator** `&` (S12):

```cpp
int variable;
int* ptr1 = &variable;   // ptr1 now holds the address of variable
```

`&variable` means "the address of `variable`".

To go the other way, from an address to the value stored there, write `*` in front of the pointer. This is called **dereferencing**, and Section 3 introduces it properly (S15).

> [!example] Supplementary — `&` and `*` in one small program
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     int x = 1057;
>     int* p = &x;          // p stores the address of x
>
>     cout << "x  = " << x << '\n';
>     cout << "*p = " << *p << '\n';          // follow the address: read x
>     cout << "p == &x ? " << (p == &x) << '\n';
>
>     *p = 2024;            // follow the address: write into x
>     cout << "x  = " << x << '\n';
>     return 0;
> }
> ```
>
> Output:
>
> ```text
> x  = 1057
> *p = 1057
> p == &x ? 1
> x  = 2024
> ```
>
> The last line shows the key idea: we never wrote `x = 2024`, yet `x` changed. Writing to `*p` writes to whatever `p` points to.

> [!warning] Supplementary — The symbols `*` and `&` each have two meanings
> | Symbol | In a declaration | In an expression |
> | --- | --- | --- |
> | `*` | `int* p;` — "p is a pointer to int" | `*p` — "the value at the address in p" (dereference) |
> | `&` | `int& r = x;` — "r is a reference to x" (Lecture 4) | `&x` — "the address of x" |
>
> Ask yourself: am I **declaring** something, or **using** it?

> [!question]- Check yourself
> After `int a = 3; int* p = &a; *p = *p + 4;`, what is the value of `a`?
>
> **Answer.** `7`. `*p` is `a`, so the line means `a = a + 4`.

## 3. Asking for memory while the program runs

### 3.1 `new`: get a fresh block of memory

So far a pointer pointed to a variable that already had a name. Now the interesting part: a program can **allocate memory dynamically**, that is, ask for memory **while it is running**, and store the address of that memory in a pointer (S13):

```cpp
int* ptr1 = new int;
```

The picture below is called a **pointer diagram**. It helps you see which memory has been allocated and what each pointer refers to (S13–S14). The box on the left is the pointer; the arrow shows where it points; the box on the right is the new memory.

```text
   ptr1
  [  ●──]──────►  [  ?  ]
                  dynamic variable (an int, no name)
```

Facts about `int* ptr1 = new int;` (S14):

- the new block has the size of **one `int`**;
- its contents are **uninitialized**: the `?` in the diagram;
- `new` is an **operator**: it gives back the **address** of the block it allocated.

> [!note] Supplementary — "A variable with no name"
> The new `int` has **no name** of its own. The only way to reach it is through the address stored in `ptr1`. If you lose that address, you lose the block (see *memory leak* in Section 5.3).
>
> Programmers call this area of memory the **heap** (or *free store*). Ordinary local variables, including the pointer `ptr1` itself, live in another area called the **stack**, and they disappear automatically at the end of their block.

### 3.2 Dereferencing: using the memory

We now have a pointer to some memory. How do we **put a value there, or read it**? By **dereferencing** the pointer with `*` (S15):

```cpp
*ptr1 = 10;   // "store 10 at the address held in ptr1"
```

Here is the **complete sequence** from the slide (S16): allocate, use, release.

```cpp
int* ptr1;
ptr1 = new int;
*ptr1 = 10;
// ...
cout << *ptr1;   // displays 10
delete ptr1;
```

```text
   ptr1
  [  ●──]──────►  [ 10 ]
                  dynamic variable
```

> [!example] Supplementary — Step by step
> | Line | What happens | `ptr1` | the block |
> | --- | --- | --- | --- |
> | `int* ptr1;` | a pointer is created | garbage | — |
> | `ptr1 = new int;` | a new `int` is allocated; its address goes into `ptr1` | address of the block | `?` |
> | `*ptr1 = 10;` | 10 is written into the block | (unchanged) | `10` |
> | `cout << *ptr1;` | the value in the block is read and printed | (unchanged) | `10` |
> | `delete ptr1;` | the block is given back to the system | **still the old address** | not yours anymore |
>
> The same program, made safe with `nullptr`:
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     int* ptr1 = nullptr;   // points nowhere yet
>     ptr1 = new int;        // ask for one int on the heap
>     *ptr1 = 10;            // store 10 in that int
>     cout << *ptr1 << '\n'; // displays 10
>     delete ptr1;           // give the int back
>     ptr1 = nullptr;        // forget the old address
>     cout << (ptr1 == nullptr) << '\n';
>     return 0;
> }
> ```
>
> Output:
>
> ```text
> 10
> 1
> ```

### 3.3 `delete`: give the memory back

When you are done with dynamic memory, you **must deallocate it**, that is, give it back to the system (S17). C++ does **not** clean it up for you: there is no required "garbage collection" (S17). To release it, use the `delete` operator:

```cpp
delete ptr1;
```

Read the slide's warning twice: **this does not delete the pointer variable!** (S17–S18). What `delete ptr1;` really does (S18):

- it **releases the memory block that `ptr1` points to**;
- if `ptr1` is `nullptr`, it does **nothing** (it is safe);
- it does **not** reset `ptr1`: `ptr1` still holds the old address;
- it does **not** change the contents of that memory.

The slide ends with "*Let's talk about the ramifications of this…*" (S18). Here they are.

> [!warning] Supplementary — A pointer to memory you gave back
> After `delete ptr1;`, `ptr1` still holds the old address, but that memory **no longer belongs to you**. Such a pointer is called a **dangling pointer**.
>
> Analogy: you moved out of a rented room but kept a note with its room number. The note still "works", yet someone else may live there now. Going back in is not allowed.
>
> Two typical bugs follow:
>
> - **using it again** (`*ptr1 = 5;` after `delete`). It may seem to work in a small test, because the old value is still there, and then crash or corrupt data later;
> - **deleting it twice** (`delete ptr1;` again). This damages the memory manager.
>
> **The fix is one line: after `delete ptr1;` write `ptr1 = nullptr;`** A second `delete` then does nothing, and a check `if (ptr1 != nullptr)` tells you whether the pointer is usable. The slides use the same habit for arrays (S28).

> [!question]- Check yourself
> True or false: after `delete p;`, the variable `p` no longer exists.
>
> **Answer.** False. `p` still exists and still holds the old address. Only the block it pointed to was released (S17–S18).

## 4. Pointers with functions and structs

### 4.1 Passing a pointer to a function

A pointer can be passed to a function in the two ways you already know (S19).

**Pass by value**, as in `int* p`: the function receives a **copy** of the pointer.
- The address stored in the caller's pointer is **not changed**.
- The variable it points to **can be changed**.

**Pass by reference** (C++), as in `int*& p`: the function receives the **actual pointer**.
- The address stored in the caller's pointer **can be changed**.
- The variable it points to **can be changed**.

The two examples from the slide (S20):

```cpp
void doSth(int* p, int* q) {
    *p = 10; // the mem block p points to WILL be changed
    //...
    p = q;   // p is changed LOCALLY, the ACTUAL argument is NOT changed
}

void doSthElse(int*& p, int* q) {
    *p = 5;  // the mem block p points to WILL be changed
    //...
    p = q;   // the ACTUAL p will be changed outside also
}
```

> [!example] Supplementary — Trace it
> ```cpp
> #include <iostream>
> using namespace std;
>
> void doSth(int* p, int* q) {
>     *p = 10;  // changes the int that p points to
>     p = q;    // changes only the local copy of p
> }
>
> void doSthElse(int*& p, int* q) {
>     *p = 5;   // changes the int that p points to
>     p = q;    // changes the caller's p too
> }
>
> int main() {
>     int a = 1, b = 20;
>     int* p = &a;
>     int* q = &b;
>
>     doSth(p, q);
>     cout << "after doSth:     a=" << a << " b=" << b
>          << " p points to " << (p == &a ? "a" : "b") << '\n';
>
>     doSthElse(p, q);
>     cout << "after doSthElse: a=" << a << " b=" << b
>          << " p points to " << (p == &a ? "a" : "b") << '\n';
>     return 0;
> }
> ```
>
> Output:
>
> ```text
> after doSth:     a=10 b=20 p points to a
> after doSthElse: a=5 b=20 p points to b
> ```
>
> 1. **`doSth(p, q)`**: the function gets a **copy** of `p`, which points to `a`. `*p = 10` writes into `a`, so `a` becomes 10. `p = q` changes only the copy; `main`'s `p` still points to `a`.
> 2. **`doSthElse(p, q)`**: the function's `p` **is** `main`'s `p`. `*p = 5` writes into `a`, so `a` becomes 5. `p = q` makes `main`'s `p` point to `b`.
>
> Rule of thumb: use `T*&` when the function must **change where the caller's pointer points**, for example a function that allocates memory for it.

### 4.2 A pointer to a struct

A pointer can also store the address of a `struct` variable (S21). There are two ways to reach a member through it:

```cpp
struct Item {
    int ID;
    char sName[50];
    float price;
    int stock;
};

Item* pStruct;

(*pStruct).price = 7.5;   // dereference, then direct access with "."
pStruct->price = 7.5;     // the same thing: indirect access with "->"
```

(The slide only declares `pStruct`; in a real program it must first point to an `Item`, as in the example below.)

> [!note] Supplementary — Why the parentheses, and why `->`
> In C++ the dot `.` is applied **before** the `*`. So `*pStruct.price` would mean `*(pStruct.price)`, which is an error because a pointer has no members. The parentheses in `(*pStruct).price` say "first follow the pointer, then take `.price`". Because this is written so often, C++ offers the shortcut **`pStruct->price`**, read "the price of the item that pStruct points to".
>
> ```cpp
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
> int main() {
>     Item coffee = {101, "Coffee", 3.5f, 20};
>     Item* pStruct = &coffee;
>
>     (*pStruct).price = 7.5;   // dereference, then use the dot
>     cout << coffee.price << '\n';
>
>     pStruct->price = 8.0;     // the arrow does both steps
>     cout << coffee.price << '\n';
>     return 0;
> }
> ```
>
> Output:
>
> ```text
> 7.5
> 8
> ```

## 5. Dynamic arrays

### 5.1 Why allocate at run time?

Why would anyone allocate a **single** integer at run time instead of just declaring it? Mostly, we don't. Allocating one `int` was a way to learn the **mechanics** of `new` and `delete`. The real use is for **arrays** (S22).

With dynamic allocation, we can **wait until the program runs** to decide how big the array should be. The array is still "fixed size" once created, but the size can now come from a **variable** (S23).

### 5.2 Allocating and using a dynamic array

First, recall what an array name is. After `char name[21];`, the name `name` is a **constant address**: the address of the first of 21 characters (S24). A dynamic array works the same way, except that the address is stored in a pointer variable.

**Step 1.** Declare a pointer to the **element type** (S25): `char* char_ptr;` for an array of characters, `int* int_ptr;` for an array of integers.

**Step 2.** Allocate with `new type[size]`, where `size` can be a variable (S26):

```cpp
int size;
int* pArr;
cout << "Please input the number of elements: ";
cin >> size;
pArr = new int[size];
```

If the user types 21:

```text
   pArr
  [  ●──]──────►  [ | | | | | | | | | | | | | | | | | | | | ]
                    21 integers (elements 0 – 20)
```

**Step 3.** Use it **exactly like an ordinary array**. The pointer diagram looks the same as for a static array, so the elements are accessed the same way (S27):

```cpp
pArr[index] = 37;
```

### 5.3 Releasing it: `delete[]`

The only difference comes at the end: you must give the memory back, and for an array you write **`delete []`** (S28):

```cpp
delete [] pArr;
```

After that, `pArr` points to "not-your-memory". It is best to then write `pArr = nullptr;` (S28).

If you forget to deallocate, nobody else can use that block. This bug is called a **memory leak** (S28).

> [!example] Supplementary — A complete program
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     int size;
>     cout << "Please input the number of elements: ";
>     cin >> size;
>
>     int* pArr = new int[size];      // size is chosen while the program runs
>
>     for (int i = 0; i < size; i++)  // use pArr exactly like an array
>         pArr[i] = (i + 1) * 10;
>
>     for (int i = 0; i < size; i++)
>         cout << pArr[i] << ' ';
>     cout << '\n';
>
>     delete[] pArr;                  // give the whole array back
>     pArr = nullptr;
>     return 0;
> }
> ```
>
> Run with input `4`:
>
> ```text
> Please input the number of elements: 10 20 30 40
> ```
>
> **Match the pairs.** `new` goes with `delete`; `new[]` goes with `delete[]`. Mixing them is an error.
>
> **How leaks happen.** The usual cause is overwriting the only pointer: `pArr = new int[10];` followed by `pArr = new int[20];` without a `delete[]` in between. The first block can never be reached or freed again.

### 5.4 Segmentation faults

A common error once you use dynamic memory is a **segmentation fault**: the program crashes because it **accessed memory that is not yours** (S29). The slide lists three causes:

1. you **dereferenced the null pointer**;
2. you **stepped outside the array bounds**;
3. you accessed **memory that has already been deallocated**.

> [!example] Supplementary — One line of each (do not run these)
> ```text
> int* p = nullptr;    *p = 1;          // 1. dereferencing nullptr
> int* a = new int[5]; a[5] = 1;        // 2. valid indices are 0..4
> delete[] a;          a[0] = 1;        // 3. using memory after delete[]
> ```
> Case 1 almost always crashes immediately. Cases 2 and 3 may crash, or may silently corrupt other data. That is why they are hard to find.

### 5.5 In review: a walkthrough

The lecture reviews everything with a board example (S30):
- allocate an array of integers dynamically;
- deallocate that array;
- write a loop to set the values;
- allocate an array of `Item`s dynamically;
- show how to access the name of the **3rd** `Item`.

> [!example]- Supplementary — The walkthrough as one program
> ```cpp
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
> int main() {
>     // 1. allocate an array of ints dynamically
>     int n = 5;
>     int* numbers = new int[n];
>
>     // 3. a loop that sets the values
>     for (int i = 0; i < n; i++)
>         numbers[i] = i * i;
>     cout << "numbers[4] = " << numbers[4] << '\n';
>
>     // 2. deallocate that array
>     delete[] numbers;
>     numbers = nullptr;
>
>     // 4. allocate an array of Items dynamically
>     int m = 3;
>     Item* items = new Item[m];
>     items[0] = {101, "Coffee", 3.5f, 20};
>     items[1] = {102, "Green Tea", 2.75f, 15};
>     items[2] = {103, "Espresso", 4.0f, 10};
>
>     // 5. the name of the 3rd Item (index 2)
>     cout << items[2].sName << '\n';
>     cout << (items + 2)->sName << '\n';
>
>     delete[] items;
>     items = nullptr;
>     return 0;
> }
> ```
>
> Output:
>
> ```text
> numbers[4] = 16
> Espresso
> Espresso
> ```
>
> The 3rd item has **index 2**, because counting starts at 0. `items[2].sName` and `(items + 2)->sName` are two ways to write the same thing; the next section explains why.

### 5.6 Pointer arithmetic

When you write `ptr1[3]`, **pointer arithmetic** is happening behind the scenes. These two expressions are equivalent (S31):

```cpp
ptr1[3]   <==>   *(ptr1 + 3)
```

The subscript operator `[]` **adds the index to the starting address, then dereferences the result** (S31).

> [!note] Supplementary — "+ 3" means 3 elements, not 3 bytes
> When you add a number to a pointer, C++ moves by whole **elements**. For an `int*`, `ptr1 + 1` is 4 bytes further on (one `int`), and `ptr1 + 3` is 12 bytes further on.
>
> ```text
> address:  1000   1004   1008   1012   1016
>         [  10  |  20  |  30  |  40  |  50  ]
>           ptr1  ptr1+1 ptr1+2 ptr1+3 ptr1+4
> ```
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     int a[5] = {10, 20, 30, 40, 50};
>     int* ptr1 = a;
>
>     cout << ptr1[3] << ' ' << *(ptr1 + 3) << '\n';   // the same element
>
>     // how many bytes apart are ptr1 and ptr1 + 1?
>     const char* start = reinterpret_cast<const char*>(ptr1);
>     const char* next  = reinterpret_cast<const char*>(ptr1 + 1);
>     cout << "bytes between ptr1 and ptr1+1: " << (next - start) << '\n';
>     cout << "sizeof(int) = " << sizeof(int) << '\n';
>     return 0;
> }
> ```
>
> Output:
>
> ```text
> 40 40
> bytes between ptr1 and ptr1+1: 4
> sizeof(int) = 4
> ```
>
> (The addresses 1000, 1004, … in the diagram are made up; real addresses change every run.)

### 5.7 Exercise: the Shop Management System with dynamic names

The lecture ends with an exercise (S32): improve the **Shop Management System** from Week 5 ([[Library/programming-and-algorithms/arrays-and-structs|Lecture 5]]) so that the **name of an item is a dynamic array of characters**, `char*` instead of `char sName[50]`.

> [!example]- Supplementary — One possible solution (try it yourself first)
> The idea: each name gets a heap buffer that is **exactly** as long as needed, `strlen(name) + 1` characters. The `+ 1` is for the `'\0'` that ends every C-string. When the program finishes, free **every name first**, then the array of items.
>
> ```cpp
> #include <iostream>
> #include <cstring>
> using namespace std;
>
> struct Item {
>     int ID;
>     char* sName;      // was: char sName[50];
>     float price;
>     int stock;
> };
>
> // Copy a name into a new heap buffer that is exactly big enough.
> void setName(Item& item, const char* name) {
>     item.sName = new char[strlen(name) + 1];   // +1 for the '\0' at the end
>     strcpy(item.sName, name);
> }
>
> void changeName(Item& item, const char* newName) {
>     delete[] item.sName;                       // free the old buffer first
>     setName(item, newName);
> }
>
> int main() {
>     int n = 2;
>     Item* shop = new Item[n];
>
>     shop[0] = {101, nullptr, 3.5f, 20};
>     setName(shop[0], "Arabica Coffee");
>     shop[1] = {102, nullptr, 4.5f, 12};
>     setName(shop[1], "Matcha Latte");
>
>     changeName(shop[1], "Iced Matcha Latte");
>
>     for (int i = 0; i < n; i++)
>         cout << shop[i].ID << " | " << shop[i].sName << " | " << shop[i].price << '\n';
>
>     for (int i = 0; i < n; i++)                // free every name first ...
>         delete[] shop[i].sName;
>     delete[] shop;                             // ... then the array of items
>     shop = nullptr;
>     return 0;
> }
> ```
>
> Output (also checked with AddressSanitizer: no leaks, no invalid access):
>
> ```text
> 101 | Arabica Coffee | 3.5
> 102 | Iced Matcha Latte | 4.5
> ```
>
> **Why free the names first?** If `delete[] shop;` ran first, the `sName` pointers stored inside the items would be gone, and the name buffers could never be freed: a leak.

## Exam focus

> [!tip] What a paper exam is likely to ask
> - **Trace pointer code** with a pointer diagram: `&x`, `*p`, assignment through `*p` (S12, S15–S16).
> - **Declaration trap**: the type of each name in `int* ptr1, obj1;` (S11).
> - **What `delete p;` does and does not do**; why set `p = nullptr;` afterwards (S17–S18, S28).
> - **Pointer by value vs by reference** (`int*` vs `int*&`): trace `doSth` / `doSthElse` (S19–S20).
> - **`(*p).member` vs `p->member`**, and why `*p.member` is wrong (S21).
> - **Dynamic arrays**: `new int[n]` … `delete[]`; memory leak; the three causes of a segmentation fault (S26–S29).
> - **`a[i]` equals `*(a + i)`**; `+ i` moves i elements (S31).

## Common misconceptions and important distinctions

- **`int* a, b;` makes one pointer and one `int`.** The `*` applies to `a` only. Write one declaration per line (S11).
- **"`delete p;` deletes `p`."** No: it frees the block `p` points to. `p` still exists and still holds the old address. Follow it with `p = nullptr;` (S17–S18, S28).
- **"C++ frees memory for me."** Not for `new`: every `new` needs a `delete`, and every `new[]` needs a `delete[]` (S17, S28).
- **`p = q` inside a function.** With `int* p` it changes only the function's copy; with `int*& p` it changes the caller's pointer. Both versions can change `*p` (S19–S20).
- **`*pStruct.price` is wrong.** Write `(*pStruct).price` or, better, `pStruct->price` (S21).
- **A dynamic array does not grow by itself.** `new int[size]` fixes the size at the moment of allocation; the only difference from `int a[N]` is that `size` may be a variable (S23).
- **`ptr + 3` moves 3 elements, not 3 bytes** (S31).

## Summary

| Idea | Code | Slides |
| --- | --- | --- |
| Memory is numbered 1-byte cells; a variable's address is the address of its first cell | `&x` | S3–S4 |
| A pointer stores an address | `int* p = &x;` | S5–S8, S12 |
| Start pointers at `nullptr`, never at garbage | `int* p = nullptr;` | S11 |
| Allocate one value while running | `p = new int;` | S13–S14 |
| Read or write through a pointer (dereference) | `*p = 10;` | S15–S16 |
| Give memory back, then forget the address | `delete p; p = nullptr;` | S17–S18 |
| Change the caller's pointer from a function | `void f(int*& p)` | S19–S20 |
| Member through a pointer | `pStruct->price` | S21 |
| Array with run-time size | `int* a = new int[n];` … `delete[] a;` | S22–S28 |
| Crashes: null, out of bounds, already freed | — | S29 |
| Indexing is pointer arithmetic | `a[i]` ≡ `*(a + i)` | S31 |

## Key terms

| Term | Meaning in plain words |
| --- | --- |
| **address** | the number of a memory cell; a variable's address is that of its first cell |
| **pointer** | a variable whose value is an address |
| **`nullptr`** | the value meaning "points to nothing" |
| **address-of `&`** | `&x` gives the address of `x` |
| **dereference `*`** | `*p` is the value stored at the address in `p` |
| **dynamic allocation** | asking for memory while the program runs (`new`, `new[]`) |
| **deallocation** | giving that memory back (`delete`, `delete[]`) |
| **pointer diagram** | a drawing of pointers as boxes with arrows to the memory they point to |
| **dangling pointer** | a pointer that still holds the address of memory already given back |
| **memory leak** | memory that was allocated and never released |
| **segmentation fault** | a crash caused by accessing memory that is not yours |
| **pointer arithmetic** | adding an integer to a pointer to move by whole elements |

## Review questions

1. In the 4 GB RAM of slide 3, how big is one cell, and what is the range of addresses?
2. After `int x;`, what decides how many cells `x` uses, and which cell's address is "the address of `x`"?
3. Give the type of each variable: `int* ptr1, obj1; float obj2, *ptr4;`. What value does a local pointer have if you do not initialize it?
4. What is the difference between `int* p = &variable;` and `int* p = new int;`?
5. Name the four facts about `delete ptr1;` from slides 17–18. Why write `ptr1 = nullptr;` right after it?
6. After `doSth(p, q)` and `doSthElse(p, q)` from slide 20, which one can make the caller's `p` point somewhere else?
7. Why does `*pStruct.price = 7.5;` not compile, and what is the shorter correct form?
8. How do you allocate and release an array of `size` integers whose size is typed by the user? What bug do you get if you skip the release?
9. List the three causes of a segmentation fault given on slide 29.
10. Write `items[2].sName` without `[]`, using pointer arithmetic and `->`.

> [!question]- Short answers
> 1. One cell is 1 byte; addresses go from $0$ to $2^{32} - 1$ (S3).
> 2. The type decides the number of cells; the address of `x` is the address of its **first** cell (S4).
> 3. `ptr1`: `int*`; `obj1`: `int`; `obj2`: `float`; `ptr4`: `float*`. An uninitialized local pointer holds **garbage**; start it at `nullptr` (S11).
> 4. `&variable` points to a variable that already exists and has a name. `new int` creates a new, nameless `int` while the program runs; it stays until you `delete` it (S12–S14, S17).
> 5. It frees the block `ptr1` points to; it does nothing if `ptr1` is `nullptr`; it does not reset `ptr1`; it does not change the memory's contents (S17–S18). Setting `ptr1 = nullptr;` prevents using or deleting the freed block again by mistake (S28).
> 6. Only `doSthElse`, because its parameter is `int*&`, a reference to the caller's pointer (S19–S20).
> 7. The `.` is applied before `*`, so the compiler tries to take `.price` of a pointer. Write `pStruct->price = 7.5;` (S21).
> 8. `cin >> size; int* pArr = new int[size];` … `delete [] pArr; pArr = nullptr;`. Skipping `delete []` causes a **memory leak** (S26, S28).
> 9. Dereferencing a null pointer, going outside the array bounds, using memory that was already deallocated (S29).
> 10. `(items + 2)->sName`, because `items[2]` is `*(items + 2)` (S21, S31).

## References

- Lecture slides: `Programming: weekly slides 7a (local source)` (*Week 7a: Pointers and Dynamic Memory*, slides 1–32), Programming & Algorithmic Thinking Introduction to Computer Science (course material, not published).
- Programming & Algorithmic Thinking syllabus: `Programming & Algorithmic Thinking syllabus (local source)`, §5 teaching plan and §7 textbooks.
- Stephen Prata, *C++ Primer Plus*, SAMS: chapters on pointers, the free store and pointer arithmetic.
- Walter Savitch, *Absolute C++*, 6th ed., Addison-Wesley: chapters on pointers and dynamic arrays.

Previous: [[Library/programming-and-algorithms/arrays-and-structs|Lecture 5]] · Next: [[Library/programming-and-algorithms/dynamic-arrays-and-singly-linked-lists|Lecture 7.2]] · Course: [[Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
