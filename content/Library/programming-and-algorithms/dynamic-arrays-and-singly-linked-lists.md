---
title: Lecture 7.2 — Dynamically Allocated Arrays and Singly Linked Lists
note_id: programming-and-algorithms-dynamic-arrays-and-singly-linked-lists
lang: en
type: article
order: 72
sources:
  - "Programming: weekly slides 7b (local source) (slides 1–39)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Stephen Prata, C++ Primer Plus (chapters on pointers and dynamic memory); Walter Savitch, Absolute C++ (chapters on pointers, dynamic arrays, and linked data structures)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - programming-and-algorithms
  - pointers
  - dynamic-arrays
  - linked-lists
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> - **Source.** The lecture slides `Programming: weekly slides 7b (local source)`. **(S12)** means "slide 12". Slide 17 is blank.
> - **Lecture vs. extra help.** Normal text explains what the slides say. Boxes titled **Supplementary** are extra help that is not on the slides. **Exam focus** lists what is most likely to be asked on a paper exam.
> - **Every program here was compiled and run** with `g++ -std=c++17 -fsanitize=address,undefined` (no leaks, no invalid access); the output shown is the real output.
> - **Status.** Not yet checked line by line against the slides by the site owner.

## Why this lecture matters

[[Library/programming-and-algorithms/pointers-and-dynamic-memory|Lecture 7.1]] showed how to allocate memory while the program runs. This lecture applies it to **structs**: one item allocated dynamically, a name that takes exactly the memory it needs, and a whole shop whose size is chosen at run time. Then it shows the limit of dynamic arrays (their size is still fixed once allocated) and introduces the structure that removes that limit: the **linked list**, which grows and shrinks one node at a time.

The lecture in three parts:

1. a review of pointers (S3–S4);
2. dynamic structures: `->`, passing pointers to functions, dynamic names and arrays (S5–S18);
3. singly linked lists: nodes, traversal, inserting at the beginning, exercises (S19–S39).

**Before you start:** [[Library/programming-and-algorithms/pointers-and-dynamic-memory|Lecture 7.1]] (pointers, `new`, `delete`) and [[Library/programming-and-algorithms/arrays-and-structs|Lecture 5]] (structs).

## 1. Review of pointers

The lecture starts with questions to check what you remember (S3–S4).

> [!question]- Check yourself (S3–S4)
> 1. **What is a pointer?** A variable that stores the address of another variable or memory block.
> 2. **Define a pointer to a float.** `float* p;`
> 3. **Does it change for an array of floats?** No: `float* p;` can point to the first element of an array of floats.
> 4. **Allocate an array of 20 floats.** `p = new float[20];`
> 5. **Two ways to access element 19.** `p[19]` and `*(p + 19)`.
> 6. **Which operator allocates memory?** `new`. **Does the memory have a name?** No: it is reachable only through the address stored in a pointer.
> 7. **Why deallocate it?** Otherwise it stays reserved until the program ends: a memory leak. **With what?** `delete` (or `delete[]` for an array).

## 2. Dynamic structures

### 2.1 A struct allocated with `new`

A struct can be allocated dynamically just like an `int` (S5):

```cpp
Item* ptr = new Item;
```

How do you reach its name? `*ptr.sName` is **wrong** (S5). The dot is applied before the `*`, so the compiler reads `*(ptr.sName)`, which makes no sense because `ptr` is a pointer, not an `Item`. Parentheses fix the order: `(*ptr).sName` is correct but ugly (S6). The shortcut is the **indirect member access operator `->`**, a dash followed by `>` (S7):

```cpp
(*ptr).sName    // correct, but ugly
ptr->sName      // the same thing: great!
```

> [!note] Supplementary — A correction to slide 6
> Slide 6 says `*` and `.` have the same precedence and group from right to left. In fact the member access `.` has **higher** precedence than the unary `*` (see Lecture 7.1, section 4.2). The conclusion is the same: write `(*ptr).sName`, or better `ptr->sName`.

### 2.2 `.` or `->`?

For a dynamically allocated **array** of structs (S8):

```cpp
Item* shop;
shop = new Item[some_size];

shop[0].sName    // the first item's name
```

Here `->` would be wrong: `shop[0]` is **not a pointer**, it is an `Item` object, one element of the array. `shop` itself is the pointer, to the first element (S8–S9). The rule (S9):

- **`->` needs a pointer** on its left;
- **`.` needs an object** (a struct variable) on its left.

