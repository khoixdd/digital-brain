# khoixdd — notes from a Computer Science degree

A personal site with lecture notes for Computer Science courses at the University of Science,
VNU-HCM, and personal writing. Notes are Markdown files; the site is generated with
[Quartz 5.5.0](https://quartz.jzhao.xyz/) and deployed to GitHub Pages at
<https://khoixdd.github.io/digital-brain/>.

**Adding content (owner or AI agent): follow [docs/runbook.md](docs/runbook.md).**

- English is the primary language; every page can have a Vietnamese version.
- An **EN / VI** switch on every page keeps you on the equivalent page, remembers your choice
  across pages and visits, and falls back to English (with a notice) when no translation exists.
- Search, explorer and tag pages show only the active language.
- Math (KaTeX), syntax highlighting, Mermaid diagrams, callouts, light/dark mode, table of
  contents, backlinks, breadcrumbs, responsive layout.

## Requirements

- Node.js **24.22.2** (see `.node-version`; e.g. `nvm install 24.22.2 && nvm use 24.22.2`)
- npm 11 (bundled with Node 24)

## Quick start

```bash
nvm use 24.22.2
npm ci                 # install pinned dependencies
npm run preview        # build and serve at http://localhost:8080 (rebuilds on change)
```

Other commands:

| Command | Purpose |
| --- | --- |
| `npm run validate` | Check frontmatter, EN/VI pairing, links, translation sync, private data in notes |
| `npm run i18n` | Show translation status of every page |
| `npm run i18n -- mark-outdated` | Mark Vietnamese pages whose English source changed |
| `npm run i18n -- sync vi/<path>.md` | Record that a Vietnamese page matches its English source |
| `npm run build` | Production build into `public/` |
| `npm run verify` | validate + build + privacy audit of `public/` |
| `npm run test:site` | Unit tests for the bilingual layer and scripts |
| `npm run audit:public -- --require-git` | Privacy audit of files tracked/staged in Git |

## Repository layout

```
content/                 published notes (English): Courses/, Writing/, home, About
content/vi/              Vietnamese translations, same relative paths
templates/{en,vi}/       note templates (lecture, course, exam-prep, post); not published
plugins/                 two small local Quartz plugins (language switcher, recent notes)
scripts/                 validation, translation bookkeeping, privacy audit, tests
docs/                    runbook, workflow, progress, architecture, deployment, validation report
quartz/                  Quartz 5.5.0 source (upstream, MIT)
quartz.config.yaml       site configuration (extends quartz.config.default.yaml)
.github/workflows/       CI build + gated GitHub Pages deployment
```

## Adding notes and posts

See [docs/runbook.md](docs/runbook.md) (new semester, new materials, posts, publishing) and
[docs/workflow.md](docs/workflow.md) (one lecture note in detail). In short: copy a template from `templates/en/`,
write the English note, copy `templates/vi/` for the translation, run
`npm run i18n -- sync vi/<path>.md`, then `npm run verify`.

## Deployment

Every push to `main` validates, builds and deploys the site to GitHub Pages; every page is
marked `noindex` so search engines do not list it. See [docs/deployment.md](docs/deployment.md).

## License

Quartz is MIT-licensed (`LICENSE.txt`). Course materials are not included in this repository.
