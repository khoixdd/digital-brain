---
title: "Lecture 7.2 — Dynamically Allocated Arrays and Singly Linked Lists"
note_id: cs160-lecture-7-2
lang: en
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "7.2"
order: 72
sources:
  - "CS160_Week7b.pdf (slides 1–39)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Stephen Prata, C++ Primer Plus (chapters on pointers and dynamic memory); Walter Savitch, Absolute C++ (chapters on pointers, dynamic arrays, and linked data structures)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs160, pointers, dynamic-arrays, linked-lists, lecture]
publish: true
---

> [!info] How to read this note
> **Source.** Lecture slides `CS160_Week7b.pdf` (slides 1–39). A reference such as **(S12)** points to slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture content with slide references. Blocks titled **Supplementary** add explanations, memory diagrams, worked exercise solutions, and runnable code that are not on the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Prerequisite.** [[Courses/CS160/Lecture-7-1-Pointers-and-Dynamic-Memory|Lecture 7.1]]: pointers, addresses, dereferencing, and `new` / `delete` basics.

## Overview

In the CS160 syllabus (§5), Topics 7–8 cover **Pointers & dynamic memory allocation** and **Linked lists (singly, doubly, circular)** (the mapping to `CS160_Week7b.pdf` is inferred from its title, *Week 7b: Dynamically Allocated Array & Singly Linked List*, S1). Building on [[Courses/CS160/Lecture-7-1-Pointers-and-Dynamic-Memory|Lecture 7.1]], this lecture connects pointer fundamentals to **dynamically allocated structures and arrays** — including member access with `->` vs. `.`, passing pointers by value vs. by reference, and allocating variable-length C-strings and runtime-sized item arrays — before showing why dynamic arrays still have a fixed capacity after allocation and introducing **singly linked lists** as a dynamic, node-based alternative (S2).

**Learning objectives.** After this lecture you should be able to:

- review pointer declaration, heap allocation (`new` / `new[]`), and deallocation (`delete` / `delete[]`) for scalars and arrays;
- allocate a `struct` or an array of `struct`s dynamically, and choose correctly between `(*ptr).field`, `ptr->field`, and `arr[i].field`;
- distinguish passing a pointer by value (`Item* p`) from passing a pointer by reference (`Item* &p`) using stack/heap diagrams;
- allocate dynamic C-string fields (`char*`) and runtime-sized `struct` arrays, and explain why dynamic arrays remain fixed-size once created;
- model a singly linked list with `struct Node`, `pHead` (and optional `pTail`), and `nullptr` termination, and contrast sequential list traversal against direct array indexing;
- traverse a singly linked list without losing `pHead`, insert a node at the beginning, and implement core insertion, removal, and deduplication operations.

## 1. Review of pointers and dynamic memory

The lecture opens with two sets of review questions on pointers and heap allocation (S3–S4):

1. **Pointer basics (S3):**
   - What is a pointer?
   - How do you define a pointer variable that can point to a `float`?
   - Does that declaration change if the pointer should reference an array of `float`s?
   - How do you dynamically allocate an array of 20 `float`s?
   - What are two ways of accessing element 19?
2. **Dynamic allocation concepts (S4):**
   - What operator allocates memory dynamically?
   - What does it mean to allocate memory dynamically, and does that memory have a variable name?
   - Why is it important to subsequently deallocate that memory?
   - What operator deallocates memory?

> [!example] Supplementary — answers to the pointer review questions (S3–S4)
> - **What is a pointer?** A variable whose value is the memory address of another object (or `nullptr`).
> - **Pointer to a `float`:** `float* p = nullptr;` (or `float *p;`).
> - **Pointer to an array of `float`s:** The pointer type is **still `float*`** — a pointer to the array's first element (`float[0]`). It does not change syntactically.
> - **Dynamically allocate 20 `float`s:** `float* arr = new float[20];`
> - **Two ways to access element 19 (the 20th element):**
>   1. Subscript notation: `arr[19]`
>   2. Pointer arithmetic + dereference: `*(arr + 19)`
> - **Operator that allocates memory dynamically:** `new` (for a single object) and `new[]` (for an array).
> - **Meaning & naming:** `new` requests a block of memory from the **heap** (free store) at run time and returns its starting address. That heap block **has no identifier (name) of its own** — it can only be reached through the pointer(s) storing its address.
> - **Why deallocate?** Heap memory stays reserved until explicitly returned or until the process terminates. Failing to release unused heap blocks causes a **memory leak**, which can exhaust memory in long-running programs.
> - **Operator that deallocates memory:** `delete ptr;` for a single object allocated with `new`, and `delete[] arr;` for an array allocated with `new[]`.

## 2. Dynamic structures and arrays of structures

### 2.1 Dynamic allocation of a single struct and member access

