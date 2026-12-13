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

When the owner adds slides or asks for a lecture from a deck, default to a full, self-contained bilingual lesson for **each distinct topic**, including for a batch of decks. Use [the English lecture template](templates/en/lecture.md) and [its Vietnamese counterpart](templates/vi/lecture.md). A short request such as “write these slides” still calls for the full lesson unless the owner explicitly asks for a summary. Check for an existing lecture first. Extend that note in place for a revised deck, preserving its path, ID, publication decision and useful examples. Keep separate project theory notes distinct.

Match the teaching depth of [CNN](content/Library/artificial-intelligence/convolutional-neural-networks.md), [GNN](content/Library/artificial-intelligence/graph-neural-networks.md) and [Reinforcement Learning](content/Library/artificial-intelligence/reinforcement-learning.md) and their Vietnamese mirrors. Use CNN for a calculation sequence, GNN for a running example and RL for derivations and experiment interpretation. A reader should be able to work through the lesson without opening the slides. Judge depth by what the reader can explain, calculate and apply. Adapt the section count to the material.

1. Inspect the whole deck, including rendered equations, diagrams, charts, captions and acknowledgements. Map the major concepts to page ranges privately. Check what remains uncovered before finishing. Identify unreadable or missing material explicitly and never guess at it.
2. Open with a source and scope callout, page convention, reading order, motivating problem, numbered roadmap and linked prerequisites. Use numbered concept sections with precise slide references. Explain unfamiliar terms, intuition, mechanism, assumptions and limitations in dependency order. Separate supplementary work from source claims.
3. Carry a small original example through the lesson. For each major mechanism show intermediate states or calculations, interpret the result and ask a local check question with a collapsed worked answer. Define symbols, dimensions, indexing and units as applicable. Explain why each important step follows. Test a changed assumption or edge case. For qualitative topics, trace a decision and compare alternatives in a concrete case.
4. Redraw useful diagrams in Mermaid or tables. Explain how to read them. For computational topics include runnable code with verified output tied to a hand calculation. For experiments explain setup, metrics, comparisons, limitations and what the results support. Clearly flag errors versus notation differences and justify corrections with a reputable reference or reproducible calculation.
5. Close with common misconceptions, a summary table, a key terms table, mixed review questions (normally ten for a full lecture), numbered collapsed solutions, references and working navigation. Use original exercises covering recall, application, debugging and transfer. Remove template prompts and unused optional sections.
6. Give both languages equal depth. Update the subject overview, worked-example list, adjacent navigation and existing study review in both languages where relevant. Include a fresh practice problem with a solution in the review. Link only published destinations. Check the rendered math, diagrams, tables, code, expandable answers, links and mobile layout on both versions, in addition to the checks below.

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
