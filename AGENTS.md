# Instructions for agents

The owner's personal site (name: `pageTitle` in `quartz.config.yaml`): bilingual (English
primary, Vietnamese secondary) **lecture notes** for university courses plus the owner's
**Blog** (personal posts), built with **Quartz 5.5.0** on Node 24.22.2 (`.node-version`). Read README.md and
docs/ before structural changes. Configuration is `quartz.config.yaml` (YAML, extends the
default); never use Quartz 4 TypeScript configuration examples. Keep the upstream MIT license.

**Start with [docs/runbook.md](docs/runbook.md)**: the order of work for a new semester, new
materials, a new post, checks and publishing. The rules below always apply.

## Current scope

In scope: Markdown lecture notes, personal posts in `Blog/`, course navigation, EN/VI modes, full-text search, math and
code highlighting, GitHub Pages deployment, a clean responsive interface.

Deferred — do not build or extend: knowledge graph (the graph plugin is disabled), concept
databases or standalone concept pages, mastery tracking, spaced repetition, AI search,
academic management (grades, deadlines, schedules). Prefer writing notes over writing software.

## Content layout

```
content/
  index.md, About.md
  Courses/index.md
  Courses/<CODE>/index.md               course page (overview, objectives, TOC, …)
  Courses/<CODE>/Lecture-<n>-<m>-<Slug>.md
  Courses/<CODE>/Exam-Preparation.md
  Blog/index.md
  Blog/<YYYY-MM-DD>-<Slug>.md            personal post (type: post)
  vi/…                                  Vietnamese mirror, same relative paths
```

- English notes are canonical. The Vietnamese note for `content/<path>.md` is
  `content/vi/<path>.md`, with the same `note_id`, `type`, `course`, sections, formulas, code
  blocks and link targets.
- Links are root-relative wikilinks: `[[Courses/CS420/index|CS420]]` in English notes,
  `[[vi/Courses/CS420/index|CS420]]` in Vietnamese notes. Link resolution is `absolute`.
- Templates: `templates/en/*.md`, `templates/vi/*.md` (lecture, course, exam-prep, post).

## Organizing a course

1. Use the **official syllabus** for the course overview, learning objectives, lecture
   sequence and references. Cite syllabus sections (e.g. "syllabus §5").
2. If no syllabus has been supplied, the course page stays a provisional stub. Never invent a
   course structure, examination requirement, deadline or lecturer statement.
3. Each course page has: Course overview, Learning objectives, Table of contents (lecture
   sequence with source deck names), Lecture notes, Exercises and worked examples, Exam
   preparation, References.
4. When matching slide decks to syllabus topics by file name, say that the mapping is inferred.

## Writing a lecture note

When the user provides a syllabus, slides or other materials:

1. Read the syllabus first, then every relevant deck **in the original order**, all slides.
   Render slides as images when text extraction loses formulas, superscripts or figures.
2. Write a **comprehensive** note, not a slide summary: preserve the original terminology,
   definitions, formulas, algorithms and teaching sequence; explain motivation and how topics
   connect.
3. Cite sources: list the files in `sources:` and reference slides inline as **(S12)** or
   pages as **(p. 12)**.
4. Put everything that is not in the source — explanations, worked solutions, code, extra
   examples — in callouts titled **Supplementary** (`> [!note] Supplementary — …`). Label
   comparisons with textbooks as observations.
5. Add worked examples, step-by-step explanations, pseudocode, diagrams (Mermaid) and
   implementation details where they help. **Run every code example** and recompute every
   number you state.
6. Include "Common misconceptions and important distinctions", "Summary", "Review questions"
   (answers in a collapsed `> [!question]-` callout) and "References".
7. Keep notes per lecture; avoid fragmenting a lecture into many small concept pages and
   avoid filler and repetition.
8. New notes: `review_status: unreviewed`. Only the user sets `reviewed`.
9. Never publish an assignment, lab or project solution, exam content, or a restricted
   original. In-lecture exercises may get worked answers inside a collapsed Supplementary
   callout.

## Writing for beginners

