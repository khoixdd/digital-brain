# Architecture

## Stack

- **Quartz 5.5.0** static site generator (upstream source in `quartz/`, MIT).
- Configuration: `quartz.config.yaml` with `extends: default`, so every plugin and layout
  setting comes from `quartz.config.default.yaml` unless overridden. Entries are matched by
  plugin `source`.
- Plugins are npm packages (`@quartz-community/*`) pinned by `package-lock.json`, plus two
  local plugins in `plugins/`.
- No backend, database or external API. The site is static HTML, CSS and JavaScript.

## Configuration choices

| Setting | Value | Why |
| --- | --- | --- |
| `locale` | `en-US` | English is the default interface language |
| `links.markdownLinkResolution` | `absolute` | `[[Courses/…]]` and `[[vi/Courses/…]]` must never resolve to each other |
| `explicit-publish` | enabled | only notes with `publish: true` are built |
| `graph`, `note-properties` | disabled | deferred / reduce clutter (lecture-notes-first scope) |
| `recent-notes` | disabled | replaced by the language-aware local plugin |
| `ignorePatterns` | private, .obsidian, templates, env, secrets | never built |
| `fontOrigin` | `local` | no third-party font requests |

## Bilingual design

Quartz 5.5.0 supports one site-wide `locale` for interface strings and per-page
`lang` frontmatter for the `<html lang>` attribute. It has no built-in multi-language content
switching or language-aware search, explorer or graph. (The official i18n page could not be
fetched during setup; this statement is based on the Quartz 5.5.0 source:
`quartz/components/renderPage.tsx` uses `frontmatter.lang` for `<html lang>` and
`cfg.locale` for all interface strings.)

The implementation is the smallest addition that works on static hosting:

1. **Paired files.** `content/<path>.md` (English, canonical) and `content/vi/<path>.md`
   (Vietnamese). Language is derived from the path; `note_id` ties the pair together.
2. **`plugins/language-switcher`** (component in `beforeBody`, on every page):
   - **Build time:** renders EN/VI links to the counterpart page (static `<a>` links that work
     without JavaScript), an "outdated translation" notice from frontmatter, and a hidden
     English-fallback notice when no Vietnamese page exists.
   - **Head script:** reads the saved preference (`localStorage["digital-brain:lang"]`; default:
     the language of the first page, i.e. English at `/`). It wraps `fetch` **only for
     `static/contentIndex.json`** and returns a localized index: in EN mode only English pages;
     in VI mode Vietnamese pages plus English pages that have no translation (titles suffixed
     "(EN)"), with links remapped to the Vietnamese counterparts. Search, explorer and graph
     all read this index, so each logical page appears once.
   - **After-load script** (also on every SPA navigation): saves the choice when a pill is
     clicked, redirects to the preferred language when that translation exists, reveals the
     fallback notice, translates interface labels in VI mode (strings from Quartz's own
     `vi-VN` locale), fixes the breadcrumb root on Vietnamese pages, and hides duplicate
     entries on tag pages.
3. **`plugins/localized-recent-notes`**: recently updated notes in the language of the home
   page (`/` or `/vi/`).
4. **Scripts** keep the pairs honest: `scripts/validate.mjs` (pairing, identical formulas and
   code, same link targets, same heading structure, translation freshness) and
   `scripts/i18n.mjs` (status, mark-outdated, sync). Freshness uses a 12-character SHA-256 of
   the English body stored in the Vietnamese `source_revision`.

### Limitations

- Interface translation is client-side: without JavaScript, Vietnamese pages show English
  interface labels (content, links and notices still work).
- Dates in page metadata use the English format.
- Folder pages (auto-generated) list one language because the folders differ (`Courses/` vs
  `vi/Courses/`); tag pages list both languages and rely on JavaScript to hide duplicates.
- Backlinks are computed at build time; because Vietnamese notes link only to Vietnamese
  pages, they are naturally per-language.
- The graph is disabled for now. If re-enabled, it already uses the localized index.
- RSS and sitemap include both languages.
- `quartz.lock.json` records local plugins by absolute path, so it is not committed; the build
  links local plugins from the configuration instead.

## Privacy model

- Originals (slides, syllabi, books, assignments) stay outside the repository; `.gitignore`
  blocks document formats, `private/`, env files and keys.
- `scripts/validate.mjs` scans note sources, and `scripts/audit-public.mjs` scans `public/`
  and (with `--require-git`) all tracked/staged files, for student-ID-like numbers, e-mail
  addresses, meeting links, tokens, private keys and grade records. It also checks that no
  unpublished note was emitted.
