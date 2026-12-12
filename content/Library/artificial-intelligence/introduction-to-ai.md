---
title: Lecture 0 — Introduction to Artificial Intelligence
note_id: artificial-intelligence-introduction-to-ai
lang: en
type: article
order: 10
sources:
  - Lecture0-Introduction To AI (local teaching source) (slides 1–38)
  - Artificial Intelligence Foundations syllabus (local source) (course syllabus, §2–5)
reading: "Russell & Norvig, Artificial Intelligence: A Modern Approach, 4th ed., Chapter 1"
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - artificial-intelligence
  - introduction
  - lecture
publish: true
subject: artificial-intelligence
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] How to read this note
> **Source.** Lecture slides `Lecture0-Introduction To AI (local teaching source)`. **(S12)** = slide 12. Several slides are video demonstrations (S4, S9, S30–S33); they are only named here.
> **Original vs. supplementary.** Normal paragraphs restate the lecture with slide references. Blocks titled **Supplementary** add explanations that are not on the slides.
> **Review status.** Generated from the slides and not yet reviewed by the note owner.
> **Exam focus.** The **Exam focus** section near the end lists what an exam is likely to ask and which ideas are easy to confuse.

## Why this lecture matters

"Artificial intelligence" means different things to different people: a chatbot that talks like a person, a program that proves theorems, a robot that drives a car. Before studying any algorithm, this lecture fixes what the course means by AI. It compares four views of AI (thinking or acting, like a human or rationally), explains the Turing test and why it is not the course's goal, and adopts the view that organizes all of Artificial Intelligence Foundations: AI as the study of **rational agents**, programs that perceive their environment and choose the action with the best expected outcome. It also shows which older disciplines AI builds on, how the field developed, and the three parts of the course: search, knowledge and reasoning, and machine learning.

The first week of Artificial Intelligence Foundations (syllabus §5, "Introduction to AI", outcomes G1.1–G1.2) answers four questions (S2): what is AI, which fields it builds on, how it developed, and what the course will cover. Its central idea — **AI as the study of rational agents** — organizes the whole course (syllabus §2).

**Learning objectives.** After this lecture you should be able to:

- distinguish the four views of AI (thinking/acting × humanly/rationally) and give a representative definition and method for each;
- explain the Turing test and its limitations;
- define an agent and a rational agent, and distinguish reflex and intelligent actions;
- name the disciplines that contributed to AI and the main periods of its history;
- outline the three parts of Artificial Intelligence Foundations.

**Roadmap.**

1. What AI is: motivation, the four views, the Turing test, cognitive modelling, laws of thought, rational agents, pros and cons (§1).
2. The disciplines AI builds on (§2).
3. A short history of AI (§3).
4. What Artificial Intelligence Foundations covers (§4).

**Before you start:** no earlier lecture is needed. Basic programming and some probability help later in the course.

## 1. What is AI?

### 1.1 Motivation

The lecture opens with examples of current capabilities: telling a real photograph from an AI-generated one (S3) and an AI-generated video (S4).

**Intelligence** includes the capacity for logic, understanding, learning, reasoning, creativity and problem solving. **Artificial intelligence** attempts not just to *understand* but also to **build** intelligent entities (S6).

AI is one of the newest fields of science and engineering; work started in earnest after World War II, and the term "AI" was introduced at a **conference at Dartmouth College in 1956** (S7). The slide pictures five pioneers: John McCarthy (1927–2011), Marvin Minsky (1927–2016), Allen Newell (1927–1992), Arthur Samuel (1901–1990) and Herbert Simon (1916–2001) (S7).

**Goals** (S8): build entities that simulate humans in

- **thinking** — learning, planning and refining knowledge;
- **perception** — seeing, hearing, feeling;
- **communication** in natural languages;
- **manipulation** and moving objects (S9 shows the Atlas humanoid robot).

### 1.2 Four views of AI

Definitions of AI differ along two dimensions (S10–S11): whether they concern **thought processes and reasoning** or **behavior**, and whether success is measured against **human** performance or against **rationality** (an ideal standard).

| | Human performance | Rationality |
| --- | --- | --- |
| **Thought** | *Thinking humanly* — "The exciting new effort to make computers think … machines with minds, in the full and literal sense" (Haugeland, 1985); "[the automation of] activities that we associate with human thinking, … decision-making, problem solving, learning" (Bellman, 1978) | *Thinking rationally* — "The study of mental faculties through the use of computational models" (Charniak and McDermott, 1985); "The study of the computations that make it possible to perceive, reason, and act" (Winston, 1992) |
| **Behavior** | *Acting humanly* — "The art of creating machines that perform functions that require intelligence when performed by people" (Kurzweil, 1990); "The study of how to make computers do things at which, at the moment, people are better" (Rich and Knight, 1991) | *Acting rationally* — "Computational Intelligence is the study of the design of intelligent agents" (Poole et al., 1998); "AI … is concerned with intelligent behavior in artifacts" (Nilsson, 1998) |