The owner's standard (2026-12-09): a first-year student who has never seen the topic should
understand the note as well as if they had attended the class. Model:
`content/Courses/CS160/Lecture-7-1-Pointers-and-Dynamic-Memory.md`.

- Open with **Why this lecture matters** (the problem it solves, linked to what the reader
  already knows), a numbered roadmap, and **Before you start** (prerequisite notes).
- For each idea, in this order: plain words → the slide's term and definition (cited) → the
  smallest example → a step-by-step trace or diagram → a collapsed `> [!question]- Check
  yourself`.
- Define every term at first use; short sentences; no unexplained jargon (say "does
  nothing", not "no-op"). Analogies go in Supplementary callouts.
- Optional depth goes in collapsed `> [!example]- Going further — …` callouts; leave out
  material far beyond the course (proofs, research topics, tools in another language).
- Code: small, complete programs in the course's language; compile and run them
  (`g++ -std=c++17 -Wall -Wextra -fsanitize=address,undefined` for C++) and show the real
  output. Never print raw addresses as if they were stable.
- End with Common misconceptions, a **Summary** table, a **Key terms** glossary (the
  Vietnamese note adds Vietnamese glosses), Review questions with collapsed answers, and
  References.

## Translating

1. Write or update the English note first.
2. Write the Vietnamese note: natural Vietnamese for explanations, standard English technical
   terms kept (optionally with a Vietnamese gloss on first use). Do not add or drop claims.
3. Keep identical: formulas, code blocks (comments in English), Mermaid diagrams, numbers,
   heading structure, link targets, references.
4. Run `npm run i18n -- sync vi/<path>.md` **only after** the translation matches the
   current English note. This records the English revision in `source_revision`.
5. When English changes and the translation is not updated in the same change, run
   `npm run i18n -- mark-outdated`; the site then shows an "outdated translation" notice.
6. A missing translation is allowed: the site shows the English page with a notice.

## Frontmatter

Required: `title`, `note_id` (stable, language-independent), `lang` (`en`/`vi`, must match
the folder), `type` (`home|index|page|course|lecture|exam-prep|post`), `content_status`
(`complete|draft|stub`), `review_status` (`unreviewed|reviewed`), `publish` (boolean).
Course notes add `course`, `semester`; lectures add `lecture`, `order`, `sources`.
Posts live in `Blog/` and add `description`; `created` is the publication date. Posts are
the owner's own words: translate, proofread or format them, never invent experiences or
opinions.
Vietnamese notes add `translation_status` (`current|outdated`) and `source_revision`.
Dates: `created`, `modified` (Quartz reads `modified` as "last updated").
A `stub` must begin with a visible `> [!warning]` notice.

## Privacy and publication

- If slide content (e.g. an 8-digit puzzle state) trips the privacy scanner, add the exact
  string with a reason to `scripts/privacy-allowlist.json`; never weaken a pattern.
- Original course materials (slides, syllabi, books, assignments) stay **outside** the
  repository (or under ignored `private/`). Never copy them into `content/` or commit them;
  `.gitignore` blocks PDF/PPTX/DOCX/XLSX.
- Never publish student IDs, grades, schedules, exam details, meeting links, team
  information, credentials, or assignment/project solutions.
- `publish: true` makes a note part of the built site. The site is live on GitHub Pages:
  every push to `main` deploys it (docs/deployment.md), and every page carries a `noindex`
  robots tag (`scripts/noindex.mjs`), which must stay. Ask the user about publication rights
  when unclear.

## Validation (before finishing any change)

```bash
npm run validate          # frontmatter, pairing, links, translation sync, privacy in sources
npm run test:site         # unit tests for the bilingual layer and scripts
npm run check:code        # run every ```python block in the notes; trailing "# …" lines = expected output
npm run verify            # validate + production build + audit of public/
npm run audit:public -- --require-git   # before any commit: tracked/staged files
```

Report failures truthfully. Do not overwrite unrelated changes; review the diff first.

## Git and deployment

Keep commits focused and descriptive. Do not commit, push (a push to `main` publishes),
create a repository, change visibility or deploy without the user's approval. Do not run `quartz sync` (it commits
and pushes). Do not commit `quartz.lock.json` (it stores absolute local paths).
