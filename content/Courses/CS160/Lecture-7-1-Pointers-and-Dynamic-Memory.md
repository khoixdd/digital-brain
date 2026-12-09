---
title: "Lecture 7.1 — Pointers and Dynamic Memory"
note_id: cs160-lecture-7-1
lang: en
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "7.1"
order: 71
sources:
  - "CS160_Week7a.pdf (slides 1–32)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Stephen Prata, C++ Primer Plus (chapters on pointers, memory models, and dynamic allocation); Walter Savitch, Absolute C++ (chapters on pointers and dynamic arrays)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs160, pointers, dynamic-memory, memory-management, lecture]
publish: true
---

> [!info] How to read this note
> **Source.** Lecture slides `CS160_Week7a.pdf` (slides 1–32). A reference such as **(S12)** points to slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture content with slide references. Blocks titled **Supplementary** add explanations, memory diagrams, worked solutions, and runnable code that are not on the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Prerequisite.** [[Courses/CS160/Lecture-5-Arrays-and-Structs|Lecture 5]]: fixed-size arrays, row-major memory layout, and `struct` definitions.

## Overview

In the CS160 syllabus (§5), Topic 7 introduces **Pointers & Dynamic memory allocation** (the mapping to `CS160_Week7a.pdf` is inferred from its title, *Week 7a: Pointers and Dynamic Memory*). In [[Courses/CS160/Lecture-5-Arrays-and-Structs|Lecture 5]], array capacities such as `int a[5];` or `Item shop[100];` had to be fixed at compile time. This lecture explains how variables occupy byte-addressed RAM, how **pointer variables** store and manipulate memory addresses, and how `new` / `delete` (and `new[]` / `delete[]`) allocate and release **dynamic memory** at run time (S1–S2).

**Learning objectives.** After this lecture you should be able to:

- explain how RAM is organized into 1-byte addressed cells and how multi-byte variables (such as `int`) are stored starting at their base address;
- declare and initialize pointers safely (avoiding multi-declarator traps and uninitialized garbage by using `nullptr` or `&variable`);
- allocate and deallocate single dynamic variables with `new` and `delete`, read/write targets via dereferencing (`*`), and explain why `delete` can leave a dangling pointer;
- pass pointers to functions by value (`int*`) vs. by reference (`int*&`), and access `struct` members through a pointer using `(*p).member` and `p->member`;
- allocate and free dynamic arrays with `new[]` and `delete[]`, avoid memory leaks and segmentation faults, and relate array indexing `ptr[i]` to pointer arithmetic `*(ptr + i)`.

## 1. Computer memory and memory addresses

### 1.1 RAM organization and 1-byte cells

Computer programs execute inside **RAM (Random Access Memory)**, which is **primary memory** as opposed to secondary storage (S3). RAM is managed jointly by the **operating system** and **applications** (which store variables and functions in memory) (S3). Physically and logically, RAM is modeled as a linear sequence of **1-byte cells** (S3):

- A **4 GB** RAM contains roughly **4 billion** 1-byte cells ($4 \times 2^{30} = 2^{32}$ bytes) (S3).
- Every 1-byte cell has a unique **address number**; in a 4 GB address space, byte addresses run from $0$ to $2^{32} - 1$ (S3):

```text
Address:
  0     -->  [ ][ ][ ][ ][ ][ ][ ][ ]
             [ ][ ][ ][ ][ ][ ][ ][ ]
             ...
             [ ][ ][ ][ ][ ][ ][ ][ ]
2^32-1  -->  [ ][ ][ ][ ][ ][ ][ ][ ]   (4 GB RAM = 2^32 1-byte cells)
```

> [!note] Supplementary — 32-bit vs. 64-bit address spaces and Stack vs. Heap
> Slide 3 illustrates a 4 GB ($2^{32}$-byte) RAM model, where each address fits in 32 bits (4 bytes). On modern 64-bit systems, pointers themselves typically occupy **8 bytes** (`sizeof(int*) == 8`) so they can address virtual memory far beyond 4 GB.
>
> Within an application's virtual memory, variables live in distinct regions:
>
> | Region | Lifetime & allocation | Managed by | Typical contents |
> | :--- | :--- | :--- | :--- |
> | **Stack** | Automatic; created on block/function entry, destroyed on return | Compiler / call stack | Local variables (`int x;`), parameters, pointer variables (`int* ptr1;`) |
> | **Heap (Free Store)** | Dynamic; persists until explicitly freed | Programmer (`new` / `delete`) | Dynamic variables (`new int`) and runtime-sized arrays (`new int[size]`) |
>
> Notice the crucial separation: a local pointer variable `ptr1` usually lives on the **stack**, while the address stored inside `ptr1` after `new int` points to an unnamed memory block on the **heap**.

### 1.2 Variable addresses and multi-byte storage

When a variable is declared, three steps occur (S4):

