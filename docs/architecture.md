# Repository architecture

Quartz 5.5.0, YAML configuration extending the upstream default, Node 24.22.2 and the existing npm lockfile remain in place. No backend, translation API or new external dependency is introduced.

```text
content/index.md, About.md
content/Library/index.md
content/Library/<subject>/index.md
content/Library/<subject>/<topic>.md
content/Blog/index.md, YYYY-MM-DD-Title.md
content/vi/…                         Vietnamese mirrors
private/                            ignored local archive/evidence, never deployed
publication.config.json             indexing mode and approved asset paths
plugins/publication-policy/         filter, head hook, sitemap/feed emitter
plugins/shared/publication.js       pure rules shared with validation/tests
plugins/language-switcher/          existing EN/VI layout and localized content index
plugins/localized-recent-notes/     existing language-aware recent pages
scripts/                            validation, code execution, i18n and artifact audit
```

Subject overviews organize existing areas of study. No empty subtopic hierarchy is generated. Blog and About remain separate. Old institutional URL aliases are not generated. The original lecture-derived corpus is restored under descriptive Library paths. Its source type and pending review metadata remain honest; the untouched local snapshot is retained.

PublicationGate respects the explicit publish flag alongside ExplicitPublish; review/completeness do not hide owner-published notes. Critical privacy findings fail the build explicitly. IndexingPolicy uses Quartz's additionalHead hook. PublicationFeeds uses the filtered source metadata, and ordinary core sitemap/RSS emission is disabled through supported YAML settings. These hooks also work in preview. The postbuild safeguard is idempotent and the public audit checks actual outputs.

Search still uses Quartz's content index. The bilingual client keeps one active-language entry per logical note and falls back to English; notes share note_id. Backlinks are built from localized links. The existing graph remains disabled; its language-aware index is retained without adding graph features.

Noindex does not hide search data or repository sources. Source and artifact scans catch likely identifiers/private links; copyright clearance and factual review still need people. See [publication.md](publication.md), [migration.md](migration.md) and [refactor-report.md](refactor-report.md).
