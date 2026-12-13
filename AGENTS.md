# Instructions for agents

Digital Brain is kyoobsidian's independent bilingual knowledge library and Blog, built with Quartz **5.5.0**, YAML configuration and Node **24.22.2**. Read README.md, docs/runbook.md and docs/publication.md before structural or publication changes. Preserve the upstream MIT license, theme, language support and pinned dependencies. Do not use Quartz 4 TypeScript configuration examples.

## Scope and organization

Use `content/Library/<subject-slug>/index.md` for subject overviews and descriptive article filenames below them. `content/vi/` mirrors English paths. Blog posts belong in `Blog/YYYY-MM-DD-Title.md`. Do not organize public content by institutions, course codes, academic terms or cohorts. Do not create empty subtopic pages or claim coverage that does not exist. Preserve meaningful prerequisite order.

The graph remains disabled; do not expand it, add a backend, mastery tracking, AI search, schedules or unnecessary dependencies. Do not redesign the site for an editorial task.

## Sources and academic integrity

Write around underlying concepts, not a source's slide-by-slide structure. Distinguish your reasoning, original synthetic examples and adapted material. Cite genuine public textbooks, papers, official documentation and open educational resources precisely. Never fabricate citations, permission, authorship, verification or qualifications. AI output is a draft, not an authoritative source.

Do not relabel lecture-derived material as independent, remove legitimate credit to hide its provenance, or assume paraphrasing resolves copyright. If source permission or attribution is not established, retain truthful pending metadata and report the concern. Do not automatically hide an existing article. The owner explicitly requested restoration of all earlier notes on 2026-12-12; only hide articles when the owner requests it, using publish: false. Do not publish examination content, confidential assignments, project solutions or personal information. A public repository exposes source files even if they are not deployed. Original documents, private filenames, permission evidence and internal mappings stay outside Git or under ignored `private/`; never stage that folder.

The immutable local snapshot and review register for the identity migration are under `private/refactor-2026-12-12/`. Do not overwrite them. They preserve original notes and citations; removal from the public working tree is not deletion from Git history. Do not rewrite history without explicit approval.

## Educational writing

A beginner should follow the motivation, definition, mechanism and smallest useful example before optional depth. Open with why the topic matters, a roadmap and prerequisites. Define terms at first use. Include a step-by-step trace or diagram where useful, misconceptions, a Summary table, Key terms and review questions with collapsed answers. Distinguish supplementary interpretations from cited claims. Avoid filler and unnecessary proofs beyond the subject.

Run complete code examples and recompute stated numbers. Python blocks may end with `# ...` comments recording real expected output. Compile C++ examples with `g++ -std=c++17 -Wall -Wextra -fsanitize=address,undefined`. Do not display raw addresses as stable output. Technical checks do not set `review_status: reviewed`; only the author does that. Blog posts express the author's words and experiences: proofread, translate or format, but do not invent opinions.

## Writing from slides

For lessons based on textbooks, slides or both, use the [English lecture template](templates/en/lecture.md) and its [Vietnamese counterpart](templates/vi/lecture.md). Write one self-contained bilingual lesson per distinct topic unless the owner requests a summary. Revise existing lessons in place, preserving paths, IDs, attribution and publication decisions. Keep separate project theory notes distinct.

### Select theory and practice sources independently

Follow the owner's latest instructions for each subject, batch, lesson or section. A more specific request overrides the corresponding choice only. For example, “use lab examples” changes practice and leaves the theory source unchanged. Apply both choices throughout the lesson and its review material.

| Theory source | How to teach the entire lesson |
| --- | --- |
| Textbook | Read the requested edition and relevant chapters. Reconstruct the definitions, assumptions, reasoning and worked examples in your own words. Use any supplied slides as a scope and navigation guide. |
| Slides | Teach from the actual deck, including diagrams, notation and worked examples. Explain intermediate steps and limits in full. Identify any supplementary reasoning. |
| Textbook and slides | Map each slide topic to the assigned reading. Integrate the deck's framing with the book's explanations, derivations and examples. Explain differences in assumptions or notation and credit each contribution. |

| Practice source | How to choose examples |
| --- | --- |
| Textbook | Read the selected worked example or permitted exercise. Cite its edition and section, page or example number. Preserve the problem, method and key assumptions in the adaptation. |
| Lab | Inspect the relevant handout, schema, data and demo code. Use the lab's task, terminology and environment. Cite a descriptive title and page or section. Explain any reduced dataset, dialect change or simulation and state what was actually tested. |

When a choice is unspecified, retain the established choice for that subject or lesson. With no prior guidance, use the assigned textbook for theory with slides as a topic index, or use the supplied slides if they are the only theory source. Prefer a relevant supplied lab for practice, otherwise a textbook example. Do not carry one subject's choices into another.

### Research before drafting

1. Inspect the selected materials. Map each major question privately to the relevant slide pages, book sections and practice examples. Read the passages, captions, derivations, examples and limitations themselves. A citation or contents page only locates the material.
2. If requested material is missing, identify the precise gap and continue with supported work. Ask for the missing material or permission to substitute if necessary. Never silently change sources, invent examples presented as source material or imply that an unavailable source was read.
3. Write in prerequisite order. Cite each theory section and practice example nearby with verified locations. Use slide ranges only where a deck is relevant. Include only consulted sources in frontmatter and References, with matching credits in EN and VI. Preserve truthful provenance, private paths and the academic integrity rules above.
4. On revision, check every section, diagram, dataset, code block, summary, exercise and solution against the selected sources. Replace conflicting examples throughout, including in the overview and study review. Adding an introduction or moving an unwanted example to a supplement is insufficient.