1. A contiguous series of 1-byte memory cells is allocated.
2. The variable name is associated with the **first cell**.
3. The **number of cells** allocated is determined by the **variable type** (S4).

Therefore, a **variable's address** is defined as the **address of its first cell** (S4). For example, declaring `int x;` reserves 4 consecutive 1-byte cells (say, addresses `65, 66, 67, 68`), initially holding indeterminate `?` values (S4):

```text
int x;
      65   66   67   68
  x [ ? ][ ? ][ ? ][ ? ]    <-- variable address of x is 65
```

When a value is assigned, such as `x = 1057;`, the value is split into bytes and each byte is stored in a cell starting from the first cell (S4):

```text
x = 1057;
      65   66   67   68
  x [ 21 ][ 4 ][ 0 ][ 0 ]   <-- byte values shown on Slide 4 (little-endian hex)
```

> [!note] Supplementary — Why `1057` appears as `21 4 0 0` on Slide 4
> On x86/x86-64 machines, integers are stored in **little-endian** byte order (least-significant byte at the lowest address). Converting $1057$ to hexadecimal:
>
> $$
> 1057_{10} = 4 \times 256 + 33 = 4 \times 16^2 + 2 \times 16^1 + 1 \times 16^0 = \texttt{0x00000421}
> $$
>
> Splitting `0x00000421` into 1-byte chunks from least-significant to most-significant byte gives `0x21` ($33_{10}$), `0x04` ($4_{10}$), `0x00`, `0x00` — which is why Slide 4 writes `21 4 0 0` in cells `65, 66, 67, 68`.
>
> Verified with `g++ -std=c++17` on x86-64 Linux:
>
> ```cpp
> int x = 1057;
> const unsigned char* bytes = reinterpret_cast<const unsigned char*>(&x);
> // sizeof(x) == 4
> // Decimal bytes: 33 4 0 0
> // Hex bytes:     21 04 00 00
> ```

## 2. Introduction to pointers

### 2.1 What a pointer is

In C++, a **pointer** is simply a different kind of variable whose stored value is the **memory address of another memory block** (that is, it "points to" another variable or object) (S5–S6):

- Just like any variable, a pointer variable is assigned its own memory in RAM, except the contents of that memory location represent an address rather than an `int`, `float`, `char`, or object payload (S6).
- Pointers must first be **defined** and **initialized** before they can be safely **manipulated** (S5).
- Because the compiler needs to know how many bytes sit at the target address and how to interpret them, pointers to different target types (`int*`, `float*`, `char*`, `struct` pointers, or class-object pointers) are **distinct pointer types** (S7).

### 2.2 Pointer declaration syntax

Slide 8 gives two ways to declare a variable of pointer (address) type (S8):

1. **Method 1 — Direct pointer syntax** (`<type>* <pointer name>;`):

```cpp
int* p1;    // Pointer storing the address of an int
float* p2;  // Pointer storing the address of a float
```

2. **Method 2 — Type alias with `typedef`** (`typedef <type>* <alias>;`):

```cpp
typedef int* int_pointer;
int_pointer p1;
```

### 2.3 Why pointers are necessary

Pointers are essential because they allow programs to build **data structures that grow and shrink as the program is running** (S9). As a first application, pointers let us **determine the size of an array at run time** rather than fixing its size at compile time — for instance, storing a list of names whose length is only known while the program executes, which simple fixed-size arrays cannot do (S10).

### 2.4 Declaration pitfalls, `nullptr`, and the address-of operator

In C++, the `*` binds to the **individual declarator**, not to the base type across a comma-separated list. Slide 11 highlights this classic trap (S11):

```cpp
int* ptr1, obj1;      // watch out! ptr1 is int*, but obj1 is a plain int
char* ptr2, *ptr3;    // both ptr2 and ptr3 are char*
float obj2, *ptr4;    // obj2 is float, ptr4 is float*
```

Two critical initialization rules follow (S11–S12):

- **Uninitialized local pointers contain garbage.** Just like uninitialized local `int`s, a local pointer declared without an initializer holds a random leftover address; dereferencing it is undefined behavior (S11).
- **Initialize unused pointers to `nullptr`.** Slide 11 states that **`nullptr`** is the best initial value for a pointer that does not yet point to a valid object (S11).
- **Initialize with the address-of operator `&`.** To store the address of an existing variable in a pointer, use `&` (S12):

```cpp
int variable;
int* ptr1 = &variable;
```

> [!note] Supplementary — Clarifying the two meanings of `*` and `&` in C++
> Beginners often confuse `&` and `*` because each symbol serves **two different roles** depending on whether it appears in a **type declaration** or an **expression**:
>
> | Symbol | In a declaration (`T* p`, `T& r`) | In an expression (`*p`, `&x`) |
> | :--- | :--- | :--- |
> | **`*`** | Declares a **pointer type** (`int* ptr1;` = pointer to `int`) | **Dereference operator**: accesses the value at the stored address (`*ptr1 = 10;`) |
> | **`&`** | Declares a **reference type** (`int*& p` = reference to pointer, S19–S20) | **Address-of operator**: yields the memory address of a variable (`&variable`) |
>
> A clean mental model is **stack aliasing**: after `int variable = 42; int* ptr1 = &variable;`, `ptr1` holds the address of `variable`, so reading or writing `*ptr1` reads or modifies `variable` itself.