Applying dynamic allocation to a `struct` (here an `Item` structure representing a video record), the client allocates a single `Item` dynamically with (S5):

```cpp
Item* ptr = new Item;
```

Attempting to access a member with `*ptr.sName` is **wrong** (S5). The slide explains this as a precedence issue: `(*)` and `(.)` require parentheses around `*ptr` so that dereferencing happens before member selection, giving `(*ptr).title` ("Correct (but ugly)") (S6). Lucky for readability, C++ provides the **indirect member access operator (`->`)** — a dash followed by `>` — which cleans this up to `ptr->sName` (S7).

> [!note] Supplementary — C++ operator precedence on `*ptr.sName`
> Slide 6 states that `*` and `.` share precedence and associate right-to-left; in standard C++, the postfix member-access operator `.` actually has **higher** precedence than the unary prefix dereference `*`. In either mental model, `*ptr.sName` parses as `*(ptr.sName)`, which fails to compile because `ptr` is a pointer (not a `struct`) and has no `.sName` member. Parenthesizing `(*ptr).sName` — or equivalently writing `ptr->sName` — dereferences `ptr` first and then accesses `sName`.

### 2.2 Dynamic arrays of structures

To allocate an array of `Item` structures dynamically at run time (S8):

```cpp
Item* shop;
shop = new Item[some_size];
```

To access the first video's title, use `shop[0].sName` rather than `->` (S8). Why? Because `->` expects a **pointer** as its left operand, whereas `.` expects an **object** as its left operand (S9):

- `shop` is a pointer to the first element of the `Item` array (`Item*`);
- `shop[0]` is **not** a pointer variable — it is an actual `Item` instance (the first element of the array), so `.` is required (S8–S9).

### 2.3 Passing pointers by value vs. by reference

The same parameter-passing rules — pass by value and pass by reference — apply to pointer variables (S10):

- **Passing a pointer by value** makes a copy of the pointer variable (i.e., a copy of the memory address) (S10). In the slide example (S11):

```cpp
Item* pItem = new Item;
display(pItem);

void display(Item* p) {
    cout << p->sName << endl;
}
```

Here `p` is a local parameter initialized with a copy of the address stored in `pItem` (S11). Both `pItem` (in `main`'s stack frame) and `p` (in `display`'s stack frame) point to the same dynamically allocated `Item` object on the heap (S12):

```mermaid
flowchart LR
    subgraph Main["main function"]
        pItem["pItem (pointer)"]
    end
    subgraph Heap["Heap"]
        obj["dynamic video object (Item)"]
    end
    subgraph Display["display function"]
        p["p (local copy of address)"]
    end
    pItem --> obj
    p --> obj
```

- **Passing a pointer by reference** places a reference (address) to the caller's pointer variable itself on the program stack, allowing the callee to modify **which memory the caller's pointer points to**, not just the object it points to (S10, S13):

```cpp
Item* pItem;
set(pItem);
cout << pItem->sName;

void set(Item* &p) {
    p = new Item;
    cin.ignore(100, '\n');
    cin.get(p->sName, 100, '\n');
}
```

Slide 13 emphasizes that **the order of `*` and `&` (`Item* &p`) is critical**: `p` is a reference (`&`) to a pointer to `Item` (`Item*`). (At this stage in the progression, `sName` inside `Item` is assumed to be a fixed-size `char` buffer of 100 characters, which the next slide refines.)

### 2.4 Dynamic string members and runtime-sized item arrays

A fixed buffer like `char sName[100]` wastes memory whenever an item's name is much shorter than 100 characters (S14). Replacing it with a `char*` member turns `Item` into a structure that owns a dynamically allocated C-string (S14):

```cpp
struct Item {
    int ID;
    char* sName;
    float price;
    int stock;
};
```

The `set(Item* &p)` function is then rewritten to read into a temporary stack buffer `temp[100]`, allocate **exactly** `strlen(temp) + 1` characters on the heap for `p->sName` (watching where the `+1` is placed so space is reserved for the null terminator `'\0'`), and copy the string with `strcpy` (S15):

```cpp
void set(Item* &p) {
    char temp[100];
    cin.ignore(100, '\n');
    cin.get(temp, 100, '\n');
    p = new Item;
    p->sName = new char[strlen(temp) + 1];
    strcpy(p->sName, temp);
}
```

Similarly, instead of fixing the list size at compile time, the program can ask the user for `n` at run time and dynamically allocate the `Item` array (S16; note that S17 is a blank divider slide):

```cpp
Item* shop;
int n;
cout << "How many items? ";
cin >> n;
shop = new Item[n]; // allocate dynamically at run-time
```

However, dynamically allocated arrays still carry a fundamental limitation (S18):

