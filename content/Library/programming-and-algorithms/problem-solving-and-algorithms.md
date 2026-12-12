---
title: Lecture 1.1 — Introduction to Computer Systems, Memory, and Storage
note_id: programming-and-algorithms-problem-solving-and-algorithms
lang: en
type: article
order: 11
sources:
  - "Programming: weekly slides 1 (local source) (slides 1–32)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Stephen Prata, C++ Primer Plus; Walter Savitch, Absolute C++ (listed in syllabus §7 and slide 6)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - programming-and-algorithms
  - introduction
  - hardware
  - software
  - memory
  - data-representation
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> - **Source.** The lecture slides `Programming: weekly slides 1 (local source)`. **(S12)** means "slide 12".
> - **Lecture vs. extra help.** Normal text explains what the slides say. Boxes titled **Supplementary** are extra help that is not on the slides. Boxes titled **Going further** are optional; skip them on a first reading.
> - **Status.** Not yet checked line by line against the slides by the site owner.

## Why this lecture matters

Before you write programs, you need a picture of the machine that runs them. This first lecture introduces the course, then tours the computer: what its parts are, how it stores information as 0s and 1s, where data is kept, how computers talk to each other, and what kinds of software run on them. No programming yet. The words you meet here (byte, RAM, operating system, file) come back in every later lecture.

The lecture has five parts:

1. what this course is about (S2–S7);
2. what a computer is, and its hardware (S8–S15);
3. how data is represented, remembered and stored (S16–S22);
4. how computers communicate, and how to stay safe (S23–S28);
5. software, and technologies that are emerging now (S29–S32).

**Before you start:** nothing. This is the first lecture of the course.

## 1. About the course

### 1.1 What Programming & Algorithmic Thinking teaches

The course introduces the **fundamental concepts of computer science**: problem solving, designing algorithms and programs, data types, control structures, subprograms (functions), dynamic memory management, simple data structures, and files (S2).

Its objectives (S3–S4):

- introduce the fundamental concepts of computing;
- emphasize **problem solving**: designing an **algorithm** (a step-by-step method) for a solution, testing it, then translating it into a **high-level programming language** (C++ here);
- build a **consistent programming style** and a habit of **documenting your code** from the inside (comments);
- introduce the **software life cycle** and the goals of system design: programs that are **reliable, modifiable, understandable and efficient**.

The slide puts it plainly: **"This course is not just a programming or C++ class!"** (S3). C++ is the tool; the real skill is thinking a problem through.

> [!note] Supplementary — What the four qualities mean
> - **Reliable**: gives the right answer every time, even for unusual input.
> - **Modifiable**: easy to change when the requirements change.
> - **Understandable**: another person (or you, in three months) can read it.
> - **Efficient**: does not waste time or memory.

### 1.2 Assessment, books and topics

