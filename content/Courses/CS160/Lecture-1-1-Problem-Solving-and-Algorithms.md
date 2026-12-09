---
title: "Lecture 1.1 — Introduction to Computer Systems, Memory, and Storage"
note_id: cs160-lecture-1-1
lang: en
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "1.1"
order: 11
sources:
  - "CS160_Week1.pdf (slides 1–32)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Stephen Prata, C++ Primer Plus; Walter Savitch, Absolute C++ (listed in syllabus §7 and slide 6)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs160, introduction, hardware, software, memory, data-representation, lecture]
publish: true
---

> [!info] How to read this note
> **Source.** Lecture slides `CS160_Week1.pdf` (slides 1–32). A reference such as **(S12)** points to slide 12.
> **Original vs. supplementary.** Normal paragraphs restate the lecture content with slide references. Blocks and sections titled **Supplementary** add explanations, diagrams, and verified code for study; they are not part of the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.

## Overview

This opening lecture (`Week 1: Introduction`, **S1**) corresponds to the start of **Topic 1** in the course syllabus (§5: *"Introduction to computer science: problem solving, algorithms, programming with C++"*; mapping inferred from the deck title). Before writing C++ programs, the deck frames what CS160 expects beyond syntax and surveys the computer system stack—hardware, data representation, memory, storage media, networking, security, software layers, and emerging technologies—so you understand the machine that executes your algorithms.

**Learning objectives.** After this lecture you should be able to:

- explain CS160's problem-solving and software-engineering goals, course structure, and 10-topic roadmap;
- distinguish hardware, software, architecture/configuration, specifications, and major input/output/processing components;
- convert between bits, bytes, and larger storage units, and explain how characters are encoded in ASCII;
- differentiate RAM, cache, virtual memory, ROM, CMOS, and secondary storage technologies (magnetic, optical, flash);
- describe core data-communication concepts, data buses, network types, Internet services, and common computer security threats;
- contrast system software with application software and summarize major emerging technology and AI areas introduced in the deck.

## 1. Course Scope, Objectives, and Syllabus Roadmap

### 1.1 Course description and engineering objectives

CS160 introduces fundamental concepts of computer science: **problem solving**, **algorithm and program design**, **data types**, **control structures**, **subprograms**, **dynamic memory management**, **simple data structures**, and **files** **(S2)**.

Rather than treating programming as isolated syntax memorization, the course emphasizes **(S3–S4)**:

- introducing the fundamental concepts of computing **(S3)**;
- **problem solving**, designing **algorithms** for solutions, and translating tested algorithms into the grammar of a high-level computer language **(S3)**;
- developing a consistent programming style and a systematic method of internal program documentation **(S3)**;
- introducing the **software life cycle** and the goals of systems design—specifically **reliable**, **modifiable**, **understandable**, and **efficient** program development **(S4)**.

As slide 3 highlights directly: *"This course is not just a programming or C++ class!"* **(S3)**.

### 1.2 Assessment, references, and course topics

The deck states the course assessment weights **(S5)**:

- Project & Assignments: **35%**
- Mid-term exam: **25%**
- Final exam: **40%**
- Any plagiarism found results in **0 for the course** **(S5)**.

> [!note] Supplementary — syllabus §6 vs. slide 5
> The official syllabus (§6) gives the same 35% / 25% / 40% total split by grouping Project (15%) + Weekly Assignments (20%) = 35%, Midterm (20%) + Lab Midterm (part of midterm/lab tracking) vs. Final (Lab Final 15% + Final exam 30% = 45%). Always follow the current term's syllabus notice for exact exam breakdowns.

Primary textbooks and references listed on the slides **(S6)**:

- *C++ Primer Plus*, Stephen Prata, SAMS
- *Absolute C++*, Walter Savitch, Addison-Wesley
- Other reference: *The C++ Programming Language*, Bjarne Stroustrup

The lecture outlines 10 topics across the semester **(S7)**:

1. Introduction
2. Data types, Input/Output
3. Control flow statements
4. Function and struct
5. Array & string
6. Review & Midterm exam
7. Pointers & Dynamic memory allocation
8. Linked lists
9. Stack & Queue
10. Files & Review for the final exam

## 2. Computer Systems, Hardware, and Peripherals

### 2.1 What is a computer and types of computers

A **computer** is an electronic device that **(S8)**:

1. accepts information and instructions from a user,
2. manipulates the information according to the instructions,
3. displays the information in some way, and
4. stores the information for retrieval later.

Slide 8 includes an example desktop advertisement (*Figure 1: Computer ad*) listing concrete hardware and software specifications—such as a 2.6 GHz dual-core processor, 1 GB DDR2 SDRAM (expandable to 4 GB), 250 GB hard drive, 16x DVD+/-RW drive, operating system, 17-inch flat-panel monitor, 256 MB video card, ergonomic keyboard, optical wheel mouse, network card, and expansion slots **(S8)**.

Common **types of computers** range from personal devices to large-scale systems **(S9, Figures 2–4)**:

- Personal computers (PCs): desktop computers, notebook (laptop) computers, tablets
- Smartphones
- Mainframe computers
- Supercomputers

### 2.2 Hardware, software, architecture, and processing hardware

A **computer system** comprises both hardware and software **(S10)**:

- **Hardware** refers to the physical components of a computer **(S10)**.
- **Software** refers to the intangible components of a computer system—particularly the **programs**, or lists of instructions, that the computer needs to perform a specific task **(S10)**.
- The design and construction of a particular computer's hardware is called its **architecture** or **configuration** **(S10)**.
- The technical details about each component are called **specifications** **(S10)**.

Inside the system unit, **processing hardware** centers on **(S11, Figures 5–6)**:

- **Motherboard**: the main electronic circuit board of the computer **(S11)**.
- **Microprocessor**: one of the most important processing components on the motherboard, today commonly a **multi-core CPU** **(S11)**.
- **Cards**: removable circuit boards, such as a **graphics card** housing a **GPU** **(S11)**.

### 2.3 Input and output devices

**Input** is the data or instructions a user enters into the computer; **output** is the result of processing that input **(S12)**. **Peripheral devices** accomplish input and output functions **(S12)**.

- **Input devices** let users enter data and issue commands **(S13, Figures 7–9)**:
  - **Keyboard** (including traditional layouts with main, function, editing, and numeric keypads, as well as **ergonomic** designs in *Figure 7*).
  - **Pointing devices**: **mouse** (with scroll wheel), **trackball**, **touch pad**, and **pointing stick** (*Figures 8–9*).
  - **Scanner**.
- **Output devices** show the results of processing data **(S14–S15, Figures 10–11)**:
  - **Monitor**: **LCD / flat panel** and **CRT** (*Figure 10*).
  - **Printer**: **laser**, **inkjet**, and **dot matrix** (*Figure 11*).

> [!note] Supplementary — the input–process–output–storage cycle
> Combining slides 8, 11–12, 17, and 19 gives the classic von Neumann operational flow that every C++ console program follows (`cin` for input, CPU + RAM for processing, `cout` for output, and disk files for persistent storage):
>
> ```mermaid
> flowchart LR
>     In["Input Devices (Keyboard, Mouse, Scanner)"] -->|"Data & instructions"| CPU["Microprocessor (CPU) + RAM"]
>     CPU -->|"Store / retrieve"| Store["Storage Media (SSD, HDD, Optical, Flash)"]
>     Store -->|"Load program & data"| CPU
>     CPU -->|"Processed results"| Out["Output Devices (Monitor, Printer)"]
> ```

## 3. Data Representation: Bits, Bytes, and ASCII

Computers represent data digitally using **binary digits (bits)** **(S16)**. A series of **eight bits** is called a **byte**, and larger capacities are measured in **(S16)**:

- Kilobyte (**KB** or **K**)
- Megabyte (**MB**)
- Gigabyte (**GB**)
- Terabyte (**TB**)

Text characters are represented numerically via **ASCII** (**American Standard Code for Information Interchange**) **(S16)**. *Figure 13* on slide 16 gives sample character codes and their 8-bit binary representations **(S16)**:

| Character | Code (decimal) | Binary Number (8 bits) |
| --- | --- | --- |
| `(space)` | 32 | `00100000` |
| `$` | 36 | `00100100` |
| `A` | 65 | `01000001` |
| `B` | 66 | `01000010` |
| `a` | 97 | `01100001` |
| `b` | 98 | `01100010` |
| `?` | 129 | `10000001` |
| `£` | 163 | `10100011` |
| `®` | 217 | `11011001` |
| `é` | 233 | `11101001` |

> [!note] Supplementary — binary vs. decimal prefixes and 7-bit ASCII vs. extended codes
> Two details from textbook practice help clarify slide 16:
> 1. **KB/MB/GB/TB conventions.** In memory sizing (RAM), prefixes traditionally use powers of two:
>
> $$
> 1\text{ byte} = 8\text{ bits}, \qquad 1\text{ KiB} = 2^{10}\text{ bytes} = 1024\text{ bytes}
> $$
>
> Storage manufacturers and SI standards instead use powers of ten ($1\text{ KB} = 10^3 = 1000\text{ bytes}$, $1\text{ MB} = 10^6$, $1\text{ GB} = 10^9$, $1\text{ TB} = 10^{12}$), which is why a "1 TB" drive reports fewer GiB in an operating system.
>
> 2. **Standard ASCII vs. 8-bit extended characters.** Standard ASCII is a **7-bit** code covering `0–127` (including space `32`, `$` `36`, `A` `65`, `B` `66`, `a` `97`, `b` `98`). Codes `128–255` in *Figure 13* (such as `129`, `163`, `217`, `233`) come from legacy 8-bit extended character sets (where the exact glyph depends on the code page—for instance, `129` is unassigned in ISO-8859-1 and often displays as `?`). Modern systems use **Unicode / UTF-8**, which preserves 7-bit ASCII (`0–127`) as single bytes while encoding international scripts like Vietnamese consistently across platforms.

## 4. Memory and Storage Media

### 4.1 Primary memory, cache, virtual memory, ROM, and CMOS

Slide 17 introduces three fast-access memory concepts **(S17)**:

- **Random access memory (RAM)**: **volatile memory** (contents are lost when power is turned off), including technologies such as SDRAM, DDR RAM, DDR2, DDR3, and DDR4 **(S17)**.
- **Cache memory**: high-speed **RAM cache** or **CPU cache** **(S17)**.
- **Virtual memory**: disk space managed by the operating system to extend available RAM **(S17, Figure 14)**.

*Figure 14* (*How virtual memory works*) illustrates the four-step swapping cycle **(S17)**:

1. Your computer is running a word-processing program that occupies most of the program area in RAM, and you want to run a spreadsheet program at the same time.
2. The operating system moves the least-used segment of the word-processing program into virtual memory on disk.
3. The spreadsheet program is loaded into the RAM vacated by that least-used segment.
4. If the moved segment of the word-processing program is needed later, it is copied back from virtual memory into RAM, while another infrequently used segment is transferred out to virtual memory.

> [!note] Supplementary — virtual memory swapping workflow (Figure 14)
> ```mermaid
> flowchart TD
>     A["1. RAM mostly full (Word Processor); user launches Spreadsheet"] --> B["2. OS moves least-used Word Processor segment to virtual memory on disk"]
>     B --> C["3. OS loads Spreadsheet into freed RAM"]
>     C --> D{"4. Is moved segment needed again?"}
>     D -- "No" --> C
>     D -- "Yes" --> E["Copy segment from virtual memory back into RAM; evict another infrequent segment"]
>     E --> C
> ```
>
> Notice the practical implication for programming: RAM is much faster than disk, so keeping active working sets inside RAM (and CPU cache) avoids expensive disk swapping.