- **Benefit:** We can wait until **run time** to determine how large the array should be (S18).
- **Drawback:** Once allocated, the array is **still fixed size** — we only deferred fixing the size until run time, and we still must know how large it should be before using it (S18).

> [!note] Supplementary — dynamic 1D/2D arrays, resizing, and nested cleanup
> 1. **Resizing a dynamic 1D array:** Because `new T[n]` cannot grow in place, growing an array requires allocating a new block `T* bigger = new T[newCap]`, copying the `size` existing elements over, calling `delete[] oldArr`, and reassigning `oldArr = bigger`. Copying every time you add 1 element costs $1 + 2 + \dots + (n-1) = \Theta(n^2)$ total copies over $n$ insertions, whereas **doubling capacity** (`newCap = 2 * cap`) keeps the amortized cost per append at $O(1)$ (see the Python simulation in Section 6).
> 2. **Dynamic 2D arrays:** In C++, a runtime-sized $R \times C$ matrix is commonly allocated either as an array of $R$ row pointers (`int** mat = new int*[R];` with `mat[r] = new int[C];` for each row — which allows jagged rows and `mat[r][c]` syntax, but requires a loop of `delete[] mat[r]` before `delete[] mat`) or as a single contiguous 1D block `new int[R * C]` indexed at `r * C + c` (better cache locality and a single `delete[]`).
> 3. **Cleanup order for `shop` with dynamic `sName`:** Calling `delete[] shop` alone frees only the `Item` structs and leaks every `shop[i].sName` buffer! Always initialize `sName = nullptr` on creation and free each `shop[i].sName` with `delete[]` **before** calling `delete[] shop`.

## 3. Singly linked lists: concepts and representation

### 3.1 Motivation and empty/non-empty list structure

To overcome the fixed-size drawback of dynamic arrays, we use **linear linked lists** (S19):

- A linear linked list can **grow and shrink** dynamically as data items are added or removed (S19).
- The list is **always sized appropriately** for the number of items it currently holds (S19).

An **empty** linear linked list is represented by a null pointer, commonly named `pHead` (S20):

```text
pHead: [ / ]   (nullptr)
```

When the first data item is added, one dynamically allocated **`Node`** is created, containing the stored **`data`** and a **`pNext`** pointer (pointing to the next node, if one exists), and `pHead` points to this node (S21):

```text
pHead ---> [ data | pNext ]
```

Before adding further items, we must decide the **insertion order** (S22) — each of these cases is explored across this week and the next (S22):

- adding at the **beginning**,
- inserting in **sorted order**, or
- adding at the **end**.

In general, a linked list may look like a chain of nodes starting at `pHead`, optionally accompanied by a **`pTail`** pointer tracking the last node — which is especially useful when appending frequently to the end (S23):

```mermaid
flowchart LR
    pHead["pHead"] --> N1["data | pNext"]
    N1 --> N2["data | pNext"]
    N2 -.-> Nk["data | pNext (nullptr)"]
    pTail["pTail"] --> Nk
```

### 3.2 Linked lists vs. arrays and list variants

Linked lists differ fundamentally from arrays in how elements are reached (S24–S25):

| Aspect | Dynamically allocated array | Singly (linear) linked list |
| --- | --- | --- |
| Access pattern | **Direct access** via element index and pointer arithmetic (S24) | **Sequential traversal** starting from `pHead` (or `pTail`) (S24) |
| Size flexibility | Fixed capacity once allocated (S18) | Grows and shrinks node-by-node (S19) |
| Direction | Bidirectional indexing (`i - 1`, `i + 1`) | **One-way** via `pNext`: from 1st $\to$ 2nd $\to$ 3rd $\to$ 4th, but from the 4th you cannot go back to the 2nd without restarting from `pHead` (S25) |

Besides linear (singly) linked lists, other list structures include (S26):

- **Circular linked lists**,
- **Doubly linked lists**, and
- **Non-linear linked lists** (covered later in CS163) (S26).

### 3.3 Defining the node and head pointer in C++

For a singly linked list, we need both a **`Node`** definition and a **`pHead`** pointer (S27). While a node can be defined as a `struct` or a `class` (once object-oriented programming is introduced), this lecture uses `struct` (S27). Continuing with the `Item` record from earlier (S28):

```cpp
struct Item {
    int ID;
    char* sName;
    float price;
    int stock;
};

struct Node {
    Item data;   // or could be a pointer (Item*)
    Node* pNext; // a pointer to the next node
};
```

To manage the list, declare `pHead` and initialize it to `nullptr` so the list starts empty (S29):

```cpp
Node* pHead;
pHead = nullptr;
```

## 4. Traversing and building a singly linked list

### 4.1 Traversing a singly linked list

To visit and display every node in a singly linked list, start a traversal pointer `cur` at `pHead` and advance along `pNext` until `nullptr` is reached (S30):

