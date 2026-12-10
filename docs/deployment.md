# Deployment to GitHub Pages

**Status (2026-12-09): live.** Repository `khoixdd/digital-brain` (public), Pages source
GitHub Actions, `PAGES_ENABLED=true`, `PAGES_BASE_URL=khoixdd.github.io/digital-brain`.
Publishing an update = commit and push to `main`. Every page gets
`<meta name="robots" content="noindex, nofollow">` from `scripts/noindex.mjs` (`postbuild`).
The steps below are kept for reference (for example to set up a new repository).

The workflow `.github/workflows/deploy.yml` always builds and validates on push and pull
request. It **deploys only** when the repository variable `PAGES_ENABLED` is `true`. Nothing
is deployed until you complete the steps below.

The workflow follows the official Quartz 5 hosting guide (`actions/checkout@v7`,
`actions/setup-node@v7`, `actions/upload-pages-artifact@v5`, `actions/deploy-pages@v5`; these
versions were confirmed as the latest releases on 2026-12-08). It differs in two ways: it
does not run `npx quartz plugin install` (external plugins are pinned npm packages and local
plugins are linked by `npm run build`), and it runs the validation and privacy audit.

## Before you deploy

1. Review the notes you want to publish (`publish: true`) and confirm that publishing notes
   derived from your lecture slides is allowed for each course.
2. `npm run verify` and `npm run test:site` pass locally.

## Steps (replace `<username>` with your GitHub username)

1. Create the repository (private or public is your decision), e.g. with the GitHub CLI:
   ```bash
   git init -b main            # if not yet a repository
   npm run audit:public -- --require-git   # after `git add`, before committing
   git commit -m "Initial lecture notes site"
   gh repo create <username>/digital-brain --private --source . --push
   ```
   GitHub Pages on a private repository requires a paid plan; on the free plan the
   repository must be public.
2. In **Settings → Pages**, set **Source** to **GitHub Actions**.
3. In **Settings → Secrets and variables → Actions → Variables**, add:
   - `PAGES_BASE_URL` — without `https://` and without a trailing slash:
     - project site: `<username>.github.io/digital-brain`
     - user site (repository named `<username>.github.io`): `<username>.github.io`
     - custom domain: e.g. `notes.example.com` (also configure it in Settings → Pages)
   - `PAGES_ENABLED` — `true`
4. Push to `main` or run the workflow manually (**Actions → Validate and deploy → Run
   workflow**). The site URL appears in the `deploy` job.

`scripts/set-base-url.mjs` writes `PAGES_BASE_URL` into `quartz.config.yaml` in CI only; the
committed file keeps the placeholder `example.invalid/digital-brain`.

Both URL forms work: all internal links are relative, and the language switcher was tested
under a `/digital-brain/` sub-path locally (see docs/validation-report.md).

## Disable deployment

Set `PAGES_ENABLED` to anything other than `true` (or delete it). Builds and validation
continue to run.