Slide 18 covers firmware and configuration memory **(S18)**:

- **Read-only memory (ROM)**: **nonvolatile memory** that retains contents without power and stores firmware such as the **BIOS** **(S18)**.
- **CMOS** (**Complementary metal oxide semiconductor memory**): **semipermanent memory** used to retain hardware configuration data (e.g., via a small motherboard battery) **(S18)**.

### 4.2 Files and secondary storage media

A **computer file** is a named collection of stored data **(S19)**:

- An **executable file** contains the instructions that tell a computer how to perform a specific task **(S19)**.
- A **data file** is created by a user **(S19)**.

As shown in *Figure 15* (*Storage devices and RAM*), a storage device receives information from RAM and writes (**stores**) it onto the storage medium, and reads (**retrieves**) stored data back into RAM **(S19)**.

The lecture categorizes storage media into three physical types **(S20–S22)**:

| Storage category | Examples from slides | Physical mechanism (*Figures 16–19*) | Slide |
| --- | --- | --- | --- |
| **Magnetic media** | Hard disk, tape, floppy disk | Read-write head magnetizes particles on a magnetic surface; reversing polarity encodes bit patterns | **(S20)** |
| **Optical storage** | CD, CD-ROM, CD-R, CD-RW, DVD, HD-DVD, Blu-ray (*Blueray* on slide) | Laser reads dark pits (non-reflective) vs. reflective lands on the disc surface | **(S21)** |
| **Flash memory** | Memory cards, USB flash storage device, Solid state drive (SSD) | Solid-state non-volatile electronic storage (no spinning platters or laser head) | **(S22)** |

## 5. Data Communications, Buses, Networks, and the Internet

### 5.1 Data communications and the data bus

**Data communications** is the transmission of text, numeric, voice, or video data from one computer to another or to a peripheral device **(S23)**. Key elements are **(S23)**:

- **Sender and receiver**
- **Channel**
- **Protocol**
- **Device driver (driver)**

Inside the computer, the **data bus** is the communication path between the **microprocessor**, **RAM**, and **peripherals** **(S24)**. *Figure 21* and the accompanying port diagram show external connectors and expansion ports such as **USB**, power, mouse/keyboard, audio, monitor, speaker/microphone, IEEE 1394, network, and phone-line ports **(S24)**.

### 5.2 Networks, telecommunications, and the Internet

A **network** connects a computer to other computers and peripheral devices, enabling users to share data and resources **(S25, Figure 22)**:

- Requires a **Network interface card (NIC)** **(S25)**.
- Categories listed: **LAN** (Local Area Network), **WAN** (Wide Area Network), **WLAN** (Wireless LAN), and **WiMax** **(S25)**.
- *Figure 22* depicts a typical network configuration linking workstations (including a local workstation), a **server**, and a shared **printer** **(S25)**.

**Telecommunications** means communicating over a comparatively long distance using a phone line or another data conduit **(S26)**, involving:

- **Modem** (converting between **digital** and **analog signals**) **(S26)**
- **DSL** and **ADSL** **(S26)**

**The Internet** is the largest network in the world, connecting millions of people **(S27)**, supporting services such as:

- **Electronic mail** (email) **(S27)**
- **World Wide Web** (WWW): **web pages** organized into **web sites** (*Figure 23*) **(S27)**

## 6. Computer Security Threats and Defenses

**Security** refers to the steps a computer owner takes to prevent unauthorized use of or damage to the computer **(S28, Figure 24)**:

- **Malware**: malicious software including **(S28)**:
  - **Viruses** (mitigated with **antivirus software**, illustrated by a completed scan in *Figure 24*)
  - **Spyware**
  - **Adware**
- **Firewall**: network barrier filtering unauthorized traffic **(S28)**.
- **Phishing** and **pharming**: social-engineering and traffic-redirection attacks aimed at stealing sensitive information **(S28)**.