```cpp
Node* cur = pHead;
while (cur != nullptr) {
    cout << cur->data.ID << '\t'
         << cur->data.sName << '\t'
         << cur->data.price << '\t'
         << cur->data.stock << endl;
    cur = cur->pNext;
}
```

Examining each piece of this traversal loop (S31–S35):

1. **Why do we need `cur` instead of moving `pHead`?** `cur` is a local traversal pointer initialized to the start of the list (S31, S35). If we wrote `pHead = pHead->pNext;` inside the loop, by the end of the loop `pHead` would be `nullptr` — **we would have lost the entire list** (S31, S35).
2. **Why `while (cur != nullptr)`?** Stopping on `nullptr` requires that the **last node's `pNext` pointer holds `nullptr`** (S32). Because a null pointer evaluates to `0` (false) in a boolean condition, `while (cur)` is an equivalent shorthand (S32).
3. **Why `cur->data.ID` mixes `->` and `.`?** Since `cur` is a pointer (`Node*`), we use `->` to access `data` and `pNext`; since `data` inside `Node` is an `Item` object (not a pointer), we use `.` to access `ID`, `sName`, `price`, and `stock` (S33).
4. **What if `data` were a pointer?** Slide 34 raises the case where `Node` stores a pointer to `Item` instead of an embedded `Item` object: in that design, inserting a node requires dynamically allocating **both** the `Node` object and the `Item` object (S34).

> [!note] Supplementary — clarifying Slide 34's code snippet
> Slide 34 asks *"If our node structure had defined `data` to be a pointer:"*, though the printed snippet on that slide still reads `Item data;` and `cur->data.ID` (an accidental copy-paste from S28/S33). If `Node` actually declares `Item* data;`, then member access becomes `cur->data->ID` (as seen later on Slide 38: `pHead->data = new Item;` and `pHead->data->sName`), and both `delete cur->data->sName`, `delete cur->data`, and `delete cur` must be paired properly when removing a node.

### 4.2 Inserting at the beginning

Traversal assumes the list already contains nodes; next we build a list by adding a `Node` at the **beginning** (S36). Conceptually, inserting at the head transforms (S37):

```text
Before:  pHead ---> [ data | pNext ] ---> ...

After:   pHead ---> [ data | pNext ] ---> [ data | pNext ] ---> ...
                      (new Node)         (previous first Node)
```

We **cannot** simply write `pHead = new Node;` directly, because overwriting `pHead` before saving the old address would **lose the rest of the list** (S37–S38). Instead, save the previous head in a temporary pointer `cur`, allocate the new head node, fill its data, and link `pHead->pNext = cur` to reattach the rest of the list (S38):

```cpp
Node* cur = pHead;
pHead = new Node;
pHead->data = new Item; // if data is a pointer
// ...input data members
pHead->data->sName = new char[strlen(sTmp) + 1];
strcpy(pHead->data->sName, sTmp); // etc.
pHead->pNext = cur;               // reattach the list!!!
```

Notice that this same three-step sequence works even when the list is initially empty (`cur == nullptr`): `pHead->pNext` becomes `nullptr`, making the newly inserted node both the first and last node of the 1-element list.

## 5. In-lecture exercises and worked implementations

Slide 39 defines a simpler integer node structure and poses four singly linked list exercises (S39):

```cpp
struct Node {
    int val;
    Node* pNext;
};
```

1. Insert a new node with value `X` **after** node `K`.
2. Insert a new node `X` **before** node `K`.
3. **Remove** node `X`.
4. **Remove all the duplicated nodes**.