> [!question]- Check yourself
> With `Item* p = new Item;` and `Item* shop = new Item[5];`, which are correct? (a) `p->price` (b) `p.price` (c) `shop[2].price` (d) `shop[2]->price` (e) `(shop + 2)->price`
>
> **Answer.** (a), (c) and (e). `p` is a pointer, so `->`; `shop[2]` is an object, so `.`; `shop + 2` is a pointer to the third item, so `->`.

### 2.3 Passing pointers to functions

Pass-by-value and pass-by-reference apply to pointers too (S10):

- **by value** copies the pointer, that is, the **address**;
- **by reference** gives the function the caller's **pointer variable itself**.

**By value** (S11):

```cpp
Item* pItem = new Item;
display(pItem);

void display(Item* p) {
     cout << p->sName <<endl;
}
```

`p` is a local variable whose initial value is the address of the `Item`. Both `pItem` (in `main`) and `p` (in `display`) point to the **same** dynamic object (S12):

```text
   pItem (main)                      p (display)
  [  ●──]──────►  [ Item object ] ◄──────[──●  ]
```

**By reference** lets the function **change the caller's pointer**, not just the memory it points to (S13):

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

`Item* &p` reads "p is a reference to a pointer to Item". **The order of `*` and `&` is critical** (S13): `Item*&` is a reference to a pointer; there is no such thing as a pointer to a reference.

### 2.4 A name that takes exactly the memory it needs

`char sName[100]` wastes memory when most names are short (S14). So the struct can hold a **pointer** to a dynamically allocated name instead (S14):

```cpp
struct Item {
    int ID;
    char* sName;
    float price;
    int stock;
};
```

Then `set` reads the name into a temporary array and allocates **exactly** `strlen(temp) + 1` characters, the `+ 1` being for the `'\0'` (S15). "Watch out for where the +1 is placed" (S15): `new char[strlen(temp) + 1]`, **not** `new char[strlen(temp)] + 1`.

```cpp
void set(Item* &p) {
    char temp[100];
    cin.ignore(100, '\n');
    cin.get(temp,100,'\n');
    p = new Item;
    p->sName = new char[strlen(temp)+1];
    strcpy(p->sName,temp);
}
```

> [!example] Supplementary — The whole thing, including the clean-up
> ```cpp
> #include <cstring>
> #include <iostream>
> using namespace std;
>
> struct Item {
>     int ID;
>     char* sName;      // a dynamically allocated name
>     float price;
>     int stock;
> };
>
> void display(Item* p) {               // pointer passed by value
>     cout << p->sName << endl;
> }
>
> void set(Item*& p) {                  // pointer passed by reference: main's pointer changes
>     char temp[100];
>     cin.get(temp, 100, '\n');
>     p = new Item;
>     p->sName = new char[strlen(temp) + 1];   // +1 for '\0'
>     strcpy(p->sName, temp);
> }
>
> int main() {
>     Item* pItem = nullptr;
>     set(pItem);
>     display(pItem);
>     cout << (*pItem).sName << " / " << pItem->sName << endl;
>
>     delete[] pItem->sName;            // free the name first, then the item
>     delete pItem;
>     return 0;
> }
> ```
>
> With the input `Arabica Coffee`:
>
> ```text
> Arabica Coffee
> Arabica Coffee / Arabica Coffee
> ```
>
> (The `cin.ignore` of the slide is left out here because nothing was read before.) Two allocations means two `delete`s, in this order: the name (`delete[]`, it is an array), then the item. Deleting the item first would lose the only pointer to the name.

### 2.5 A whole shop of run-time size

Finally, the list of items can also be allocated at run time, once the program knows how many there are (S16):

```cpp
Item* shop;
int n;
cout << "How many items? ";
cin >> n;
shop = new Item[n]; //allocate dynamically at run-time
```

**The drawback** (S18): the benefit is that the size is decided at run time, but the array is **still fixed size** once allocated, and you must know how large it should be **before** using it. If the shop gets a 101st item, the array cannot grow.

## 3. Singly linked lists

### 3.1 The idea

The solution is a **linear linked list** (S19). It **grows and shrinks** as data is added and removed, so it is always exactly the right size (S19).

- An **empty list** is a **null pointer**, usually called `pHead` (S20).
- Adding the first item adds one **node**: `pHead` now points to it. A node holds the **data** and a pointer **`pNext`** to the next node, if there is one (S21).
- Later items can be added at the **beginning**, in **sorted order**, or at the **end** (S22; Lecture 8).
- Some lists also keep a **tail pointer** `pTail` to the last node, useful when adding at the end often (S23).

```text
  pHead
 [  ●──]──► [ data | ●─]──► [ data | ●─]──► ... ──► [ data | null ]
                                                        ▲
                                              pTail ────┘ (optional)
```