Assessment (S5): project and assignments 35%, mid-term exam 25%, final exam 40%. **Any plagiarism means 0 for the course.** (Always check the current semester's announcements for details.)

Books (S6): *C++ Primer Plus* (Stephen Prata) and *Absolute C++* (Walter Savitch); also *The C++ Programming Language* (Bjarne Stroustrup).

The ten topics of the semester (S7):

| # | Topic | # | Topic |
| --- | --- | --- | --- |
| 1 | Introduction | 6 | Review & mid-term exam |
| 2 | Data types, input/output | 7 | Pointers & dynamic memory allocation |
| 3 | Control flow statements | 8 | Linked lists |
| 4 | Function and struct | 9 | Stack & queue |
| 5 | Array & string | 10 | Files & review for the final exam |

## 2. What is a computer?

### 2.1 Definition and types

A **computer** is an electronic device that (S8):

1. **accepts** information and instructions from a user,
2. **manipulates** the information according to the instructions,
3. **displays** the information in some way, and
4. **stores** the information so it can be retrieved later.

> [!note] Supplementary — Input, process, output, storage
> These four verbs form a cycle you will see in every program you write: read **input**, **process** it, show the **output**, and **store** what must be kept.
>
> ```mermaid
> flowchart LR
>   I["Input<br/>(keyboard, file)"] --> P["Process<br/>(CPU follows instructions)"]
>   P --> O["Output<br/>(screen, printer)"]
>   P <--> S["Storage<br/>(memory, disk)"]
> ```

Types of computers (S9–S10): personal computers (PCs), desktop computers, notebook (laptop) computers, tablets, smartphones, mainframe computers and supercomputers.

### 2.2 Hardware and software

A **computer system** has two sides (S11):

- **Hardware**: the **physical** parts, the ones you can touch.
- **Software**: the **intangible** parts, especially the **programs**, which are lists of instructions that tell the computer how to do a task.

Two more words from the slide (S11): the design and construction of a computer's hardware is its **architecture** (or **configuration**), and the technical details of each part are its **specifications**.

> [!note] Supplementary — An analogy
> In a kitchen, the stove, pans and knives are the **hardware**; the recipe is the **software**. The same kitchen can cook many dishes by following different recipes, just as one computer runs many programs.

### 2.3 Processing hardware

Inside the case (S12):

- the **motherboard** is the main circuit board; everything connects to it;
- the **microprocessor** (the **CPU**) sits on the motherboard and is one of the most important parts: it carries out the instructions. Modern CPUs are **multi-core**, meaning several processors in one chip;
- **cards** are removable circuit boards; a **graphics card** holds a **GPU**, a processor specialised for images.

### 2.4 Input and output devices

The data and instructions you give the computer are **input**; the result of processing is **output**. Devices that do input and output are called **peripheral devices** (S13).

- **Input devices** (S14): keyboard (including ergonomic keyboards); pointing devices such as the mouse (with a scroll wheel), trackball, touch pad and pointing stick; scanner.
- **Output devices** (S15): monitors (LCD or flat panel, and the older CRT); printers (laser, inkjet and dot matrix).

> [!question]- Check yourself
> Is a touch screen an input device or an output device?
>
> **Answer.** Both: it shows output and accepts touches as input.

## 3. Data, memory and storage

### 3.1 Bits, bytes and ASCII

Inside a computer, everything is stored as **binary digits**, or **bits**: each bit is either 0 or 1 (S16). A group of **8 bits is a byte** (S16). Bigger amounts use the units kilobyte (KB or K), megabyte (MB), gigabyte (GB) and terabyte (TB) (S16).

How can 0s and 1s store **text**? Each character gets a number, and the number is stored in binary. The standard table of numbers is **ASCII**, the American Standard Code for Information Interchange (S16). The slide's Figure 13 shows examples:

| Character | ASCII code | Binary (8 bits) |
| --- | --- | --- |
| space | 32 | `00100000` |
| `$` | 36 | `00100100` |
| `A` | 65 | `01000001` |
| `B` | 66 | `01000010` |
| `a` | 97 | `01100001` |
| `b` | 98 | `01100010` |

(Figure 13 also lists codes above 127, such as 163 and 233; those belong to older "extended" tables and differ between systems.)

> [!note] Supplementary — Reading binary
> Each position in a binary number is worth twice the one to its right: from right to left, 1, 2, 4, 8, 16, 32, 64, 128. For `01000001`, the 1s are at the positions worth 64 and 1, so the value is 64 + 1 = 65, the code of `A`.
>
> Notice two handy patterns: `B` is `A` + 1, and a lowercase letter is its uppercase letter + 32 (`a` = 65 + 32 = 97).

> [!example]- Going further — See it in C++ (you will learn this syntax in Lecture 1.3)
> A `char` in C++ is stored as its code, so you can print the number and its bits:
>
> ```cpp
> #include <bitset>
> #include <iostream>
> using namespace std;
>
> int main() {
>     char letters[] = {' ', '$', 'A', 'B', 'a', 'b'};
>     for (char c : letters) {
>         int code = c;                      // the number stored for this character
>         bitset<8> bits(code);              // the same number as 8 bits
>         cout << "'" << c << "'  " << code << "  " << bits << '\n';
>     }
>     return 0;
> }
> ```
>
> Output:
>
> ```text
> ' '  32  00100000
> '$'  36  00100100
> 'A'  65  01000001
> 'B'  66  01000010
> 'a'  97  01100001
> 'b'  98  01100010
> ```

> [!example]- Going further — Is 1 KB 1000 or 1024 bytes?
> Both are used. Memory sizes are traditionally counted in powers of two: 1 KB = $2^{10}$ = 1024 bytes, 1 MB = $2^{20}$ bytes, 1 GB = $2^{30}$ bytes. Disk makers use powers of ten: 1 TB = $10^{12}$ bytes. That is why a "1 TB" disk shows up as about 931 GB in an operating system that counts in powers of two ($10^{12} / 2^{30} \approx 931.3$).

### 3.2 Memory

**Memory** is where the computer keeps what it is working on right now. The slides list (S17–S18):

- **RAM** (random access memory): the main working memory. It is **volatile**: everything in it is lost when the power goes off. Types include SDRAM, DDR RAM, DDR2, DDR3, DDR4 (S17).
- **Cache memory** (RAM cache or CPU cache): a small, very fast memory that keeps recently used data close to the CPU (S17).
- **Virtual memory**: when RAM is full, the operating system uses part of the disk as if it were extra RAM (S17).
- **ROM** (read-only memory): holds the **BIOS**, the start-up instructions. It is **nonvolatile**: it keeps its contents without power (S18).
- **CMOS** (complementary metal oxide semiconductor) memory: **semipermanent** memory for settings such as the date and the hardware configuration (S18).

The slide's Figure 14 shows **how virtual memory works** (S17):

1. You are running a word processor that fills most of RAM, and you want to run a spreadsheet as well.
2. The operating system moves the **least-used part** of the word processor to virtual memory on the disk.
3. The spreadsheet is loaded into the RAM that was freed.
4. If that part of the word processor is needed later, it is copied back into RAM, and another little-used part is moved out to virtual memory.

> [!note] Supplementary — Why this matters to programmers
> The disk is much slower than RAM. When a computer constantly moves parts of programs between RAM and disk, it becomes slow. Programs that use memory sensibly run faster.

### 3.3 Files and storage media

Memory forgets when the power goes off; **storage** does not. Data in storage is kept in **files**. A **file** is a named collection of stored data (S19). An **executable file** contains the instructions for a task: it is a program you can run. A **data file** is created by a user, for example a document or a photo (S19).

Storage media come in three families (S20–S22):

| Family | Examples | Slide |
| --- | --- | --- |
| **Magnetic** | hard disk, tape, floppy disk | S20 |
| **Optical** | CD (CD-ROM, CD-R, CD-RW), DVD, HD-DVD, Blu-ray | S21 |
| **Flash memory** | memory cards, USB flash drives, solid state drives (SSD) | S22 |

> [!question]- Check yourself
> Your laptop loses power while you are typing an essay you never saved. Is the text lost? Which kind of memory explains why?
>
> **Answer.** Yes. Unsaved text lives only in RAM, which is **volatile**. A saved file lives in storage (the SSD or hard disk), which keeps data without power.

## 4. Communication and security

### 4.1 Data communications and the data bus

**Data communications** is the transmission of text, numbers, voice or video from one computer to another, or to a peripheral device (S23). It involves (S23):

- a **sender** and a **receiver**;
- a **channel**, the path the data travels along;
- a **protocol**, the rules both sides follow so they understand each other;
- a **device driver** (or just **driver**), software that lets the computer talk to a particular device.

Inside the computer, the path between the microprocessor, RAM and peripherals is called the **data bus** (S24).

### 4.2 Networks, telecommunications and the Internet

A **network** connects computers and peripheral devices so that people can share data and resources (S25). Each computer needs a **network interface card** (NIC). Networks range from a **LAN** (local area network, e.g. one building) and **WLAN** (wireless LAN) to a **WAN** (wide area network, spanning cities or countries); **WiMax** is a long-range wireless technology (S25).

**Telecommunications** means communicating over a long distance through a phone line or another data channel (S26). A **modem** converts between the computer's **digital** signals and the **analog** signals of a phone line; **DSL** and **ADSL** are faster technologies that use phone lines (S26).

The **Internet** is the largest network in the world, connecting millions of people (S27). Two of its best-known services are **electronic mail** and the **World Wide Web**, made of **web pages** grouped into **web sites** (S27).

### 4.3 Security threats

**Security** means the steps a computer owner takes to prevent unauthorized use of, or damage to, the computer (S28):

- **Malware** is harmful software: **viruses** (fought with **antivirus software**), **spyware** (secretly collects information) and **adware** (forces advertisements on you).
- A **firewall** blocks unwanted network traffic.
- **Phishing** tricks you, for example with a fake e-mail, into revealing passwords or card numbers; **pharming** silently redirects you to a fake web site.

## 5. Software and emerging technologies

### 5.1 System software and application software

- **System software** manages the fundamental operations of the computer (S29). It includes the **operating system** (which manages **system resources** such as memory and the CPU, and allows **multitasking**, running several programs at once), **utilities** (helper tools), and **programming languages**.
- **Application software** lets you do specific tasks: writing documents, spreadsheet calculations, managing databases (S30).

> [!question]- Check yourself
> Is the C++ compiler you will install next week system software or application software, according to slide 29?
>
> **Answer.** System software: slide 29 lists **programming languages** under system software.

### 5.2 Emerging technologies

The lecture ends with technologies changing computing now (S31): artificial intelligence and machine learning, quantum computing, blockchain, the Internet of Things, augmented and virtual reality, edge computing and Web 3.0. Within AI (S32): machine learning and deep learning, Transformers and large language models (LLMs), intelligent agents growing into **agentic AI**, physical AI and robotics, and AGI (artificial general intelligence).

## Exam focus

> [!tip] What a paper exam is likely to ask
> - **Definitions in one sentence**: computer, hardware, software, architecture, specifications (S8, S11).
> - **Memory types**: which are volatile (RAM, cache) and which are not (ROM, CMOS); what virtual memory is and the four steps of Figure 14 (S17–S18).
> - **Units and codes**: bit, byte, KB/MB/GB/TB; the ASCII codes of space, `A`, `a` and how to read 8-bit binary (S16).
> - **Storage families**: magnetic, optical, flash, with examples (S20–S22).
> - **System vs application software**, with examples (S29–S30).
> - **Communication terms**: sender, receiver, channel, protocol, driver, data bus; LAN vs WAN (S23–S25).

## Common misconceptions and important distinctions

- **"Computer science = learning C++."** The course is about problem solving and algorithm design; C++ is the language used to express them (S3).
- **Memory vs. storage.** RAM is fast but forgets everything without power; storage (disk, SSD, flash) keeps files permanently (S17, S19).
- **Virtual memory is not extra RAM.** It is disk space used as a slow stand-in when RAM is full (S17).
- **ROM vs. RAM.** ROM keeps its contents without power (nonvolatile) and holds start-up code; RAM is volatile working memory (S17–S18).
- **Bit vs. byte.** A bit is one 0 or 1; a byte is 8 bits (S16).

## Summary

| Idea | In one sentence | Slides |
| --- | --- | --- |
| Course goal | problem solving and algorithm design, expressed in C++ | S2–S4 |
| Computer | accepts, manipulates, displays and stores information | S8 |
| Hardware / software | physical parts / programs (lists of instructions) | S11 |
| CPU | the microprocessor on the motherboard that runs instructions | S12 |
| Peripherals | input and output devices | S13–S15 |
| Bit, byte, ASCII | 0/1; 8 bits; a number for each character | S16 |
| Memory | RAM (volatile), cache, virtual memory, ROM, CMOS | S17–S18 |
| Storage | files on magnetic, optical or flash media | S19–S22 |
| Communication | sender, receiver, channel, protocol, driver; data bus; networks; Internet | S23–S27 |
| Security | malware, firewall, phishing, pharming | S28 |
| Software | system software vs. application software | S29–S30 |

## Key terms

| Term | Meaning in plain words |
| --- | --- |
| **algorithm** | a step-by-step method for solving a problem |
| **hardware** | the physical parts of a computer |
| **software** | programs: lists of instructions for the computer |
| **CPU / microprocessor** | the chip that carries out instructions |
| **peripheral device** | a device for input or output (keyboard, monitor, printer, …) |
| **bit** | a binary digit, 0 or 1 |
| **byte** | 8 bits |
| **ASCII** | a standard table giving each character a number |
| **RAM** | main working memory; volatile |
| **volatile** | loses its contents when the power is off |
| **ROM** | read-only, nonvolatile memory holding start-up code (BIOS) |
| **virtual memory** | disk space used as extra memory when RAM is full |
| **file** | a named collection of stored data |
| **protocol** | the rules two communicating devices follow |
| **operating system** | the system software that manages the computer's resources |

## Review questions

1. Why does slide 3 insist that Programming & Algorithmic Thinking is "not just a programming or C++ class"? Name the four qualities of good programs from slide 4.
2. Define hardware, software, architecture and specifications (slide 11).
3. Give the ASCII code and the 8-bit binary form of space, `A` and `a`. How many bits are in 4 bytes?
4. Which of RAM, cache, virtual memory, ROM and CMOS are volatile? What is each used for?
5. Explain the four steps of Figure 14 (virtual memory).
6. Name the three families of storage media, with two examples each.
7. What four things does data communication involve (slide 23)? What is the data bus?
8. What is the difference between malware and phishing? Which two defences do the slides name?
9. How do system software and application software differ? Give examples of each.

> [!question]- Short answers
> 1. The course is about problem solving, algorithm design, programming style, documentation and the software life cycle; C++ is only the tool (S3). Programs should be **reliable, modifiable, understandable and efficient** (S4).
> 2. Hardware: the physical components. Software: the intangible components, especially programs. Architecture (configuration): the design and construction of the hardware. Specifications: the technical details of each component (S11).
> 3. Space 32 `00100000`; `A` 65 `01000001`; `a` 97 `01100001` (S16). 4 bytes = 4 × 8 = 32 bits.
> 4. RAM is volatile (and so is the cache); ROM and CMOS keep their contents. RAM is the working memory, cache speeds up the CPU's access to data, virtual memory extends RAM with disk space, ROM holds the BIOS, CMOS holds settings (S17–S18).
> 5. A word processor fills RAM and you open a spreadsheet; the OS moves the least-used part of the word processor to disk; the spreadsheet is loaded into the freed RAM; if that part is needed again, it is copied back and another little-used part is moved out (S17).
> 6. Magnetic: hard disk, tape, floppy disk. Optical: CD, DVD, HD-DVD, Blu-ray. Flash: memory cards, USB flash drives, SSDs (S20–S22).
> 7. Sender and receiver, channel, protocol, device driver (S23). The data bus is the path between the microprocessor, RAM and peripherals (S24).
> 8. Malware is harmful software running on your computer (viruses, spyware, adware); phishing tricks a person into giving away information. Defences: antivirus software and a firewall (S28).
> 9. System software runs the computer itself (operating system, utilities, programming languages); application software does a user's task (documents, spreadsheets, databases) (S29–S30).

## References

- Lecture slides: `Programming: weekly slides 1 (local source)` (*Week 1: Introduction*, slides 1–32), Programming & Algorithmic Thinking Introduction to Computer Science (course material, not published).
- Programming & Algorithmic Thinking syllabus: `Programming & Algorithmic Thinking syllabus (local source)`, §5 teaching plan and §7 textbooks.
- Textbooks listed on slide 6: Stephen Prata, *C++ Primer Plus* (SAMS); Walter Savitch, *Absolute C++* (Addison-Wesley); Bjarne Stroustrup, *The C++ Programming Language*.

Next: [[Library/programming-and-algorithms/programming-concepts-and-data-representation|Lecture 1.2]] · Course: [[Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
