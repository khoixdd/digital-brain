# Local Quartz plugins

These repository-local plugins extend Quartz 5.5.0 without a backend or additional external packages.

- `language-switcher`: persistent EN/VI links, fallback/outdated notices, localized UI and a single active-language search/listing entry per note.
- `localized-recent-notes`: recently updated pages in the home page's language.
- `publication-policy`: shared publication gate, robots head hook and policy-filtered sitemap/RSS. See docs/publication.md and plugins/shared/publication.js.

The build links local packages from YAML. Do not commit quartz.lock.json, which contains local absolute paths. Preserve the upstream MIT license. Publication/indexing rules must remain consistent between preview, production and validation.