## 3. Dynamic memory allocation and deallocation

### 3.1 Allocating memory with `new` and pointer diagrams

Instead of pointing to an existing named variable, a program can **allocate memory dynamically at run time** using the `new` operator and assign the returned address to a pointer variable (S13–S14):

```cpp
int* ptr1 = new int;
```

Slide 13 introduces a **pointer diagram** to visualize allocated blocks and what each pointer references (S13–S14):

```text
  +------+         +------------------+
  |      | ------> |        ?         |
  +------+         +------------------+
    ptr1             dynamic variable
```

Key properties of `int* ptr1 = new int;` noted on Slide 14 (S14):

- The allocated block has size `sizeof(int)`.
- Its contents are **uninitialized** (`?`), not zeroed.
- `new` is an operator that supplies back the **starting address** of the allocated memory block.

> [!note] Supplementary — Visualizing stack vs. heap for `int* ptr1 = new int;`
> ```mermaid
> flowchart LR
>   subgraph Stack["Stack Frame (main)"]
>     ptr1["ptr1 (int*)\nvalue: 0x55a0"]
>   end
>   subgraph Heap["Heap (Free Store)"]
>     dyn["unnamed int (4 bytes)\naddr: 0x55a0\nvalue: ? (garbage)"]
>   end
>   ptr1 --> dyn
> ```
>
> Notice that the dynamic `int` on the heap has **no variable name** of its own; the only handle your program has to reach it is the address stored inside `ptr1`.

### 3.2 Dereferencing pointers

Once a pointer holds the address of another variable or dynamically allocated memory, we read or write the target value by **dereferencing** the pointer with `*` (S15):

```cpp
*ptr1 = 10;
```

Slide 16 presents the complete lifecycle for a single dynamic integer together with its updated pointer diagram (S16):

```cpp
int* ptr1;
ptr1 = new int;
*ptr1 = 10;
// ...
cout << *ptr1; // displays 10
delete ptr1;
```

```text
  +------+         +------------------+
  |      | ------> |        10        |
  +------+         +------------------+
    ptr1             dynamic variable
```

### 3.3 Deallocating memory with `delete` and dangling pointers

When dynamic memory is no longer needed, the programmer **must explicitly deallocate it** (release it back to the system) because **C++ does not require automatic garbage collection** (S17). Deallocation uses the `delete` operator (S17):

```cpp
delete ptr1;
```

Slides 17 and 18 emphasize four critical facts about `delete ptr1;` (S17–S18):

1. **`delete ptr1;` does NOT delete the pointer variable `ptr1` itself** — `ptr1` still exists on the stack and can be reassigned later (S17–S18).
2. Instead, it releases the **memory block referenced by `ptr1`** back to the allocator (S18).
3. Calling `delete ptr1;` when `ptr1` is **`nullptr`** is a safe **no-op** (S18).
4. `delete ptr1;` **does not reset `ptr1`** (its stored address remains unchanged) and **does not erase the contents** of the freed memory block (S18).

> [!warning] Supplementary — Ramifications of `delete` not resetting the pointer (S18)
> Slide 18 closes with *"Let's talk about the ramifications of this..."*. Because `ptr1` still holds the old heap address after `delete ptr1;`:
>
> - **Dangling pointer:** `ptr1` points to memory the program no longer owns.
> - **Use-after-free (UAF):** Reading or writing `*ptr1` after `delete ptr1;` accesses freed memory; because `delete` did not wipe the bytes, `*ptr1` may *seem* to still print `10` in a tiny test before silently corrupting another object or crashing with a segmentation fault!
> - **Double `delete`:** Calling `delete ptr1;` a second time on the same non-null address corrupts the heap allocator and causes undefined behavior (often an immediate abort).
> - **Best practice:** Immediately set `ptr1 = nullptr;` after `delete ptr1;` (as shown for arrays on Slide 28). Then an accidental second `delete ptr1;` is a guaranteed no-op, and a null check `if (ptr1 != nullptr)` catches invalid use reliably.

## 4. Pointers with functions and structs

### 4.1 Passing pointers to functions

Just like any other parameter type, a pointer can be passed to a function either **by value** or **by reference** (S19):

| Mode | Parameter syntax | What is passed | Target value (`*p`) | Caller's pointer address (`p`) |
| :--- | :--- | :--- | :--- | :--- |
| **Pass by value** | `int* p` | A **copy** of the pointer address | **Can be changed** | **Cannot be changed** in caller |
| **Pass by reference (C++)** | `int*& p` | The **actual pointer variable** | **Can be changed** | **Can be changed** in caller |

