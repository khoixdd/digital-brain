# Authoring and bilingual maintenance

Follow [the runbook](runbook.md) and [publication policy](publication.md). Templates are safe unpublished drafts by default.

## A note

For a slide deck, follow [Writing from slides](../AGENTS.md#writing-from-slides). Start with [lecture.md in English](../templates/en/lecture.md) and mirror it with [lecture.md in Vietnamese](../templates/vi/lecture.md). The lecture is an article with `source_type: lecture-derived`. Preserve the existing publication flag when revising a note. Use the study guide for revision exercises and the general article template for standalone topics.

Create `content/Library/<subject>/<topic>.md` using the appropriate template. Write motivation, prerequisites, definitions, mechanism, an original small example, limitations, misconceptions, summary, glossary, review questions and references. Explain why an approach works, not just what a source says. Sources and adapted material need precise, legitimate credit and permission where appropriate. Do not translate a restricted deck and call it an independent article.

Use `note_id: <stable-topic-id>` and `subject: <subject-slug>`. Do not put institutional codes, original internal filenames, private links or academic terms into public paths, metadata, tags or prose. Do not conceal source attribution. Keep confidential evidence outside Git and report concrete concerns to the owner; do not automatically hide existing articles. Public textbook authors and publishers remain legitimate citations. Body/reference matches are informational review warnings; public paths, titles and tags use descriptive subject identities.

`content_status` measures completeness, `review_status` records author review, and `copyright_review` records source-rights review separately from publication. Technical verification is recorded as named checks in a maintenance report. None substitutes for the others. Source-derived notes retain their provenance and pending status. Existing notes are restored at the owner’s request; do not automatically hide them because review is pending. New unpublished work may remain in private storage.

## Translation

English is the source of truth. Create the Vietnamese note at `content/vi/<same-relative-path>`. Keep `note_id`, `type`, `subject`, publication fields, formulas, code, diagrams, numbers, references and heading levels consistent. Translate explanations naturally; keep English technical terms where useful.

Use root-relative wikilinks, e.g. `[[Library/artificial-intelligence/index|Artificial Intelligence]]` and `[[vi/Library/artificial-intelligence/index|Artificial Intelligence]]`. Escape the pipe in Markdown tables. Do not add aliases for retired URLs.

After a faithful translation:

```bash
npm run i18n -- sync vi/Library/<subject>/<topic>.md
npm run validate
```

If English changes without a translation update, run `npm run i18n -- mark-outdated`. The site displays a notice for outdated translations and falls back explicitly to English when a translation is missing. Do not mark a translation current merely to pass checks.

## Code and media

Use small complete programs with real output. `npm run check:code` executes Python blocks and compares trailing comment output. Other languages require their appropriate compiler/runtime checks. Keep code comments and identifiers in English across translations. Test Mermaid in the actual Quartz preview, since parser versions differ.

Only assets listed in `publication.config.json`'s `approved_assets` may pass the publication gate. Review their rights and metadata first; add their exact relative paths. Do not put original teaching documents into the repository. Inline, independently written Mermaid diagrams need no asset entry.