> [!note] Supplementary — An analogy
> A linked list is a treasure hunt: each clue (node) holds a prize (the data) and tells you where the next clue is (`pNext`). To reach the fifth clue, you must follow the first four. The last clue says "the end" (`nullptr`).

### 3.2 Linked lists vs. arrays

| | Array | Linked list |
| --- | --- | --- |
| Reaching element i | **direct**: `a[i]`, by pointer arithmetic | **sequential**: start at the head (or tail) and follow the links |
| Size | fixed once allocated | grows and shrinks node by node |
| Moving backwards | yes | not in a singly linked list: you must start again from the head |

(S24–S25) Besides singly linked lists there are **circular** lists, **doubly** linked lists and non-linear structures (S26; Lecture 8).

### 3.3 Defining the node and the head

Define the data, then the node (S27–S28):

```cpp
struct Item {
    int ID;
    char* sName;
    float price;
    int stock;
};

struct Node {
    Item data;   //or, could be a pointer
    Node* pNext; //a pointer to the next
};
```

To manage the list, keep a head pointer, and **start it empty** (S29):

```cpp
Node* pHead;
pHead = nullptr;
```

### 3.4 Traversing

To visit every node (S30):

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

Step by step (S31–S35):

- **Why `cur`?** It is a **separate pointer** that walks along the list. If you moved `pHead` itself (`pHead = pHead->pNext;`), then at the end `pHead` would be `nullptr` and **the whole list would be lost** (S31, S35).
- **Why stop at `nullptr`?** The **last node's `pNext` is `nullptr`**, which marks the end. Since `nullptr` is 0 (false), `while (cur)` means the same (S32).
- **Why `->` then `.`?** `cur` is a **pointer**, so `cur->data` and `cur->pNext`; `data` is an **object** (an `Item`), so `.ID`, `.sName` (S33).
- If `data` were a **pointer** (`Item* data;`), the members would be reached with `cur->data->ID`, and inserting a node would also require allocating the `Item` (S34). (Slide 34's code still shows `Item data;` and `cur->data.ID`; with a pointer member it must be `Item* data;` and `cur->data->ID`.)

### 3.5 Inserting at the beginning

We want to go from `pHead → [old first] → …` to `pHead → [new] → [old first] → …` (S36–S37). Can we simply write `pHead = new Node;`? **No**: that loses the rest of the list, because `pHead` was the only pointer to it (S37–S38). So hold on to the old head first (S38):

```cpp
Node* cur = pHead;
pHead = new Node;
pHead->data = new Item; //if data is a pointer
//...input data members
pHead->data->sName = new char[strlen(sTmp)+1];
strcpy(pHead->data->sName, sTmp); //etc.
pHead->pNext = cur;           //reattach the list!!!
```

The equivalent with a new pointer `p`: create the node, **link it to the old list first** (`p->pNext = pHead;`), **then** move the head (`pHead = p;`).

```mermaid
flowchart LR
  subgraph Before
    H1["pHead"] --> A1["old first"] --> B1["..."]
  end
  subgraph After
    H2["pHead"] --> N2["new node"] --> A2["old first"] --> B2["..."]
  end
```

### 3.6 Exercises (S39)

With the node

```cpp
struct Node {
    int val;
    Node* pNext;
};
```

implement: insert a node X **after** node K; insert a node X **before** node K; **remove** node X; **remove all duplicated** nodes.

> [!example]- Supplementary — Solutions, with traversal and clean-up (try first!)
> Here "node K" means the first node whose value is K. Functions that may change the head take `Node*& pHead`.
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> struct Node {
>     int val;
>     Node* pNext;
> };
>
> void print(Node* pHead) {
>     Node* cur = pHead;                    // walk with cur, never with pHead
>     while (cur != nullptr) {
>         cout << cur->val << " ";
>         cur = cur->pNext;
>     }
>     cout << endl;
> }
>
> void insertAtBeginning(Node*& pHead, int x) {
>     Node* p = new Node;
>     p->val = x;
>     p->pNext = pHead;                     // reattach the old list first
>     pHead = p;                            // then move the head
> }
>
> // Insert x after the first node whose value is k. Return false if there is none.
> bool insertAfter(Node* pHead, int k, int x) {
>     Node* cur = pHead;
>     while (cur != nullptr && cur->val != k) cur = cur->pNext;
>     if (cur == nullptr) return false;
>     Node* p = new Node;
>     p->val = x;
>     p->pNext = cur->pNext;
>     cur->pNext = p;
>     return true;
> }
>
> // Insert x before the first node whose value is k.
> bool insertBefore(Node*& pHead, int k, int x) {
>     if (pHead == nullptr) return false;
>     if (pHead->val == k) { insertAtBeginning(pHead, x); return true; }
>     Node* prev = pHead;                   // stop one node BEFORE k
>     while (prev->pNext != nullptr && prev->pNext->val != k) prev = prev->pNext;
>     if (prev->pNext == nullptr) return false;
>     Node* p = new Node;
>     p->val = x;
>     p->pNext = prev->pNext;
>     prev->pNext = p;
>     return true;
> }
>
> // Remove the first node whose value is x.
> bool removeX(Node*& pHead, int x) {
>     if (pHead == nullptr) return false;
>     if (pHead->val == x) {
>         Node* old = pHead;
>         pHead = pHead->pNext;
>         delete old;
>         return true;
>     }
>     Node* prev = pHead;
>     while (prev->pNext != nullptr && prev->pNext->val != x) prev = prev->pNext;
>     if (prev->pNext == nullptr) return false;
>     Node* victim = prev->pNext;
>     prev->pNext = victim->pNext;          // bypass the node, then free it
>     delete victim;
>     return true;
> }
>
> // Keep the first node of each value; remove the later duplicates.
> void removeDuplicates(Node* pHead) {
>     for (Node* a = pHead; a != nullptr; a = a->pNext) {
>         Node* prev = a;
>         while (prev->pNext != nullptr) {
>             if (prev->pNext->val == a->val) {
>                 Node* victim = prev->pNext;
>                 prev->pNext = victim->pNext;
>                 delete victim;
>             } else {
>                 prev = prev->pNext;
>             }
>         }
>     }
> }
>
> void destroy(Node*& pHead) {
>     while (pHead != nullptr) {
>         Node* next = pHead->pNext;
>         delete pHead;
>         pHead = next;
>     }
> }
>
> int main() {
>     Node* pHead = nullptr;                // an empty list
>     for (int x : {3, 2, 3, 1})
>         insertAtBeginning(pHead, x);
>     print(pHead);                         // 1 3 2 3
>
>     insertAfter(pHead, 3, 9);  print(pHead);
>     insertBefore(pHead, 1, 0); print(pHead);
>     insertBefore(pHead, 2, 7); print(pHead);
>     removeX(pHead, 0);         print(pHead);
>     removeX(pHead, 2);         print(pHead);
>     removeDuplicates(pHead);   print(pHead);
>     destroy(pHead);
>     return 0;
> }
> ```
>
> Output:
>
> ```text
> 1 3 2 3 
> 1 3 9 2 3 
> 0 1 3 9 2 3 
> 0 1 3 9 7 2 3 
> 1 3 9 7 2 3 
> 1 3 9 7 3 
> 1 3 9 7 
> ```
>
> **Ideas to remember.** Inserting at the beginning reverses the order (3, 2, 3, 1 became 1 3 2 3). To insert **before** or **remove** a node, you need the node **before** it (`prev`), because only `prev->pNext` can be redirected. Always link the new node to the rest of the list **before** redirecting the old link. Removing the **head** is a special case, which is why those functions take `Node*&`.

## Exam focus

> [!tip] What a paper exam is likely to ask
> - **`.` vs `->`**: pointer on the left → `->`; object on the left → `.`; `shop[i].x` but `ptr->x` and `(*ptr).x`.
> - **Passing a pointer by value vs by reference** (`Item*` vs `Item*&`): only the reference version can make the caller's pointer point somewhere new (e.g. `p = new Item`).
> - **`new char[strlen(s) + 1]`**: why the `+ 1`, and where it goes.
> - **Free in the right order**: inner allocations (names) before the outer one (item or array).
> - **Dynamic array vs linked list**: run-time size but fixed vs grows and shrinks; direct vs sequential access.
> - **Draw the pointer diagram** before and after an insertion or removal; say which link changes first.
> - **Traversal**: walk with `cur`, never with `pHead`; the loop stops at `nullptr`.
> - **Insert at the beginning**: `p->pNext = pHead; pHead = p;` in **that** order.

## Common misconceptions and important distinctions

- **`*ptr.sName` is not `(*ptr).sName`**: write `ptr->sName` (S5–S7).
- **`shop[0]->sName` is wrong**: `shop[0]` is an object (S8–S9).
- **"A pointer passed by value can be redirected for the caller."** No: only the memory it points to can be changed; to redirect the caller's pointer, use `Item*&` (S10–S13).
- **"A dynamic array can grow."** No: its size is chosen at run time, then fixed (S18).
- **"Move `pHead` to traverse."** That loses the list (S31, S35).
- **`pHead = new Node;` alone** loses the old list (S37–S38).

## Summary

| Idea | Code | Slides |
| --- | --- | --- |
| Dynamic struct | `Item* ptr = new Item;` | S5 |
| Member through a pointer | `ptr->sName` (= `(*ptr).sName`) | S6–S7 |
| Dynamic array of structs | `shop = new Item[n];` `shop[0].sName` | S8–S9, S16 |
| Pointer by value | `void display(Item* p)`: copy of the address | S10–S12 |
| Pointer by reference | `void set(Item*& p)`: can redirect the caller's pointer | S13 |
| Dynamic name | `p->sName = new char[strlen(temp) + 1];` | S14–S15 |
| Limit of dynamic arrays | size fixed once allocated | S18 |
| Linked list | nodes with data and `pNext`; empty list = `nullptr` | S19–S23 |
| List vs array | sequential vs direct access; grows vs fixed | S24–S25 |
| Node and head | `struct Node { Item data; Node* pNext; };` `Node* pHead = nullptr;` | S27–S29 |
| Traverse | `for cur = pHead; cur != nullptr; cur = cur->pNext` | S30–S35 |
| Insert at beginning | keep the old head, link, then move the head | S36–S38 |

## Key terms

| Term | Meaning in plain words |
| --- | --- |
| **`->` (indirect member access)** | reaches a member through a pointer: `p->x` means `(*p).x` |
| **reference to a pointer (`T*&`)** | a parameter that is the caller's pointer variable itself |
| **dynamic array** | an array allocated with `new[]`, its size chosen at run time |
| **linked list** | a chain of nodes, each pointing to the next |
| **node** | one element of a linked list: data plus a link |
| **`pHead` / `pTail`** | pointers to the first / last node |
| **traversal** | visiting every node from the head to the end |
| **singly linked** | each node links only to the next one, so you can only move forward |

## Review questions

1. Allocate an array of 20 floats and write two ways to access element 19.
2. Why is `*ptr.sName` wrong? Give two correct forms.
3. With `Item* shop = new Item[10];`, why is `shop[0]->sName` wrong?
4. What can `display(Item* p)` change, and what can it not change? What does `set(Item*& p)` add?
5. Why `new char[strlen(temp) + 1]`?
6. What is the main limitation of a dynamically allocated array?
7. How is an empty linked list represented? What marks the end of a list?
8. Why do we traverse with `cur` instead of `pHead`?
9. Write the two statements that insert node `p` at the beginning of a list. Why does their order matter?
10. To remove a node from the middle of a singly linked list, which node do you need, and why?

> [!question]- Short answers
> 1. `float* p = new float[20];` then `p[19]` or `*(p + 19)` (S3).
> 2. `.` is applied before `*`, so it means `*(ptr.sName)`; write `(*ptr).sName` or `ptr->sName` (S5–S7).
> 3. `shop[0]` is an `Item` object, not a pointer; use `shop[0].sName` (S8–S9).
> 4. It can change the `Item` that `p` points to, but not `main`'s pointer; `Item*&` lets the function make `main`'s pointer point to new memory (S10–S13).
> 5. One extra character for the terminating `'\0'` (S15).
> 6. Its size is fixed once allocated, and must be known before use (S18).
> 7. By `pHead == nullptr`; the last node's `pNext` is `nullptr` (S20, S32).
> 8. Moving `pHead` would lose the start of the list (S31, S35).
> 9. `p->pNext = pHead; pHead = p;` Moving the head first would lose the old list (S37–S38).
> 10. The node **before** it, because only its `pNext` can be redirected to skip the removed node.

## References

- Lecture slides: `Programming: weekly slides 7b (local source)` (*Week 7b: Dynamically Allocated Array & Singly Linked List*, slides 1–39), Programming & Algorithmic Thinking Introduction to Computer Science (course material, not published).
- Programming & Algorithmic Thinking syllabus: `Programming & Algorithmic Thinking syllabus (local source)`, §5 teaching plan.
- Stephen Prata, *C++ Primer Plus*: chapters on pointers and dynamic memory.
- Walter Savitch, *Absolute C++*: chapters on pointers, dynamic arrays and linked data structures.

Previous: [[Library/programming-and-algorithms/pointers-and-dynamic-memory|Lecture 7.1]] · Next: [[Library/programming-and-algorithms/pointers-dynamic-arrays-and-ownership|Topic 6]] · Course: [[Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
