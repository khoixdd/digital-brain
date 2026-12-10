# Local Quartz plugins

Hand-written JavaScript (no build step); each plugin's code lives in `dist/` so that
`npx quartz plugin install` treats it as pre-built. They are enabled in `quartz.config.yaml`
with `source: "./plugins/<name>"` and linked into `.quartz/plugins/` by `npm run build`.

| Plugin | Component | Position |
| --- | --- | --- |
| `language-switcher` | EN/VI switch, translation notices, language-filtered content index (in Vietnamese mode the explorer is rooted at `vi/`), Vietnamese interface labels | `beforeBody`, priority 1 |
| `localized-recent-notes` | recently updated notes in the home page's language | `afterBody` (renders only on `/` and `/vi/`) |

`shared/lang.js` holds the path convention (`content/vi/<path>` ↔ `content/<path>`) and the
notice texts. See docs/architecture.md for how the pieces fit together.