(Definitions as quoted on S10. The slide prints "Hellman, 1978"; the textbook attributes this quotation to Bellman, 1978.)

### 1.3 Acting humanly: the Turing test

**Turing test** (Alan Turing, 1950) (S12): a computer passes if a human interrogator, after posing written questions, cannot tell whether the responses come from a person or a computer.

Limitations (S13–S14):

- the test checks whether the computer behaves **like a human**, not whether it behaves **intelligently** — human behavior includes unintelligent behavior, and there is intelligent behavior that humans do not show; the Turing test sits only in the overlap (S13);
- AI researchers have devoted little effort to passing it: it is more important to study the **underlying principles** of intelligence than to duplicate an exemplar (S14).

> [!note] Supplementary — the aeroplane analogy
> The textbook compares this with flight: aeronautical engineering succeeded by studying aerodynamics, not by building machines that fly so exactly like pigeons that they fool other pigeons. In the same way, AI studies principles of intelligence rather than imitation.

### 1.4 Thinking humanly: cognitive modelling

- **General Problem Solver** (Newell and Simon, 1961) (S15): a systematic, iterative process that breaks problems into smaller goals and uses heuristics to move closer to a solution. The authors **compared the trace of its reasoning steps with those of human subjects** — the aim was to think *like* humans, not just to get the right answer.
- **Cognitive science** (S16): an interdisciplinary study of the mind and intelligent systems — how information is acquired, processed and used.

### 1.5 Thinking rationally: the "laws of thought"

"Right thinking" means irrefutable reasoning processes (S17). Aristotle's **syllogisms** gave argument patterns that always yield correct conclusions from correct premises:

| Natural language | Logic |
| --- | --- |
| All men are mortal. | $\forall x\ \text{man}(x) \Rightarrow \text{mortal}(x)$ |
| Socrates is a man. | $\text{man}(\text{Socrates})$ |
| Therefore, Socrates is mortal. | $\text{mortal}(\text{Socrates})$ |

Obstacles (S17): not all intelligence is mediated by logical behavior, and solving a problem "in principle" is different from solving it in practice. (Logic-based reasoning is Part II of the course.)

### 1.6 Acting rationally: the rational agent approach

Rational behavior means **doing the right thing** — what is expected to maximize goal achievement given the available information (S18). An **agent** is something that perceives and then acts; abstractly it is a function from percepts to actions (S18):

$$
f: \mathcal{P} \rightarrow \mathcal{A}
$$

A **rational agent** acts to achieve the **best outcome** or, under uncertainty, the **best expected outcome** (S18). This view includes thinking and inference as part of being rational, but also more — e.g. actions without thinking, such as reflexes (S18).

**Reflex vs. intelligent actions** (S19): a behavior is either a reflex action or an intelligent one. A reflex can be rational or not (a man withdrawing his fingers from a hot stove is a rational reflex); an intelligent action, such as two people crossing the street at a crosswalk, is usually rational and is usually obtained through **learning** (S19).

Why the course adopts this view (S20):

- it is **more general** than the "laws of thought" approach — correct inference is only part of rationality, and sometimes there is no provably correct thing to do, yet something must be done;
- it is **more amenable to scientific development** than approaches based on human behavior or thought.

> [!note] Supplementary — percepts or percept sequences
> In the textbook the agent function maps the whole **percept sequence** to an action, $f: \mathcal{P}^* \rightarrow \mathcal{A}$, because a rational choice can depend on everything perceived so far (e.g. a vacuum agent should remember which squares it already cleaned). The slide writes the simpler $f: \mathcal{P} \rightarrow \mathcal{A}$.

### 1.7 Pros and cons of AI

(S21)

| Pros | Cons |
| --- | --- |
| More powerful and more useful computers | Increased costs |
| New and improved interfaces | Software development is difficult — slow and expensive |
| Solving new problems | Few experienced programmers |
| Better handling of information; relief from information overload | |
| Conversion of information into knowledge | |