Slide 20 illustrates this contrast directly with `doSth` vs. `doSthElse` (S20):

```cpp
void doSth(int* p, int* q) {
    *p = 10; // the mem block p points to WILL be changed
    //...
    p = q;   // p is changed LOCALLY, ACTUAL arg has NOT changed
}

void doSthElse(int*& p, int* q) {
    *p = 5;  // the mem block p points to WILL be changed
    //...
    p = q;   // the ACTUAL p will be changed outside also
}
```

> [!example] Supplementary — Step-by-step trace of `doSth` and `doSthElse` (S20)
> Suppose in `main`:
> ```cpp
> int a = 1, b = 20;
> int* p = &a;
> int* q = &b;
> doSth(p, q);
> doSthElse(p, q);
> ```
>
> 1. **Call `doSth(p, q)`** (`p` passed by value):
>    - Parameter `p` is a local copy holding `&a`.
>    - `*p = 10;` writes `10` into `a`, so `a` becomes `10`.
>    - `p = q;` redirects only the **local parameter `p`** to `&b`; `main`'s `p` still holds `&a`.
>    - Verified output: `a=10, b=20, *p=10, p==&a? 1`.
> 2. **Call `doSthElse(p, q)`** (`p` passed by reference `int*&`):
>    - Parameter `p` aliases `main`'s `p` (which still points to `a`).
>    - `*p = 5;` overwrites `a` with `5`.
>    - `p = q;` overwrites `main`'s `p` with `&b`!
>    - Verified output: `a=5, b=20, *p=20, p==&b? 1`.
>
> Passing a pointer by reference (`T*&`) is especially common when a helper function allocates memory (`p = new T;`), frees and nulls a pointer (`delete p; p = nullptr;`), or updates a linked-list `head` pointer.

### 4.2 Pointer to a `struct`

A pointer to a `struct` stores the starting address of a `struct` variable (S21). Slide 21 uses the `Item` structure and shows two equivalent ways to access its members through `Item* pStruct` (S21):

```cpp
struct Item {
    int ID;
    char sName[50];
    float price;
    int stock;
};

Item* pStruct;

// 1. Dereference and direct member access:
(*pStruct).price = 7.5;

// 2. Indirect member access (arrow operator):
pStruct->price = 7.5;
```

> [!note] Supplementary — Why parentheses are required in `(*pStruct).price`
> In C++, the member-access dot operator `.` has **higher precedence** than the unary dereference operator `*`. Writing `*pStruct.price` without parentheses parses as `*(pStruct.price)`, which fails to compile because `pStruct` is a pointer, not a `struct`. Wrapping `(*pStruct)` forces dereferencing first, and `pStruct->price` is syntactic sugar for `(*pStruct).price`.

## 5. Dynamic arrays and pointer arithmetic

### 5.1 From single dynamic variables to dynamic arrays

Allocating a single `int` dynamically is mainly useful for learning the mechanics of `new` and `delete`; the real payoff comes when applying those mechanics to **arrays** (S22). With dynamic allocation, we can wait until **run time** to decide the array's size — the array still has a fixed size once created, but that size can now be stored in a **variable** (S23).

Recall from [[Courses/CS160/Lecture-5-Arrays-and-Structs|Lecture 5]] that the name of a statically declared array (such as `char name[21];`) acts as a **constant pointer** whose value is the address of the first element in a sequence of 21 characters (S24). To allocate an array dynamically, we first declare a pointer to the **element type** (S25):

```cpp
char* char_ptr; // for an array of characters
int* int_ptr;   // for an array of integers
```

Then we read the desired size at run time and allocate with `new <type>[<size>]` (S26):

```cpp
int size;
int* pArr;
cout << "Please input the number of elements: ";
cin >> size;
pArr = new int[size];
```

If the user enters `21`, the resulting pointer diagram looks like this (S26):

```text
  +------+         +-----------------------------------------------+
  |      | ------> |           21 integers (elements 0-20)         |
  +------+         +-----------------------------------------------+
    pArr
```

Because this pointer diagram is structurally identical to a statically allocated array, elements are accessed using the **exact same subscript syntax** (S27):

```cpp
pArr[index] = 37;
```

### 5.2 Deallocating arrays, memory leaks, and segmentation faults

The crucial difference when finished with a dynamic array is that we must release the whole array block back to the system using **`delete []`** (array delete) (S28):

```cpp
delete [] pArr;
```

After `delete [] pArr;`, `pArr` points to memory that is no longer yours (S28):

```text
  +------+
  |      | ------>  not-your-memory
  +------+
    pArr
```

Slide 28 stresses two rules (S28):