> [!example]- Supplementary — worked C++17 solutions for Slide 39 exercises
> Below are edge-case-safe C++17 implementations for all four exercises (handling empty lists, head insertion/deletion, missing targets, and memory deallocation with `delete`):
>
> 1. **Insert `X` after the first node with value `K`:**
>    Locate the first node `cur` with `cur->val == K`. If found, create `pNew` with `pNew->pNext = cur->pNext`, then set `cur->pNext = pNew`. (`pHead` itself cannot change here, so `Node* pHead` by value suffices.)
> 2. **Insert `X` before the first node with value `K`:**
>    Pass `Node*& pHead` by reference! If `pHead == nullptr`, return `false`. If `pHead->val == K`, insert at the beginning (`pHead = new Node{X, pHead}`). Otherwise advance `prev` until `prev->pNext == nullptr` or `prev->pNext->val == K`; if found, splice `new Node{X, prev->pNext}` after `prev`.
> 3. **Remove the first node with value `X`:**
>    Pass `Node*& pHead` by reference. Check `pHead == nullptr`; if `pHead->val == X`, save `victim = pHead`, advance `pHead = pHead->pNext`, and `delete victim`. Otherwise find `prev` such that `prev->pNext->val == X`, bypass `victim = prev->pNext` with `prev->pNext = victim->pNext`, and `delete victim`.
> 4. **Remove all duplicated nodes (preserving first occurrence, $O(n^2)$ time, $O(1)$ extra space):**
>    For each node `cur` from `pHead` onward, sweep a `runner` pointer through all nodes after `cur`. Whenever `runner->pNext->val == cur->val`, unlink `dup = runner->pNext` (`runner->pNext = dup->pNext`) and `delete dup` **without** advancing `runner` (so consecutive duplicates are not skipped); otherwise advance `runner = runner->pNext`.
>
> ```cpp
> bool insertAfter(Node* pHead, int k, int x) {
>     Node* cur = pHead;
>     while (cur != nullptr && cur->val != k) {
>         cur = cur->pNext;
>     }
>     if (cur == nullptr) return false;
>     cur->pNext = new Node{x, cur->pNext};
>     return true;
> }
>
> bool insertBefore(Node*& pHead, int k, int x) {
>     if (pHead == nullptr) return false;
>     if (pHead->val == k) {
>         pHead = new Node{x, pHead};
>         return true;
>     }
>     Node* prev = pHead;
>     while (prev->pNext != nullptr && prev->pNext->val != k) {
>         prev = prev->pNext;
>     }
>     if (prev->pNext == nullptr) return false;
>     prev->pNext = new Node{x, prev->pNext};
>     return true;
> }
>
> bool removeNode(Node*& pHead, int x) {
>     if (pHead == nullptr) return false;
>     if (pHead->val == x) {
>         Node* victim = pHead;
>         pHead = pHead->pNext;
>         delete victim;
>         return true;
>     }
>     Node* prev = pHead;
>     while (prev->pNext != nullptr && prev->pNext->val != x) {
>         prev = prev->pNext;
>     }
>     if (prev->pNext == nullptr) return false;
>     Node* victim = prev->pNext;
>     prev->pNext = victim->pNext;
>     delete victim;
>     return true;
> }
>
> void removeDuplicates(Node*& pHead) {
>     for (Node* cur = pHead; cur != nullptr; cur = cur->pNext) {
>         Node* runner = cur;
>         while (runner->pNext != nullptr) {
>             if (runner->pNext->val == cur->val) {
>                 Node* dup = runner->pNext;
>                 runner->pNext = dup->pNext;
>                 delete dup;
>             } else {
>                 runner = runner->pNext;
>             }
>         }
>     }
> }
> ```

## 6. Supplementary — C++17 & Python simulations

### 6.1 Complete C++17 demonstration

The following C++17 program combines dynamic `Item` arrays, a dynamic 2D array, and all singly linked list operations (insert at head, after `K`, before `K`, remove `X`, remove duplicates, reverse, and full deallocation). It was compiled and run with `g++ -std=c++17 -Wall -Wextra -Werror`.

