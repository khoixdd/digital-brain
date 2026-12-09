# Validation report — 2026-12-08

## CS300 content expansion

The current CS300 addition has a separate [source-coverage and validation report](cs300-validation.md),
including the nine lecture pairs, study review, executed Python checks and desktop/mobile
browser checks. The counts below describe the earlier initial setup and are historical.

Environment: Linux, Node 24.22.2 / npm 11.19.1 (via nvm; the system Node 18.19.1 is too old
for Quartz 5.5.0, which requires Node ≥ 22.22), Quartz 5.5.0, Chromium (Playwright build
1248) driven by `playwright-core` installed outside the repository.

## Executed checks

| Check | Command / method | Result |
| --- | --- | --- |
| Runtime versions | `node -v`, `npm -v` with `nvm use 24.22.2` | 24.22.2 / 11.19.1 |
| Note validation | `npm run validate` | 22 notes (11 EN, 11 VI), OK |
| Translation status | `npm run i18n` | 11 current, 0 stale, 0 missing |
| Stale-translation detection | edited an English formula only, then ran `validate` and `i18n` | flagged ("display formulas differ", "stale"); fixed and re-synced |
| Unit tests | `npm run test:site` | 8/8 pass |
| Type check | `npm run typecheck` | pass |
| Production build | `npm run build` | 22 notes → 210 files |
| Fresh-checkout build | build with `quartz.lock.json` and plugin links removed | local plugins re-linked from config; site complete |
| Official plugin install | `npx quartz plugin install` | works with pre-built `dist/`; lockfile not committed (absolute paths) |
| Privacy audit of the site | `npm run audit:public` | no findings |
| Privacy audit of staged files | `npm run audit:public -- --require-git` (local repo, files staged, nothing committed) | no findings (it did catch two literal test fixtures first; fixed) |
| Workflow syntax | YAML parse of `.github/workflows/deploy.yml`; action versions checked with `gh api …/releases/latest` | parses; checkout v7.0.1, setup-node v7.2.0, upload-pages-artifact v5.0.0, deploy-pages v5.0.1 |
| Local preview | `npm run preview` → http://localhost:8080 | serves EN and VI pages |
| Default language | browser: open `/` with empty storage | `<html lang="en">`, EN active |
| Switch keeps the page | click VI on the CS420 lecture | `/vi/courses/cs420/lecture-1-1-…` |
| Preference persistence | new tab, open English URL after choosing VI | redirected to the VI page; EN choice also persists |
| English fallback | temporary English-only page in VI mode | stays on English page, Vietnamese notice shown, VI pill active; probe removed |
| Language-aware search | search "frontier" in each mode | only the active language's pages; fallback pages labelled "(EN)" |
| Interface labels in VI | search, placeholder, TOC, backlinks, explorer, breadcrumbs | Vietnamese |
| Tag pages | `/tags/cs420` in VI mode | only Vietnamese entries visible |
| Sub-path hosting | preview with `--baseDir digital-brain` | switching, search, breadcrumbs, redirect all work under `/digital-brain/` |
| Rendering | KaTeX elements, Mermaid SVGs, code blocks, callouts, tables, wikilinks in table cells | all render (111 KaTeX elements, 2 diagrams, highlighted Python/text blocks) |
| Code examples | ran the Python best-first search; recomputed every number in the lecture note | output and pop order match the note |
| Mobile | 390 × 844 viewport screenshot | no horizontal overflow; switcher visible |
| Graph hidden | `.graph` element absent | absent |

## Not verified

- Deployment to GitHub Pages itself (requires your repository, Pages settings and approval).
- Other browsers (Firefox, Safari) and real mobile devices.
- Accessibility audit beyond semantic markup (`lang`, `aria-current`, `hreflang`, labels).
- The official Quartz i18n documentation page (fetch was refused); the bilingual design relies
  on the Quartz 5.5.0 source instead.
- Accuracy review of the notes against the slides by the course owner (`review_status:
  unreviewed`).

## Known issues

- Chromium logs `Error: <path> attribute d: Expected number …` for KaTeX's tall square-root
  SVG (nested `\sqrt` in the Knuth example). The formula renders correctly; the message comes
  from the bundled KaTeX version.
- Interface labels on Vietnamese pages are translated by JavaScript; without JavaScript they
  stay English. Page dates use the English format.