- **Reset the pointer:** Immediately write `pArr = nullptr;` after `delete [] pArr;` (S28).
- **Memory leaking:** If we forget to deallocate dynamic memory when we are done with it, no other part of the program or system can reclaim that memory block while the program runs; this bug is called **Memory Leaking** (S28).

Slide 29 identifies one of the most frequent runtime errors with dynamic memory — a **segmentation fault**, which means your program accessed memory that does not belong to it for one of three reasons (S29):

1. Dereferencing a **null pointer** (`nullptr`).
2. Stepping **outside the array bounds** (e.g., `pArr[-1]` or `pArr[size]`).
3. Accessing **memory that has already been deallocated** (use-after-free).

> [!warning] Supplementary — Always pair `new` with `delete` and `new[]` with `delete[]`
> - Single object: `int* p = new int;` $\leftrightarrow$ `delete p;`
> - Dynamic array: `int* a = new int[n];` $\leftrightarrow$ `delete[] a;`
>
> Mixing them (`delete a;` on `new int[n]`, or `delete[] p;` on `new int`) is **undefined behavior** in C++. Also remember that if you overwrite `pArr` with another `new int[m]` without calling `delete[] pArr;` first, the old array becomes unreachable and **leaks** permanently until the process exits.

### 5.3 In-class review walkthrough

Slide 30 proposes a five-part board walkthrough tying together dynamic arrays of primitives and dynamic arrays of `Item` structs (S30):

1. Dynamically allocate an array of `int`s.
2. Deallocate that array.
3. Write a loop to set the element values.
4. Dynamically allocate an array of `Item`s.
5. Show how to access the name (`sName`) of the **3rd `Item`** (at index `2`).

> [!example]- Supplementary — Worked C++17 walkthrough for Slide 30
> ```cpp
> #include <iostream>
> #include <cstring>
>
> struct Item {
>     int ID;
>     char sName[50];
>     float price;
>     int stock;
> };
>
> int main() {
>     // 1 & 3. Allocate an array of ints dynamically and populate with a loop
>     int size = 5;
>     int* pArr = new int[size];
>     for (int i = 0; i < size; ++i) {
>         pArr[i] = (i + 1) * 10;
>     }
>
>     // 2. Deallocate the int array and null the pointer
>     delete[] pArr;
>     pArr = nullptr;
>
>     // 4. Allocate an array of Items dynamically
>     int n = 3;
>     Item* items = new Item[n];
>     items[0] = {101, "Coffee", 3.5f, 20};
>     items[1] = {102, "Green Tea", 2.75f, 15};
>     items[2] = {103, "Espresso", 4.0f, 10};
>
>     // 5. Access the name of the 3rd Item (0-based index 2):
>     std::cout << items[2].sName << '\n';       // Espresso (subscript + dot)
>     std::cout << (items + 2)->sName << '\n';   // Espresso (pointer arithmetic + arrow)
>
>     delete[] items;
>     items = nullptr;
>     return 0;
> }
> ```
>
> Verified output with `g++ -std=c++17`:
> ```text
> Espresso
> Espresso
> ```

### 5.4 Pointer arithmetic

When we use the subscript operator `[]`, **pointer arithmetic** is happening underneath (S31). Slide 31 states the fundamental equivalence:

```cpp
ptr1[3]   <==>   *(ptr1 + 3)
```

In words, `ptr1[index]` adds `index` to the starting address `ptr1` (automatically scaled by the size of the pointed-to element type) and then dereferences the resulting address (S31).

> [!note] Supplementary — Scaled byte offsets in pointer arithmetic
> In C++, adding an integer $i$ to a pointer `T* ptr` does **not** add $i$ bytes — it advances by $i \cdot \text{sizeof}(T)$ bytes:
>
> $$
> \text{addr}(\texttt{ptr + i}) = \text{addr}(\texttt{ptr}) + i \cdot \text{sizeof}(T)
> $$
>
> For example, if `pArr` (`int*`, 4-byte `int`) starts at `0x1000`, then `pArr + 1` is `0x1004` and `pArr + 3` is `0x100c`. If `cPtr` (`char*`, 1-byte `char`) starts at `0x2000`, then `cPtr + 3` is `0x2003`. Verified with `g++ -std=c++17`:
> `reinterpret_cast<const char*>(pArr + 1) - reinterpret_cast<const char*>(pArr)` equals `4` bytes.

### 5.5 Exercise: Shop Management System with dynamic item names

Slide 32 assigns an improvement to the **Shop Management System** from [[Courses/CS160/Lecture-5-Arrays-and-Structs|Lecture 5]]: redefine the `Name` (`sName`) of `Item` as a **dynamic array of characters** (`char*`) instead of a fixed `char sName[50]` buffer (S32).