```cpp
#include <cstring>
#include <iostream>
using namespace std;

struct Item {
    int ID;
    char* sName;
    float price;
    int stock;
};

struct Node {
    int val;
    Node* pNext;
};

void printList(const Node* pHead) {
    const Node* cur = pHead;
    while (cur != nullptr) {
        cout << cur->val;
        if (cur->pNext != nullptr) cout << " -> ";
        cur = cur->pNext;
    }
    cout << " -> nullptr\n";
}

void insertHead(Node*& pHead, int x) {
    Node* cur = pHead;
    pHead = new Node{x, cur};
}

bool insertAfter(Node* pHead, int k, int x) {
    Node* cur = pHead;
    while (cur != nullptr && cur->val != k) cur = cur->pNext;
    if (cur == nullptr) return false;
    cur->pNext = new Node{x, cur->pNext};
    return true;
}

bool insertBefore(Node*& pHead, int k, int x) {
    if (pHead == nullptr) return false;
    if (pHead->val == k) {
        insertHead(pHead, x);
        return true;
    }
    Node* prev = pHead;
    while (prev->pNext != nullptr && prev->pNext->val != k) prev = prev->pNext;
    if (prev->pNext == nullptr) return false;
    prev->pNext = new Node{x, prev->pNext};
    return true;
}

bool removeNode(Node*& pHead, int x) {
    if (pHead == nullptr) return false;
    if (pHead->val == x) {
        Node* victim = pHead;
        pHead = pHead->pNext;
        delete victim;
        return true;
    }
    Node* prev = pHead;
    while (prev->pNext != nullptr && prev->pNext->val != x) prev = prev->pNext;
    if (prev->pNext == nullptr) return false;
    Node* victim = prev->pNext;
    prev->pNext = victim->pNext;
    delete victim;
    return true;
}

void removeDuplicates(Node*& pHead) {
    for (Node* cur = pHead; cur != nullptr; cur = cur->pNext) {
        Node* runner = cur;
        while (runner->pNext != nullptr) {
            if (runner->pNext->val == cur->val) {
                Node* dup = runner->pNext;
                runner->pNext = dup->pNext;
                delete dup;
            } else {
                runner = runner->pNext;
            }
        }
    }
}

void reverseList(Node*& pHead) {
    Node* prev = nullptr;
    Node* cur = pHead;
    while (cur != nullptr) {
        Node* next = cur->pNext;
        cur->pNext = prev;
        prev = cur;
        cur = next;
    }
    pHead = prev;
}

void freeList(Node*& pHead) {
    while (pHead != nullptr) {
        Node* victim = pHead;
        pHead = pHead->pNext;
        delete victim;
    }
}

int main() {
    // 1. Dynamic array of Item with dynamic C-string sName
    int n = 2;
    Item* shop = new Item[n];
    const char* names[2] = {"Inception", "Dune"};
    for (int i = 0; i < n; ++i) {
        shop[i].ID = 101 + i;
        shop[i].sName = new char[strlen(names[i]) + 1];
        strcpy(shop[i].sName, names[i]);
        shop[i].price = 9.5f + i;
        shop[i].stock = 4 + i;
    }
    cout << "Shop[0]: " << shop[0].ID << " " << shop[0].sName << "\n";
    for (int i = 0; i < n; ++i) delete[] shop[i].sName;
    delete[] shop;

    // 2. Dynamic 2D array (2 x 3)
    int rows = 2, cols = 3;
    int** mat = new int*[rows];
    for (int r = 0; r < rows; ++r) {
        mat[r] = new int[cols];
        for (int c = 0; c < cols; ++c) mat[r][c] = r * cols + c + 1;
    }
    cout << "mat[1][2] = " << mat[1][2] << "\n";
    for (int r = 0; r < rows; ++r) delete[] mat[r];
    delete[] mat;

    // 3. Singly linked list operations
    Node* pHead = nullptr;
    insertHead(pHead, 30);
    insertHead(pHead, 20);
    insertHead(pHead, 10);
    cout << "Initial:          "; printList(pHead);

    insertAfter(pHead, 20, 25);
    cout << "After 25 after 20:"; printList(pHead);

    insertBefore(pHead, 10, 5);
    insertBefore(pHead, 30, 28);
    cout << "After before-ins: "; printList(pHead);

    removeNode(pHead, 25);
    removeNode(pHead, 5);
    cout << "After removals:   "; printList(pHead);

    insertHead(pHead, 20);
    insertAfter(pHead, 28, 10);
    insertAfter(pHead, 30, 20);
    cout << "With duplicates:  "; printList(pHead);

    removeDuplicates(pHead);
    cout << "Deduplicated:     "; printList(pHead);

    reverseList(pHead);
    cout << "Reversed:         "; printList(pHead);

    freeList(pHead);
    return 0;
}
```

Verified output:

```text
Shop[0]: 101 Inception
mat[1][2] = 6
Initial:          10 -> 20 -> 30 -> nullptr
After 25 after 20:10 -> 20 -> 25 -> 30 -> nullptr
After before-ins: 5 -> 10 -> 20 -> 25 -> 28 -> 30 -> nullptr
After removals:   10 -> 20 -> 28 -> 30 -> nullptr
With duplicates:  20 -> 10 -> 20 -> 28 -> 10 -> 30 -> 20 -> nullptr
Deduplicated:     20 -> 10 -> 28 -> 30 -> nullptr
Reversed:         30 -> 28 -> 10 -> 20 -> nullptr
```

### 6.2 Python simulation: dynamic array resizing and singly linked list operations

The script below uses only the Python standard library to compare linear vs. doubling array resizing over 16 appends and to trace singly linked list insertion, removal, deduplication, and reversal.

