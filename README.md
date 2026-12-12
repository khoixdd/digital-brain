# Digital Brain

An independent, evolving personal knowledge library maintained by **kyoobsidian**, a Computer Science student. It brings together technical explanations, reproducible examples and personal writing. It is not affiliated with or endorsed by an educational institution.

- Website: [Digital Brain](https://khoixdd.github.io/digital-brain/)
- Author: [kyoobsidian on GitHub](https://github.com/khoixdd)
- Feedback, corrections and attribution concerns: [GitHub Issues](https://github.com/khoixdd/digital-brain/issues). Do not attach confidential documents.

**Start with [the runbook](docs/runbook.md).** The library is organized by subject, not academic term. The earlier study-note collection is restored under descriptive subjects, with original references and honest review metadata. A public repository and its history remain discoverable independently of the website.

## Run locally

Use the pinned **Node 24.22.2** and npm 11:

```bash
nvm install 24.22.2
nvm use 24.22.2
npm ci
npm run preview
```

The preview listens on http://localhost:8080. If another preview uses the WebSocket port, stop that process or pass `--wsPort 3002`. Stop your preview when finished. `npm run build` writes `public/`; `npm run verify` validates, builds and audits the result.

## Library and features

`content/Library/` holds subject overviews and approved articles. Programming and algorithms, software engineering, AI, NLP and information retrieval retain their logical reading direction. No empty subtopic hierarchy or fabricated coverage is added. `content/Blog/` holds the author's own posts. `content/vi/` mirrors English paths.

English is canonical. EN/VI switching preserves the current article, remembers preference and gives an explicit English fallback. Search and navigation follow the active language. Quartz 5.5.0 supplies math, code highlighting, Mermaid, backlinks, responsive layout and light/dark modes. The graph remains disabled as before; its existing language support is retained.

## Publication

[publication.config.json](publication.config.json) defaults to **Mode B**, public but unlisted. Mode A permits normal indexing; Mode C indexes editorial pages and approved independent articles selectively. [Publication policy](docs/publication.md) defines the rules and metadata. Changing indexing never authorizes restricted material.

The owner controls visibility with `publish`. Draft, provisional, unreviewed and source-review-pending notes stay visible when explicitly published; those labels never cause automatic bulk withholding. Hide an article only at the owner’s request by setting `publish: false`. Restoring a note does not establish permission or change its author-review status. Public search indexes contain published text, so no sensitive or unauthorized content belongs in `content/`, including files marked `publish: false`. Keep source documents and confidential evidence outside Git or in ignored local storage.

## Maintenance

| Command | Purpose |
| --- | --- |
| `npm run validate` | Schema, publication rules, identifiers, links, bilingual consistency and privacy |
| `npm run test:site` | Language, indexing, publication-gate and leak regression tests |
| `npm run test:publication` | Actual indexing-mode builds proving published pending/draft notes remain visible and explicitly hidden notes stay absent |
| `npm run check:code` | Run every Python example in the active notes and compare checked output |
| `npm run i18n` | Translation status |
| `npm run i18n -- sync vi/<path>.md` | Record a translation after checking it against English |
| `npm run i18n -- mark-outdated` | Mark changed English sources for translation maintenance |
| `npm run verify` | Validate, production build and artifact audit |
| `npm run audit:public -- --require-git` | Audit generated files and the tracked/staged tree before a commit |

See [architecture](docs/architecture.md), [authoring](docs/workflow.md), [deployment](docs/deployment.md), [migration](docs/migration.md) and [the implementation report](docs/refactor-report.md). The repository description now reads “Independent bilingual knowledge library and personal writing by kyoobsidian.” Local edits do not automatically update remote settings.

## License

Keep Quartz's upstream MIT license in [LICENSE.txt](LICENSE.txt). It covers Quartz software; it does not grant rights to third-party teaching materials. Follow each cited source's license and permission terms. Do not imply a blanket license or independent authorship for material whose provenance has not been established.