> [!example]- Supplementary — Worked C++17 core module for the dynamic Shop Management System (S32)
> When `sName` becomes `char* sName`, each item's string buffer lives on the heap and must be allocated with `strlen(name) + 1` bytes (the `+ 1` reserves space for the `'\0'` null terminator) and freed **before** freeing the `shop` array itself:
>
> ```cpp
> #include <iostream>
> #include <cstring>
>
> struct DynItem {
>     int ID;
>     char* sName;
>     float price;
>     int stock;
> };
>
> void setItem(DynItem& item, int id, const char* name, float price, int stock) {
>     item.ID = id;
>     item.sName = new char[std::strlen(name) + 1]; // +1 for '\0'
>     std::strcpy(item.sName, name);
>     item.price = price;
>     item.stock = stock;
> }
>
> void updateItemName(DynItem& item, const char* newName) {
>     delete[] item.sName; // release old buffer before reallocating
>     item.sName = new char[std::strlen(newName) + 1];
>     std::strcpy(item.sName, newName);
> }
>
> void freeShop(DynItem* shop, int n) {
>     for (int i = 0; i < n; ++i) {
>         delete[] shop[i].sName;
>         shop[i].sName = nullptr;
>     }
>     delete[] shop;
> }
>
> int main() {
>     int n = 2;
>     DynItem* shop = new DynItem[n];
>     setItem(shop[0], 101, "Arabica Coffee", 3.5f, 20);
>     setItem(shop[1], 102, "Matcha Latte", 4.5f, 12);
>
>     updateItemName(shop[1], "Iced Matcha Latte");
>     for (int i = 0; i < n; ++i) {
>         std::cout << shop[i].ID << " | " << shop[i].sName
>                   << " | $" << shop[i].price << " | stock=" << shop[i].stock << '\n';
>     }
>
>     freeShop(shop, n);
>     shop = nullptr;
>     return 0;
> }
> ```
>
> Verified with `g++ -std=c++17 -Wall -Wextra -fsanitize=address,undefined` (zero leaks, zero UB):
> ```text
> 101 | Arabica Coffee | $3.5 | stock=20
> 102 | Iced Matcha Latte | $4.5 | stock=12
> ```

## 6. Supplementary — Python memory, aliasing, and heap simulator

The runnable standard-library Python script below simulates four core mechanisms from this lecture: (1) byte-addressed memory cells and little-endian storage of `int x = 1057` at cells `65..68` (S3–S4), (2) pointer aliasing and pass-by-value (`doSth`) vs. pass-by-reference (`doSthElse`) (S20), (3) scaled pointer arithmetic `*(pArr + idx)` (S26, S31), and (4) `new`/`delete` vs. `new[]`/`delete[]` diagnostics detecting out-of-bounds access, dangling use-after-free, `delete nullptr` no-ops, and memory leaks (S17–S18, S28–S29).

