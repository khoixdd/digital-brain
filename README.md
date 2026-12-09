# Digital Brain — bilingual lecture notes

A lecture-notes website for Computer Science courses at the University of Science,
VNU-HCM. Notes are Markdown files; the site is generated with
[Quartz 5.5.0](https://quartz.jzhao.xyz/) and can be deployed to GitHub Pages.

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
content/                 published notes (English)
content/vi/              Vietnamese translations, same relative paths
templates/{en,vi}/       note templates (lecture, course, exam-prep); not published
plugins/                 two small local Quartz plugins (language switcher, recent notes)
scripts/                 validation, translation bookkeeping, privacy audit, tests
docs/                    architecture, bilingual design, workflow, deployment, validation report
quartz/                  Quartz 5.5.0 source (upstream, MIT)
quartz.config.yaml       site configuration (extends quartz.config.default.yaml)
.github/workflows/       CI build + gated GitHub Pages deployment
```

## Adding notes

See [docs/workflow.md](docs/workflow.md). In short: copy a template from `templates/en/`,
write the English note, copy `templates/vi/` for the translation, run
`npm run i18n -- sync vi/<path>.md`, then `npm run verify`.

## Deployment

Deployment is prepared but **disabled**. See [docs/deployment.md](docs/deployment.md) for
enabling GitHub Pages at `<username>.github.io` or `<username>.github.io/digital-brain`.

## License

Quartz is MIT-licensed (`LICENSE.txt`). Course materials are not included in this repository.
