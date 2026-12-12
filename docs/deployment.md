# GitHub Pages deployment

The existing repository is [khoixdd/digital-brain](https://github.com/khoixdd/digital-brain), with the site at [Digital Brain](https://khoixdd.github.io/digital-brain/). The workflow validates/builds on pull requests and pushes. Deployment remains gated by `PAGES_ENABLED == 'true'`, the main branch and non-pull-request events. A push to main can publish immediately. Agents need explicit approval for each intended commit/push/deployment scope.

## Required checks

Use Node 24.22.2, `npm ci`, `npm run test:site`, `npm run check:code`, `npm run test:publication`, `npm run verify`, and the tracked/staged privacy audit. The workflow runs these checks before uploading public/ as the Pages artifact. It does not upload private archives.

The committed base URL stays `example.invalid/digital-brain`. CI sets it from `PAGES_BASE_URL` using scripts/set-base-url.mjs, without protocol or trailing slash. Use `khoixdd.github.io/digital-brain` for this project site. All links and language switching must work under that subpath.

## Indexing

Mode B is the conservative default in publication.config.json. See [publication.md](publication.md) before changing to A/C. Publication eligibility does not change with indexing mode. Do not introduce a robots.txt crawl block. The build's sitemap and RSS reflect indexing policy, while the public search index contains eligible published pages in both languages.

## Approval and rollback

Review source eligibility, the full diff, staged audit and generated artifacts before approving publication. A prior approval for a specific lesson does not approve an unrelated identity migration. No refactor deployment, history rewrite or visibility change is performed by local editing. A corrective restoration must preserve the new subject names, truthful review metadata and privacy checks. The owner explicitly requested full study-note restoration on 2026-12-12; pending review does not automatically withhold those notes.

To disable future deployment, the owner can change PAGES_ENABLED; this task does not change remote settings. Disabling deployment does not remove an existing site. Old URLs, caches, public Git history and artifacts may remain accessible after a new deployment. Any remote remediation requires separate approval.