```python
class MemoryErrorSim(Exception):
    pass


class MemorySimulator:
    def __init__(self, stack_base=65, heap_base=1000, size=2048):
        self.cells = [0] * size
        self.stack_ptr = stack_base
        self.heap_ptr = heap_base
        self.heap_blocks = {}

    def alloc_stack_int(self, value=0):
        addr = self.stack_ptr
        self.stack_ptr += 4
        self.write_int(addr, value, check_heap=False)
        return addr

    def write_int(self, addr, value, check_heap=True):
        if check_heap:
            self._check_access(addr, 4)
        for i in range(4):
            self.cells[addr + i] = (value >> (8 * i)) & 0xFF

    def read_int(self, addr, check_heap=True):
        if check_heap:
            self._check_access(addr, 4)
        val = 0
        for i in range(4):
            val |= self.cells[addr + i] << (8 * i)
        return val

    def read_bytes_hex(self, addr, count=4):
        return [f"{self.cells[addr + i]:02x}" for i in range(count)]

    def new_int(self, count=1, is_array=False):
        addr = self.heap_ptr
        total = 4 * count
        self.heap_ptr += total + 16
        self.heap_blocks[addr] = {
            "size": total,
            "is_array": is_array,
            "freed": False,
        }
        return addr

    def delete(self, addr, is_array=False):
        if addr is None:
            return "no-op (nullptr)"
        if addr not in self.heap_blocks:
            raise MemoryErrorSim(f"Segmentation fault: invalid pointer {addr}")
        blk = self.heap_blocks[addr]
        if blk["freed"]:
            raise MemoryErrorSim(f"Double delete at address {addr}")
        if blk["is_array"] != is_array:
            raise MemoryErrorSim(f"Mismatched delete/delete[] at address {addr}")
        # Mark freed without clearing cell contents (Slide 18)
        blk["freed"] = True
        return f"freed {blk['size']} bytes at {addr} (pointer still holds {addr})"

    def _check_access(self, addr, width):
        if addr is None:
            raise MemoryErrorSim("Segmentation fault: dereferenced nullptr")
        for base, blk in self.heap_blocks.items():
            if base <= addr < base + blk["size"]:
                if blk["freed"]:
                    raise MemoryErrorSim(f"Segmentation fault / UAF: address {addr} already freed")
                if addr + width > base + blk["size"]:
                    raise MemoryErrorSim(f"Segmentation fault: partial out-of-bounds at {addr}")
                return
        raise MemoryErrorSim(f"Segmentation fault: address {addr} is out of bounds")

    def leaks(self):
        return {a: b["size"] for a, b in self.heap_blocks.items() if not b["freed"]}


sim = MemorySimulator(stack_base=65, heap_base=1000)

# 1. Slide 4: int x = 1057 stored across cells 65..68
addr_x = sim.alloc_stack_int(1057)
print(f"x addr={addr_x}, bytes(hex)={sim.read_bytes_hex(addr_x)}, value={sim.read_int(addr_x, False)}")

# 2. Slide 20: pass pointer by value vs. by reference
a_addr = sim.alloc_stack_int(1)
b_addr = sim.alloc_stack_int(20)
p_box = [a_addr]

def do_sth(p_val, q_val):
    sim.write_int(p_val, 10, check_heap=False)
    p_val = q_val  # local copy only

def do_sth_else(p_ref, q_val):
    sim.write_int(p_ref[0], 5, check_heap=False)
    p_ref[0] = q_val  # updates caller's pointer

do_sth(p_box[0], b_addr)
print(f"After doSth: a={sim.read_int(a_addr, False)}, p==&a? {p_box[0] == a_addr}")
do_sth_else(p_box, b_addr)
print(f"After doSthElse: a={sim.read_int(a_addr, False)}, p==&b? {p_box[0] == b_addr}")

# 3. Dynamic array, pointer arithmetic, OOB, UAF, nullptr, and leak checks
p_arr = sim.new_int(count=4, is_array=True)
for idx in range(4):
    sim.write_int(p_arr + idx * 4, (idx + 1) * 10)
print(f"p_arr[3] via *(p_arr + 3*4) = {sim.read_int(p_arr + 3 * 4)}")

try:
    sim.read_int(p_arr + 4 * 4)
except MemoryErrorSim as err:
    print("OOB check:", err)

print("Delete array:", sim.delete(p_arr, is_array=True))
try:
    sim.read_int(p_arr)
except MemoryErrorSim as err:
    print("Dangling check:", err)

p_arr = None
print("Delete nullptr:", sim.delete(p_arr, is_array=True))

leaked = sim.new_int(count=1, is_array=False)
print("Active leaks:", sim.leaks())
print("Cleanup leak:", sim.delete(leaked, is_array=False))
print("Remaining leaks:", sim.leaks())
# x addr=65, bytes(hex)=['21', '04', '00', '00'], value=1057
# After doSth: a=10, p==&a? True
# After doSthElse: a=5, p==&b? True
# p_arr[3] via *(p_arr + 3*4) = 40
# OOB check: Segmentation fault: address 1016 is out of bounds
# Delete array: freed 16 bytes at 1000 (pointer still holds 1000)
# Dangling check: Segmentation fault / UAF: address 1000 already freed
# Delete nullptr: no-op (nullptr)
# Active leaks: {1032: 4}
# Cleanup leak: freed 4 bytes at 1032 (pointer still holds 1032)
# Remaining leaks: {}
```

## Common misconceptions and important distinctions

- **`int* ptr1, obj1;` declares ONE pointer and ONE integer, not two pointers.** Put `*` before every pointer variable (`int *ptr1, *ptr2;`) or declare pointers on separate lines (S11).
- **`delete ptr1;` does not delete `ptr1` or set it to `nullptr`.** It only returns the heap block to the allocator, leaving `ptr1` as a dangling pointer whose target bytes are not wiped; always write `ptr1 = nullptr;` afterward (S17–S18, S28).
- **C++ has no built-in garbage collector.** Every `new` must be paired with `delete`, and every `new[]` with `delete[]`; otherwise the program leaks memory (S17, S28).
- **Pass-by-value `int* p` vs. pass-by-reference `int*& p`.** Both allow modifying `*p`, but only `int*& p` allows reassigning the caller's pointer variable (`p = q`) permanently (S19–S20).
- **Operator precedence: `(*pStruct).price` vs. `*pStruct.price`.** Because `.` binds tighter than `*`, parentheses are mandatory when dereferencing before `.`, or use `pStruct->price` directly (S21).
- **Dynamic array size is fixed at allocation time, just determined at run time.** `new int[size]` lets `size` be a runtime variable, unlike `int a[N];`, but it does not automatically resize itself afterward (S23).
- **`ptr1 + 3` adds `3 * sizeof(*ptr1)` bytes, not `3` bytes.** Pointer arithmetic automatically scales by element size so `ptr1[3]` equals `*(ptr1 + 3)` (S31).

## Summary