## 7. System Software, Application Software, and Emerging Technologies

### 7.1 System software vs. application software

Software divides into two broad layers **(S29–S30)**:

- **System software** manages the fundamental operations of the computer **(S29, Figure 26)**:
  - **Operating system (OS)**: manages **system resources** and supports **multitasking** **(S29)**.
  - **Utilities** **(S29)**.
  - **Programming languages** **(S29)**.
- **Application software** enables users to perform specific tasks such as **document production**, **spreadsheet calculations**, and **database management** **(S30, Figure 27)**.

### 7.2 Emerging technologies and artificial intelligence

The final two slides survey modern computing trends beyond introductory systems **(S31–S32)**:

- **Emerging technologies** **(S31)**: Artificial intelligence & machine learning, Quantum computing, Blockchain, Internet of Things (IoT), Augmented Reality & Virtual Reality (AR/VR), Edge computing, and Web 3.0.
- **Artificial intelligence** **(S32)**: Machine learning and Deep learning, Transformer and Large Language Models (LLM), Intelligent agents evolving toward **Agentic AI**, Physical AI & robotics, and Artificial General Intelligence (AGI).

## 8. Supplementary — C++ and Python Verification of Data Representation and Virtual Memory

Because CS160 builds toward C++ programming, the following verified C++17 program prints the byte and bit sizes of `char` and `int` on a 64-bit Linux host and verifies the 8-bit binary ASCII patterns from *Figure 13* **(S16)**:

```cpp
#include <bitset>
#include <iostream>

int main() {
    char samples[] = {' ', '$', 'A', 'B', 'a', 'b'};
    std::cout << "sizeof(char) = " << sizeof(char) << " byte (" << sizeof(char) * 8 << " bits)\n";
    std::cout << "sizeof(int)  = " << sizeof(int) << " bytes (" << sizeof(int) * 8 << " bits)\n";
    for (char c : samples) {
        unsigned int code = static_cast<unsigned char>(c);
        std::cout << "'" << c << "' -> ASCII " << code
                  << " -> binary " << std::bitset<8>(code) << "\n";
    }
    return 0;
}
```

Compiled and executed with `g++ -std=c++17`, its output is:

```text
sizeof(char) = 1 byte (8 bits)
sizeof(int)  = 4 bytes (32 bits)
' ' -> ASCII 32 -> binary 00100000
'$' -> ASCII 36 -> binary 00100100
'A' -> ASCII 65 -> binary 01000001
'B' -> ASCII 66 -> binary 01000010
'a' -> ASCII 97 -> binary 01100001
'b' -> ASCII 98 -> binary 01100010
```

Notice how `'a'` (`01100001` = 97) differs from `'A'` (`01000001` = 65) by exactly one bit (value $32 = 2^5$).

This runnable standard-library Python script checks the standard ASCII rows of *Figure 13* **(S16)**, prints binary byte-unit conversions, and simulates the 4-step least-used-segment virtual memory swap from *Figure 14* **(S17)**:

```python
from collections import OrderedDict

# 1. Verify Figure 13 standard ASCII entries (decimal code and 8-bit binary)
fig13_samples = [" ", "$", "A", "B", "a", "b"]
for ch in fig13_samples:
    code = ord(ch)
    label = "(space)" if ch == " " else ch
    print(f"{label:7s} -> {code:3d} -> {code:08b}")

# 2. Byte unit conversions (binary 1024-based)
print(f"1 KiB = {1024} bytes | 1 MiB = {1024 ** 2} bytes | 1 GiB = {1024 ** 3} bytes")

# 3. Simulate Figure 14 virtual memory segment swapping (LRU replacement, RAM capacity = 2)
def access_segment(ram, disk, segment, capacity=2):
    if segment in ram:
        ram.move_to_end(segment)
        return f"hit {segment}"
    action = f"load {segment}"
    if segment in disk:
        disk.remove(segment)
        action = f"swap-in {segment}"
    if len(ram) >= capacity:
        evicted, _ = ram.popitem(last=False)  # least-used segment moves to virtual memory
        disk.append(evicted)
        action += f" (evict {evicted} -> disk)"
    ram[segment] = True
    return action

ram, disk = OrderedDict(), []
for seg in ["WordProc_Core", "WordProc_Spell", "Spreadsheet", "WordProc_Core"]:
    event = access_segment(ram, disk, seg)
    print(f"{event} | RAM={list(ram.keys())} | Disk={disk}")
# (space) ->  32 -> 00100000
# $       ->  36 -> 00100100
# A       ->  65 -> 01000001
# B       ->  66 -> 01000010
# a       ->  97 -> 01100001
# b       ->  98 -> 01100010
# 1 KiB = 1024 bytes | 1 MiB = 1048576 bytes | 1 GiB = 1073741824 bytes
# load WordProc_Core | RAM=['WordProc_Core'] | Disk=[]
# load WordProc_Spell | RAM=['WordProc_Core', 'WordProc_Spell'] | Disk=[]
# load Spreadsheet (evict WordProc_Core -> disk) | RAM=['WordProc_Spell', 'Spreadsheet'] | Disk=['WordProc_Core']
# swap-in WordProc_Core (evict WordProc_Spell -> disk) | RAM=['Spreadsheet', 'WordProc_Core'] | Disk=['WordProc_Spell']
```

## Common misconceptions and important distinctions

- **CS160 is not only C++ syntax.** The course emphasizes problem solving, algorithm design, software engineering qualities (reliability, modifiability, understandability, efficiency), and documentation alongside C++ grammar **(S3–S4)**.
- **Memory vs. storage (volatile vs. nonvolatile).** RAM is fast primary **volatile** memory whose contents disappear on power loss; secondary storage (HDD, SSD, optical, flash) and ROM are **nonvolatile** **(S17–S22)**.
- **Virtual memory is not extra physical RAM.** Virtual memory uses disk space managed by the OS to swap out least-used program segments when physical RAM fills up **(S17)**.
- **Executable file vs. data file.** An executable file holds machine instructions for a task, whereas a data file holds user-created data; both reside on storage until loaded into RAM for execution or editing **(S19)**.
- **7-bit ASCII vs. extended 8-bit encodings.** Standard ASCII defines codes `0–127`; codes `128–255` in *Figure 13* belong to legacy 8-bit extensions, whereas modern systems standardize on Unicode / UTF-8 **(S16)**.
- **The Internet vs. the World Wide Web.** The Internet is the global physical/logical network infrastructure; the World Wide Web (web pages and web sites) and email are services running on top of it **(S27)**.
- **System software vs. application software.** System software (OS, utilities, programming languages) manages the computer itself; application software helps users complete end-user tasks like word processing or spreadsheets **(S29–S30)**.

## Summary

- CS160 introduces problem solving, algorithms, program design, fundamental/dynamic C++ structures, and files, guided by the software life cycle and engineering design goals **(S2–S7)**.
- A computer accepts input, processes data via instructions on hardware (motherboard, multi-core CPU, GPU), outputs results, and stores data **(S8–S15)**.
- Data is represented in bits and bytes (`1 byte = 8 bits`), with characters encoded via standards such as ASCII **(S16)**.
- Primary memory includes volatile RAM, CPU/RAM cache, OS-managed virtual memory on disk, nonvolatile ROM (BIOS), and semipermanent CMOS; secondary storage spans magnetic, optical, and flash media **(S17–S22)**.
- Data communications rely on sender, receiver, channel, protocol, and device drivers; internal components communicate via the data bus, while computers interconnect over LAN/WAN/WLAN/WiMax, telecommunications links, and the Internet **(S23–S27)**.
- Security defends against malware (viruses, spyware, adware), phishing, and pharming using tools such as antivirus software and firewalls **(S28)**.
- Software spans system software and application software, while modern computing extends into emerging areas such as AI, LLMs, agentic AI, quantum computing, and IoT **(S29–S32)**.