```python
class DynamicArray:
    def __init__(self, strategy="double"):
        self.cap = 1
        self.size = 0
        self.buf = [None]
        self.strategy = strategy
        self.copies = 0
        self.resizes = 0

    def append(self, value):
        if self.size == self.cap:
            new_cap = self.cap * 2 if self.strategy == "double" else self.cap + 1
            new_buf = [None] * new_cap
            for i in range(self.size):
                new_buf[i] = self.buf[i]
                self.copies += 1
            self.buf = new_buf
            self.cap = new_cap
            self.resizes += 1
        self.buf[self.size] = value
        self.size += 1


class Node:
    def __init__(self, val, p_next=None):
        self.val = val
        self.p_next = p_next


class SinglyLinkedList:
    def __init__(self):
        self.p_head = None

    def insert_head(self, x):
        cur = self.p_head
        self.p_head = Node(x, cur)

    def insert_after(self, k, x):
        cur = self.p_head
        while cur is not None and cur.val != k:
            cur = cur.p_next
        if cur is None:
            return False
        cur.p_next = Node(x, cur.p_next)
        return True

    def insert_before(self, k, x):
        if self.p_head is None:
            return False
        if self.p_head.val == k:
            self.insert_head(x)
            return True
        prev = self.p_head
        while prev.p_next is not None and prev.p_next.val != k:
            prev = prev.p_next
        if prev.p_next is None:
            return False
        prev.p_next = Node(x, prev.p_next)
        return True

    def remove(self, x):
        if self.p_head is None:
            return False
        if self.p_head.val == x:
            self.p_head = self.p_head.p_next
            return True
        prev = self.p_head
        while prev.p_next is not None and prev.p_next.val != x:
            prev = prev.p_next
        if prev.p_next is None:
            return False
        prev.p_next = prev.p_next.p_next
        return True

    def remove_duplicates(self):
        cur = self.p_head
        while cur is not None:
            runner = cur
            while runner.p_next is not None:
                if runner.p_next.val == cur.val:
                    runner.p_next = runner.p_next.p_next
                else:
                    runner = runner.p_next
            cur = cur.p_next

    def reverse(self):
        prev = None
        cur = self.p_head
        while cur is not None:
            nxt = cur.p_next
            cur.p_next = prev
            prev = cur
            cur = nxt
        self.p_head = prev

    def to_list(self):
        out, cur = [], self.p_head
        while cur is not None:
            out.append(cur.val)
            cur = cur.p_next
        return out


for strat in ("linear", "double"):
    arr = DynamicArray(strat)
    for v in range(16):
        arr.append(v)
    print(f"resize({strat}): size={arr.size}, cap={arr.cap}, resizes={arr.resizes}, copies={arr.copies}")

sll = SinglyLinkedList()
for v in (30, 20, 10):
    sll.insert_head(v)
print("initial:", sll.to_list())
sll.insert_after(20, 25)
sll.insert_before(10, 5)
sll.insert_before(30, 28)
print("after inserts:", sll.to_list())
sll.remove(25)
sll.remove(5)
print("after removes:", sll.to_list())
sll.insert_head(20)
sll.insert_after(28, 10)
sll.insert_after(30, 20)
print("with duplicates:", sll.to_list())
sll.remove_duplicates()
print("deduplicated:", sll.to_list())
sll.reverse()
print("reversed:", sll.to_list())
# resize(linear): size=16, cap=16, resizes=15, copies=120
# resize(double): size=16, cap=16, resizes=4, copies=15
# initial: [10, 20, 30]
# after inserts: [5, 10, 20, 25, 28, 30]
# after removes: [10, 20, 28, 30]
# with duplicates: [20, 10, 20, 28, 10, 30, 20]
# deduplicated: [20, 10, 28, 30]
# reversed: [30, 28, 10, 20]
```

## Common misconceptions and important distinctions

- **Writing `*ptr.sName` instead of `(*ptr).sName` or `ptr->sName`.** Because `.` binds before `*`, `*ptr.sName` attempts to select `.sName` on a pointer rather than on the dereferenced `Item` (S5–S7).
- **Using `->` on `shop[0]`.** Although `shop` is a pointer (`Item*`), `shop[0]` is an `Item` object, so its members must be accessed with `shop[0].sName` rather than `shop[0]->sName` (S8–S9).
- **Passing `Item* p` by value when you meant `Item* &p`.** Assigning `p = new Item;` inside a function that receives `Item* p` by value modifies only the local copy of the pointer; the caller's pointer remains uninitialized or unchanged (S10–S13).
- **Forgetting `+ 1` when allocating `new char[strlen(temp) + 1]`.** Every C-string needs an extra byte for the terminating `'\0'`; allocating `strlen(temp)` bytes causes `strcpy` to write out of bounds (S15).
- **Thinking a dynamic array can automatically grow.** `new Item[n]` lets you pick `n` at run time, but once allocated the block is fixed in size (S18).
- **Advancing `pHead` during traversal (`pHead = pHead->pNext`).** Moving `pHead` instead of a local `cur` pointer destroys the only handle to the front of the list and leaks all visited nodes (S31, S35).
- **Overwriting `pHead = new Node;` before saving `pHead`.** Allocating a new head node before saving `cur = pHead` orphans the rest of the list (S37–S38).
- **Using `delete` instead of `delete[]` (or skipping nested fields).** Arrays allocated with `new[]` must be freed with `delete[]`, and any owned heap pointers inside each `struct` (like `sName`) must be freed before the containing array or node is deleted.

## Summary