- RAM consists of 1-byte addressed cells; a variable's address is the address of its first byte cell, and its size is determined by its type (S3–S4).
- A **pointer** stores the memory address of another variable or dynamic block, must be initialized (`nullptr`, `&var`, or `new`), and is dereferenced via `*ptr` (S5–S16).
- Dynamic memory allocated via `new` / `new[]` lives until explicitly released with `delete` / `delete[]`; forgetting causes **memory leaks**, while dereferencing `nullptr`, out-of-bounds indices, or freed blocks causes **segmentation faults** (S17–S18, S28–S29).
- Passing a pointer by value (`T*`) lets a function mutate `*p` only, whereas passing by reference (`T*&`) lets it mutate both `*p` and `p` itself (S19–S20).
- Struct members through a pointer are accessed via `(*pStruct).member` or `pStruct->member` (S21).
- Dynamic arrays behave like ordinary arrays under indexing because `ptr[i]` is equivalent to `*(ptr + i)` via scaled pointer arithmetic (S26–S27, S31).

## Review questions

1. In Slide 3's 4 GB RAM model, how large is each memory cell, and what is the valid range of cell addresses?
2. After `int x;`, what determines how many cells `x` occupies, and which cell's address is the address of `x`?
3. In `int* ptr1, obj1; float obj2, *ptr4;`, identify the exact data type of each of the four variables, and explain what initial value local pointer variables hold if uninitialized.
4. What is the difference between `int* ptr1 = &variable;` and `int* ptr1 = new int;` in terms of where the target memory lives and how its lifetime ends?
5. List four facts from Slides 17–18 about what `delete ptr1;` does and does **not** do. Why should you immediately follow `delete ptr1;` with `ptr1 = nullptr;`?
6. Explain the difference in caller-visible effects between `void doSth(int* p, int* q)` and `void doSthElse(int*& p, int* q)` on Slide 20.
7. Given `Item* pStruct;`, why is `(*pStruct).price = 7.5;` valid whereas `*pStruct.price = 7.5;` fails to compile, and what shorthand operator replaces `(*pStruct).price`?
8. How do you allocate and deallocate a dynamic array of `size` integers at run time, and what bug occurs if you omit deallocation?
9. List the three causes of a **segmentation fault** mentioned on Slide 29.
10. Rewrite `items[2].sName` (the name of the 3rd `Item`) using pointer arithmetic and the `->` operator instead of `[]` and `.`.

> [!question]- Short answers
> 1. Each cell is 1 byte, and addresses in 4 GB ($2^{32}$ bytes) RAM run from $0$ to $2^{32} - 1$ (S3).
> 2. The variable's type (`int`) determines the number of cells; the address of `x` is the address of its **first** cell (S4).
> 3. `ptr1` is `int*`, `obj1` is `int`, `obj2` is `float`, and `ptr4` is `float*`; uninitialized local variables hold indeterminate garbage values (S11).
> 4. `&variable` points to an existing automatic (stack) variable managed by scope, whereas `new int` allocates an unnamed dynamic (heap) block with uninitialized contents that persists until `delete ptr1;` (S12–S14, S17).
> 5. `delete ptr1;` releases the referenced memory block back to the system, is a no-op if `ptr1 == nullptr`, does **not** delete the pointer variable `ptr1`, does **not** reset `ptr1`, and does **not** clear memory contents; setting `ptr1 = nullptr;` prevents dangling-pointer use-after-free and double-delete bugs (S17–S18, S28).
> 6. Both functions modify `*p` in the caller, but in `doSth`, `p = q;` changes only the local copy of `p`, whereas in `doSthElse` (`int*&`), `p = q;` redirects the caller's actual `p` variable to `q` (S19–S20).
> 7. Because `.` has higher precedence than `*`, `*pStruct.price` tries to access `.price` on a pointer before dereferencing; the shorthand arrow operator is `pStruct->price = 7.5;` (S21).
> 8. Allocate with `int* pArr = new int[size];` and deallocate with `delete [] pArr; pArr = nullptr;`; omitting deallocation causes a **memory leak** (S26, S28).
> 9. Dereferencing `nullptr`, stepping outside array bounds, or accessing memory that has already been deallocated (S29).
> 10. `(items + 2)->sName`, because `items[2]` is equivalent to `*(items + 2)` (S21, S30–S31).

## References

- Lecture slides: `CS160_Week7a.pdf` (*Week 7a: Pointers and Dynamic Memory*, slides 1–32), CS160 Introduction to Computer Science (private course material, not published).
- CS160 syllabus: `APCS_CS160_Course syllabus_2025.pdf`, §5 Teaching plan and §7 Textbooks (private).
- Stephen Prata, *C++ Primer Plus*, SAMS — chapters on compound types (pointers, free store, and pointer arithmetic) and memory models.
- Walter Savitch, *Absolute C++*, 6th ed., Addison-Wesley — chapters on pointers and dynamic arrays.

Previous: [[Courses/CS160/Lecture-5-Arrays-and-Structs|Lecture 5]] · Course: [[Courses/CS160/index|CS160]]