## Review questions

1. Why does slide 3 state that CS160 is *"not just a programming or C++ class"*? List the four systems-design qualities emphasized on slide 4.
2. Distinguish **hardware**, **software**, **architecture/configuration**, and **specifications**.
3. Using *Figure 13* **(S16)**, what are the decimal ASCII codes and 8-bit binary numbers for `' '` (space), `'A'`, and `'a'`? How many bits are in 4 bytes?
4. Explain the difference between **RAM**, **cache memory**, **virtual memory**, **ROM**, and **CMOS**. Which ones are volatile?
5. Walk through the four steps of virtual memory swapping shown in *Figure 14* **(S17)**.
6. Compare **magnetic**, **optical**, and **flash** storage media in terms of physical mechanism and examples from slides 20–22.
7. List the four components/concepts of **data communications** on slide 23, and define the **data bus** **(S24)**.
8. Distinguish **malware** (viruses, spyware, adware), **phishing**, and **pharming**, and name two defenses listed on slide 28.
9. How do **system software** and **application software** differ? Give two examples of each from slides 29–30.

> [!question]- Short answers
> 1. Because CS160 focuses on problem solving, algorithm design, documentation, and the software life cycle—not merely C++ syntax. The four qualities are **reliable**, **modifiable**, **understandable**, and **efficient** program development.
> 2. **Hardware** = physical components; **software** = intangible programs/instructions; **architecture/configuration** = hardware design and construction; **specifications** = technical details of each component.
> 3. `' '` = 32 (`00100000`), `'A'` = 65 (`01000001`), `'a'` = 97 (`01100001`). 4 bytes = $4 \times 8 = 32$ bits.
> 4. **RAM** is main volatile working memory; **cache** is ultra-fast CPU/RAM buffer memory; **virtual memory** extends RAM using disk space; **ROM** is nonvolatile firmware memory (e.g., BIOS); **CMOS** is semipermanent configuration memory. Only RAM (and cache) are volatile.
> 5. (1) RAM is mostly filled by a running program (word processor) when another (spreadsheet) is launched; (2) the OS moves the least-used segment to disk virtual memory; (3) the new program loads into the freed RAM; (4) when the evicted segment is needed again, it is copied back to RAM while another infrequent segment moves to disk.
> 6. **Magnetic** (HDD, tape, floppy): aligns polarity of magnetic particles; **Optical** (CD, DVD, HD-DVD, Blu-ray): laser reads dark pits vs. reflective surface; **Flash** (memory cards, USB flash drive, SSD): solid-state electronic non-volatile memory.
> 7. **Sender and receiver**, **channel**, **protocol**, and **device driver**. The **data bus** is the internal path connecting microprocessor, RAM, and peripherals.
> 8. **Malware** is harmful software installed/running on a system (viruses, spyware, adware); **phishing** and **pharming** deceive or redirect users to steal information. Defenses listed: **antivirus software** and **firewall**.
> 9. **System software** manages core computer operations (e.g., operating systems, utilities, programming languages); **application software** performs specific user tasks (e.g., word processing/document production, spreadsheets, database management).

## References

- Lecture slides: `CS160_Week1.pdf` (slides 1–32), CS160 Introduction to Computer Science (private course material, not published).
- Course syllabus: `APCS_CS160_Course syllabus_2025.pdf`, §5 Teaching plan & §7 Resources (private).
- Textbooks listed in syllabus §7 and slide 6: Stephen Prata, *C++ Primer Plus* (SAMS); Walter Savitch, *Absolute C++* (Addison-Wesley); Bjarne Stroustrup, *The C++ Programming Language*. (Note: figures 1–27 on the slides originate from an introductory computer-concepts textbook; observation, not cited on the slides.)

Course: [[Courses/CS160/index|CS160]]
