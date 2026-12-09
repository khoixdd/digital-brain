# CS300 notes: source coverage and validation

Date: 2026-12-08. Stack: Quartz 5.5.0, Node 24.22.2, npm 11.19.1.

## Delivered content

- Nine new English lecture notes and nine corresponding Vietnamese translations, in
  `content/{vi/,}Courses/CS300/`, following the supplied LN01–LN09 filenames and order.
- A paired study-review page at `Exam-Preparation.md`, with checklists, supplementary
  questions, collapsed answers and a formula sheet.
- Updated English/Vietnamese course maps and home navigation. Existing course overview,
  objectives and reference lists were retained.
- Updated only the CS300 section of `docs/progress.md`; unrelated course progress was retained.
- A small correction to `scripts/run-note-code.py`: remove Markdown blockquote prefixes
  before extracting Python fences, so Supplementary examples inside callouts are executed.

Every CS300 page remains `review_status: unreviewed`. The course map remains a draft because
not every syllabus topic has a dedicated source deck. All lecture/study-review pairs use
stable matching `note_id` values and synchronized English body revisions.

## Source review

The syllabus was read first, followed by all pages of the nine current-semester decks in
their original order: 62 + 53 + 57 + 36 + 49 + 59 + 52 + 28 + 109 = **505 slides**.
Image-only and visually significant pages were rendered and inspected, including process
models, architecture examples, UML relationships/multiplicities, C4 views and testing CFGs.
PDF page order is the slide-number convention in the notes.

Administrative details, private contact information, assessment logistics, original PDFs,
assignment solutions and lab solutions were excluded. Older alternate slide collections,
cheat sheets and the private course project were not used to fill source gaps.

Dedicated sources for the full Agile/Gen AI and User Interface Design syllabus topics were
not available. Introductory material in the existing decks is labelled as partial coverage.
Mappings from slide files to syllabus topics are explicitly described as inferred.

## Executed content checks

| Check | Result |
| --- | --- |
| `npm run validate` | Pass: 134 notes, 67 EN + 67 VI, including all CS300 pairs |
| Translation freshness | Current; no stale, missing or outdated CS300 pair |
| Additional CS300 parity check | All 11 pairs have identical inline/display formulas, fenced code and Mermaid diagrams |
| Slide-reference range check | No CS300 slide reference exceeds its source deck's page count |
| `npm run check:code` | Pass: 94 Python blocks across the current site |
| CS300-only code execution | Pass: 6 Python blocks, 3 EN and 3 identical VI blocks |
| `npm run test:site` | Pass |
| `npm run typecheck` | Pass |
| `npm run verify` | Pass: validation, production build and privacy audit |
| `npm run audit:public -- --require-git` | Pass: generated site and 296 existing tracked/staged files, no scanner findings |
| `git diff --check` | Pass |

The code verifies normalized Risk Exposure, categorical risk scores, a small parallel
schedule, exhaustive-input timing, pairwise parameter coverage, instrumented statement/branch
outcomes, cyclomatic complexity, five actual mutants and an independent xUnit/BVA example.
It does not contain implementations of the assigned triangle, shipping-fee or UI labs.

The source's LN09 S58 branch-coverage claim was checked rather than copied: inputs 90 and 60
execute four of six decision outcomes, about 66.7%, rather than the printed 50%. Both language
notes retain the source claim and explain the discrepancy in a Supplementary callout.

The Git audit scans the existing index; the new, untracked notes are covered by source
validation and generated-site scanning. Nothing was staged, committed, pushed or deployed.

## Executed browser checks

Local preview: `npm run preview -- --port 8082`. Automated Chromium checks at 1440 × 1000 and
390 × 844 verified:

- The English CS300 course page is English by default and has working lecture navigation.
- Selecting VI opens the equivalent course page and saves the preference in local storage.
- Opening an English lecture URL with VI saved redirects to the equivalent Vietnamese note.
- Search for `MC/DC` returns the new CS300 material in both EN and VI modes, without
  opposite-language results in either check.
- All 22 localized CS300 page routes return HTTP 200.
- KaTeX formulas and highlighted code blocks exist on the testing note.
- The new UML class model and pipeline render as SVG diagrams.
- The CS300 course, UML/C4 and testing pages have no document-level horizontal overflow at
  390px, and the language switcher remains visible.
- No uncaught page errors were recorded during these checks. Desktop/mobile screenshots
  were visually inspected.

An initial diagram check used `pre.mermaid`; Quartz 5 renders a `div.mermaid` container.
After correcting the test selector, the diagram and mobile checks passed. No site code change
was needed for that test issue.

## Remaining limitations

- The owner has not yet reviewed the notes against the original slides.
- Material absent from the supplied decks was not invented.
- Existing KaTeX warnings about Vietnamese Unicode in other course notes remain. They do
  not fail the build; this task did not change those notes.
- Firefox, Safari, real mobile hardware and a full accessibility audit were not checked.
- Deployment remains disabled with the reserved base-URL placeholder. No GitHub Pages
  deployment or new sub-path configuration was performed in this content-only change.