> [!question]- Check yourself — four views and rational agents
> - Fill the 2 × 2 table of views. *Thinking humanly (cognitive modelling), thinking rationally (laws of thought), acting humanly (Turing test), acting rationally (rational agents) (S10–S11).*
> - Why is passing the Turing test not the same as being intelligent? *It measures human-likeness, including human mistakes; some intelligent behaviour is not human-like (S12–S14).*
> - What is a rational agent? *An agent that acts to achieve the best outcome or, under uncertainty, the best expected outcome (S18).*
> - Can a reflex be rational? *Yes: pulling a hand back from a hot stove is a rational reflex, done without reasoning (S19).*

## 2. Foundations of AI

AI draws on many disciplines (S23–S25):

| Field | Contribution (S24) |
| --- | --- |
| Philosophy | Logic, methods of reasoning, mind as a physical system, foundations of learning, language, rationality |
| Mathematics | Formal representation and proof, algorithms, computation, (un)decidability, (in)tractability, probability |
| Economics | Utility, decision theory, rational economic agents |
| Neuroscience | Neurons as information-processing units |
| Psychology / cognitive science | How people behave, perceive, process information and represent knowledge |
| Computer engineering | Building fast computers |
| Control theory (and cybernetics) | Designing systems that maximize an objective function over time |
| Linguistics | Knowledge representation, grammar |

> [!tip] Supplementary — where these reappear in Artificial Intelligence Foundations
> Philosophy and mathematics → logic and inference (Part II); probability → Bayesian networks; economics → utilities and expected outcomes (rational agents, adversarial search); neuroscience → neural networks (Part III); control theory → optimizing an objective (local search, learning).

## 3. A brief history of AI

(S27–S28)

| Period | Developments |
| --- | --- |
| 1940–1950: early days | 1943 McCulloch & Pitts: Boolean circuit model of the brain; 1950 Turing, "Computing Machinery and Intelligence" |
| 1950–1970: excitement — "Look, Ma, no hands!" | 1950s early programs: Samuel's checkers program, Newell & Simon's Logic Theorist, Gelernter's Geometry Engine; 1956 Dartmouth meeting adopts the name "Artificial Intelligence"; 1965 Robinson's complete algorithm for logical reasoning |
| 1970–1990: knowledge-based approaches | 1969–79 early knowledge-based systems; 1980–88 the expert-systems industry booms; 1988–93 it busts — the "AI winter" |
| 1990–: statistical approaches | resurgence of probability and focus on uncertainty; general increase in technical depth; agents and learning systems — an "AI spring"? |
| 2000–: where are we now? | (S28 illustrates modern learning on graph-structured data) |

**Milestones** (S29–S33): Deep Blue vs. Garry Kasparov (02/1996 and 05/1997); AlphaGo vs. Lee Sedol (03/2016); the complexity of chess and Go (video, S30); OpenAI Five (S31); cashierless stores — Amazon Go (S32); Tesla's Autopilot as an automated driver (S33).

> [!note] Supplementary — what the history teaches
> The periods alternate between optimism and disappointment. Knowledge-based expert systems failed to scale because hand-written rules were brittle and expensive to maintain; the statistical turn replaced hand-crafted knowledge with probability and learning from data. Artificial Intelligence Foundations follows the same arc: search, then logic-based knowledge, then machine learning.

> [!question]- Check yourself — foundations and history
> - Name four disciplines that AI builds on. *E.g. philosophy, mathematics, economics, neuroscience (also psychology, computer engineering, control theory, linguistics) (S24).*
> - When and where was the term "AI" introduced? *At the Dartmouth conference in 1956 (S7).*

## 4. What Artificial Intelligence Foundations covers

(S35–S38, consistent with syllabus §2 and §5)

1. **Problem solving by search** (S36): search strategies for single-agent environments, adversarial search, constraint satisfaction problems — [[Library/artificial-intelligence/search-problem-formulation|Lectures 1.1]]–1.4, 2.x and 3.
2. **Knowledge and reasoning** (S37): propositional and predicate (first-order) logic; inference by forward chaining, backward chaining and resolution; uncertain knowledge and reasoning — Lecture 4.x.
3. **Machine learning** (S38): supervised, unsupervised and reinforcement learning; decision trees and fully connected neural networks — Lectures 5.x–6.x.

## Exam focus

> [!tip] What an exam is likely to ask
> - **The four views of AI** in a 2 × 2 table, with a representative idea for each (S10–S20).
> - **The Turing test**: how it works and its limitations (S12–S14).
> - **Agent and rational agent**; best outcome vs best **expected** outcome; reflex vs intelligent actions (S18–S20).
> - **Which view Artificial Intelligence Foundations takes** (acting rationally) and why.
> - **Pros and cons of AI** (S21).
> - **Foundations** of AI and the **main periods** of its history (S23–S34).
> - The **three parts** of the course (S36–S38).