### Teaching depth

Use the expanded Database Systems lessons as the standard for theory. For example, a normalization lesson should explain why the shared attributes control reconstruction, trace a chase table and exhibit a decomposition that loses dependency preservation. A query optimization lesson should derive the cost from buffer allocation and show exactly when changing the input size reverses the plan choice. For qualitative subjects, explain causal mechanisms, evidence, competing interpretations and the conditions under which the conclusion changes.

Use [CNN](content/Library/artificial-intelligence/convolutional-neural-networks.md) for a calculation sequence, [GNN](content/Library/artificial-intelligence/graph-neural-networks.md) for a running example and [Reinforcement Learning](content/Library/artificial-intelligence/reinforcement-learning.md) for derivations and experiment interpretation.

1. Open with a source and scope callout, page convention, reading order, motivating problem, numbered roadmap and linked prerequisites. Organize numbered sections around the questions a student needs to answer. Adapt their number to the material.
2. Teach each core idea in visible prose. Explain the need, define the objects and assumptions, derive the rule or justify the mechanism, and explain why it works and where it fails. Distinguish source claims from supplementary reasoning. Keep essential arguments readable with all answers collapsed.
3. Develop a small example from the selected theory material through the explanation. Connect it explicitly to the selected practice example. Label any original variations. For each major mechanism show intermediate states or calculations, interpret the result and ask a local check question with a collapsed worked answer. Define symbols, dimensions, indexing and units as applicable. Explain why each important step follows. Test a changed assumption or edge case. For qualitative topics, trace a decision and compare alternatives in a concrete case.
4. Redraw useful diagrams in Mermaid or tables. Explain how to read them. For computational topics include runnable code with verified output tied to a hand calculation. For experiments explain setup, metrics, comparisons, limitations and what the results support. Clearly flag errors versus notation differences and justify corrections with a reputable reference or reproducible calculation.
5. Close with common misconceptions, a summary table, a key terms table, mixed review questions (normally ten for a full lecture), numbered collapsed solutions, references and working navigation. Use original exercises covering recall, application, debugging and transfer. Remove template prompts and unused optional sections.
6. Give both languages equal depth. Update the subject overview, worked-example list, adjacent navigation and existing study review in both languages where relevant. Include a worked review problem aligned with the chosen practice source. Link only published destinations. Check the rendered math, diagrams, tables, code, expandable answers, links and mobile layout on both versions, in addition to the checks below.
7. Before marking a lesson complete, compare both versions with the private topic map. Read the theory without consulting external materials, practice sections, summaries, glossaries or quizzes. A student should be able to reconstruct the reasoning, justify the assumptions and predict a new case. Repair any section that only names a result or lists steps. Judge depth by that test, independent of word count.

## Metadata and languages

Required: `title`, stable `note_id`, `lang`, `type` (`home|index|page|subject|article|post`), `content_status` (`complete|draft|stub`), `review_status` (`unreviewed|reviewed`), boolean `publish`, `source_type`, `copyright_review`, `visibility`. A page marked copyright_review: cleared needs a meaningful `rights_basis`; do not invent one for a pending note. See docs/publication.md for exact semantics. Subject and article pages add `subject`; posts add `description` and `created`. A stub starts with a visible warning; an existing owner-published stub remains visible.

English is canonical; Vietnamese is natural explanatory prose with standard English technical terms. Paired notes share metadata, math, code (English comments), diagrams, references and heading structure. Links are absolute-in-vault wikilinks: `[[Library/artificial-intelligence/index|Artificial Intelligence]]` and the corresponding `vi/` target. Do not use old aliases or redirects.

Update English first. After checking the translation, run `npm run i18n -- sync vi/<path>.md`. If it is not updated, run `npm run i18n -- mark-outdated`. Missing translations use the existing explicit English fallback. Do not sync merely to silence validation.

## Publication and checks

Publication is controlled by the explicit boolean `publish`. Completeness, author review and copyright review are informational and must not trigger automatic withholding. Preserve pending/unreviewed/draft/stub metadata honestly; never relabel a restored note as independently authored or cleared. Only set publish: false when the owner asks to hide that article. Critical privacy/credential findings fail validation/build explicitly rather than silently filtering articles. `review_status`, copyright review, indexing and publication are separate. Indexing mode B is the default; modes A/C are configured in publication.config.json. Noindex is not authentication. Preserve the gates and artifact checks.

Before finishing:

```bash
npm run validate
npm run test:site
npm run check:code
npm run verify
npm run audit:public -- --require-git  # audit the intended staged tree before a commit
```

Review the diff and report failures honestly. Preserve unrelated changes. Audit the intended staged tree. Provenance warnings are review findings, not blanket removal instructions; do not weaken credential/personal-data detectors. No commit, push, deployment, visibility change, repository creation or history rewrite without the user's explicit approval. Approval for one specific commit does not authorize later refactor publication. Do not run `quartz sync`. Never commit quartz.lock.json or private archives.