- Pointers (`T*`) store addresses of objects or arrays; heap blocks allocated with `new` / `new[]` are unnamed and must be freed with `delete` / `delete[]` (S3–S4).
- Use `ptr->field` (shorthand for `(*ptr).field`) on a `struct` pointer, and `arr[i].field` on an element of a dynamic `struct` array (S5–S9).
- Pass `Item* p` by value to read or mutate the pointed-to object, and pass `Item* &p` by reference when the function must rebind the caller's pointer itself — for example, allocating an `Item` and a `strlen(temp) + 1`-byte `sName` (S10–S15).
- Runtime-sized arrays (`new Item[n]`) defer size selection to run time, yet stay fixed-size afterward; **singly linked lists** solve this by chaining dynamically allocated `Node`s via `pNext` pointers from `pHead` down to a `nullptr`-terminated tail (S16–S29).
- Traversing a singly linked list uses a separate `cur` pointer (`while (cur != nullptr)`) so `pHead` stays intact; inserting at the beginning saves `cur = pHead`, allocates the new head, and sets `pHead->pNext = cur` (S30–S38).

## Review questions

1. Given `float* arr = new float[20];`, write two distinct expressions that access the last element, and write the statement that properly frees the array.
2. Why does `*ptr.sName` fail to compile when `ptr` has type `Item*`, and what are the two valid ways to write it?
3. Explain why `shop[0].sName` uses `.` while `p->sName` uses `->` when `Item* shop = new Item[n];` and `Item* p = new Item;`.
4. Contrast the behavior of `void f(Item* p)` and `void g(Item* &p)` if both execute `p = new Item;` inside their bodies.
5. In `p->sName = new char[strlen(temp) + 1];`, why is `+ 1` required, and why would `new char[strlen(temp) + 1]` differ from `new char[strlen(temp)] + 1`?
6. What advantage and what disadvantage remain when replacing a compile-time array `Item shop[100];` with `Item* shop = new Item[n];`?
7. How is an empty singly linked list represented, and what invariant must the last node's `pNext` pointer satisfy for `while (cur != nullptr)` to terminate safely?
8. What goes wrong if you traverse a list with `pHead = pHead->pNext;` or prepend with `pHead = new Node;` without saving `pHead` first?
9. Why can you not jump directly to the 4th node of a singly linked list or step backward from the 4th node to the 2nd?
10. When implementing `insertBefore(pHead, k, x)` or `removeNode(pHead, x)`, why must `pHead` be passed by reference (`Node*&`) whereas `insertAfter(pHead, k, x)` can take `Node*` by value?

> [!question]- Short answers
> 1. `arr[19]` and `*(arr + 19)`; free with `delete[] arr;`.
> 2. `.` binds tighter than `*`, so `*ptr.sName` parses as `*(ptr.sName)`, which tries to access `.sName` on a pointer; write `(*ptr).sName` or `ptr->sName`.
> 3. `shop[0]` is an `Item` object (left operand of `.`), whereas `p` is an `Item*` pointer (left operand of `->`).
> 4. `f` changes only its local copy of the pointer, leaving the caller's pointer unchanged (and leaking the allocated `Item`); `g` modifies the caller's pointer variable directly.
> 5. `+ 1` reserves space for the C-string's null terminator `'\0'`. Writing `new char[strlen(temp)] + 1` would allocate one byte too few and then shift the returned pointer forward by 1 byte, causing out-of-bounds writes and undefined behavior on `delete[]`.
> 6. Advantage: `n` can be chosen at run time. Disadvantage: once allocated, the array's capacity is still fixed and must be decided before use.
> 7. Empty list: `pHead == nullptr`. Termination invariant: the last node's `pNext` must be `nullptr`.
> 8. Both overwrite the only pointer to the earlier node(s), losing access to the list and leaking memory.
> 9. Nodes are not contiguous in memory (so no pointer arithmetic indexing) and each `Node` stores only a forward `pNext` pointer (no `pPrev` pointer).
> 10. `insertBefore` and `removeNode` may insert at or delete the very first node, which changes `pHead` itself; `insertAfter` only ever modifies a node's `pNext` pointer after an existing node, never `pHead`.

## References

- Lecture slides: `CS160_Week7b.pdf` (slides 1–39), CS160 Introduction to Computer Science (private course material, not published).
- CS160 syllabus: `APCS_CS160_Course syllabus_2025.pdf`, §5 Teaching plan (Topics 7–8, private).
- Stephen Prata, *C++ Primer Plus*, SAMS (chapters on pointers, dynamic memory allocation, and structures; syllabus §7).
- Walter Savitch, *Absolute C++*, 6th ed., Addison-Wesley (chapters on pointers, dynamic arrays, and linked data structures; syllabus §7).

Previous: [[Courses/CS160/Lecture-7-1-Pointers-and-Dynamic-Memory|Lecture 7.1]] · Course: [[Courses/CS160/index|CS160]]