## Common misconceptions and important distinctions

- **"AI = making machines human-like."** Only one of four views. Artificial Intelligence Foundations takes the **acting rationally** view.
- **Passing the Turing test ≠ being intelligent.** The test measures human-likeness, including human mistakes.
- **Rational ≠ omniscient or always successful.** A rational agent maximizes *expected* outcome given what it knows; it can still be unlucky.
- **Rational ≠ "thinks logically".** Reflexes can be rational without any reasoning; and sometimes no provably correct action exists.
- **The name dates from 1956**, but the foundations (logic, probability, neurons as computing units, the Turing test) are older.

## Summary

- AI aims to understand **and build** intelligent entities; it covers thinking, perception, communication and manipulation.
- Four views: thinking humanly (cognitive modelling, GPS), thinking rationally (laws of thought, syllogisms), acting humanly (Turing test), acting rationally (rational agents) — the view used in this course.
- An agent maps percepts to actions; a rational agent chooses the action with the best (expected) outcome.
- AI builds on philosophy, mathematics, economics, neuroscience, psychology, computer engineering, control theory and linguistics.
- History: early days (1940s), excitement (1950–70), knowledge-based systems and the AI winter (1970–90s), statistical approaches (1990–), today's learning systems.
- Artificial Intelligence Foundations has three parts: search, knowledge and reasoning, machine learning.

## Key terms

| Term | Plain meaning |
| --- | --- |
| **artificial intelligence (AI)** | the study and building of intelligent entities |
| **Turing test** | a test of whether a machine's answers can be told apart from a human's |
| **cognitive modelling** | building programs that think the way humans think |
| **laws of thought** | logic-based rules of correct reasoning (e.g. syllogisms) |
| **agent** | something that perceives its environment and acts on it |
| **percept** | what an agent senses at one moment |
| **rational agent** | an agent that chooses the action with the best expected outcome |
| **reflex action** | an immediate response without reasoning |

## Review questions

1. Place each of these in the four-view table: the Turing test, the General Problem Solver, Aristotle's syllogisms, the rational agent.
2. Why is the Turing test not a good measure of intelligence? Use the human-behavior / intelligent-behavior diagram.
3. Define an agent and a rational agent. What does "best expected outcome" add?
4. Give an example of a rational reflex action and of an intelligent action obtained through learning.
5. Give two reasons why Artificial Intelligence Foundations adopts the "acting rationally" view.
6. Which discipline contributed decision theory and utility? Which contributed the idea of neurons as information-processing units?
7. What caused the "AI winter" of the late 1980s, according to the timeline?
8. Write the syllogism about Socrates in first-order logic.

> [!question]- Short answers
> 1. Turing test: acting humanly. GPS: thinking humanly. Syllogisms: thinking rationally. Rational agent: acting rationally.
> 2. It tests whether behavior is human-like, which includes unintelligent human behavior and excludes intelligent behavior humans do not show.
> 3. An agent perceives and acts ($f: \mathcal{P} \rightarrow \mathcal{A}$). A rational agent acts to achieve the best outcome; under uncertainty it maximizes the expected outcome, since the actual outcome cannot be guaranteed.
> 4. Withdrawing a hand from a hot stove; crossing at a crosswalk.
> 5. It is more general than the laws of thought (correct inference is not all of rationality; something must be done even without a provably correct action), and it is more amenable to scientific development.
> 6. Economics; neuroscience.
> 7. The expert-systems industry boomed (1980–88) and then busted (1988–93).
> 8. $\forall x\ \text{man}(x) \Rightarrow \text{mortal}(x)$, $\text{man}(\text{Socrates}) \vdash \text{mortal}(\text{Socrates})$.

## References

- Lecture slides: `Lecture0-Introduction To AI (local teaching source)`, Artificial Intelligence Foundations Artificial Intelligence (private course material, not published).
- Artificial Intelligence Foundations syllabus: `Artificial Intelligence Foundations syllabus (local source)`, §2 and §5 (private).
- Stuart Russell and Peter Norvig, *Artificial Intelligence: A Modern Approach*, 4th ed., Pearson, 2020 — Chapter 1, "Introduction". The four-view table of slide 10 follows this textbook (observation; not stated on the slide).

Next: [[Library/artificial-intelligence/search-problem-formulation|Lecture 1.1]] · Course: [[Library/artificial-intelligence/index|Artificial Intelligence Foundations]]
