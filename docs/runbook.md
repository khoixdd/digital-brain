# Content and publication runbook

Read [AGENTS.md](../AGENTS.md), [publication.md](publication.md) and [workflow.md](workflow.md). Use Node 24.22.2 and the existing npm lockfile.

## Add a subject

1. Check that real material exists and choose a descriptive, discipline-oriented slug.
2. Copy `templates/en/subject.md` and `templates/vi/subject.md` into matching `Library/<slug>/index.md` paths.
3. Write an honest overview and prerequisite sequence. Do not copy a private syllabus, invent lecture requirements or create empty topic trees.
4. Link published articles. Add the subject to both library indexes.
5. Keep new unrequested drafts unpublished. Preserve existing owner-published draft/stub status with a visible notice. Check the translation, sync, validate and preview.

## Add or revise an article

1. Establish source availability, license and attribution first. Private sources and internal mappings stay outside Git. Preserve originals before rewriting.
2. Use `templates/en/article.md`; explain the concept independently with genuine references, original examples and explicit adaptations.
3. Run code and recompute numbers. Record exact checks; do not claim author review.
4. Write the Vietnamese mirror, preserve formulas/code/references and run the targeted i18n sync.
5. Record copyright review honestly; clear it only with a documented rights basis. The owner controls publication with `publish`; pending review and incomplete status never automatically hide an existing note. Both languages must agree.
6. Add links to the subject overview and related articles. No links to withheld drafts.

## Blog

Use `templates/en/post.md` and the Vietnamese counterpart. The author supplies experiences and opinions. AI may translate and edit them, but cannot invent them. No post is published merely to fill a category. `created` is the actual publication date.

## Checks and publication

```bash
npm run validate
npm run test:site
npm run check:code
npm run verify
```

Review the complete diff. After staging the intended changes, run `npm run audit:public -- --require-git`; it checks the actual staged versions. Do not stage private archives, source documents or quartz.lock.json. An agent needs explicit approval to commit and push. A push to main triggers the existing Pages workflow when enabled; see [deployment.md](deployment.md).

## Existing local study archive

The identity migration preserved every original note with SHA-256 hashes. The owner subsequently requested restoration of the complete study collection under descriptive subject paths. Keep the restored notes visible; only hide articles when the owner asks. Preserve local exact-filename provenance and honest pending/unreviewed metadata. Never bulk-label the restored collection independent or cleared. See [restoration-report.md](restoration-report.md).
