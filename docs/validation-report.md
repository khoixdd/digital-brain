> **Historical record:** this describes the earlier refactor. Its bulk-withholding decision was superseded by the owner’s explicit restoration request on 2026-12-12. Current behavior and checks are in [restoration-report.md](restoration-report.md).

# Identity refactor validation

Executed on 2026-12-12 using pinned Node 24.22.2. These results describe named technical checks, not author review, legal permission or universal factual accuracy.

| Check | Result |
| --- | --- |
| `npm run validate` | Passed: 20 active notes, 10 EN + 10 VI, no warnings; metadata, links, source revision, formulas/code, tags/sources and publication rules consistent |
| `npm run test:site` | Passed: three test files; language helpers, publication gates, all indexing modes, duplicate/unquoted robots directives and eligible recent-page listing |
| `npm run check:code` | Passed: both active Python blocks, checked against recorded output |
| Preserved-code regression | Passed: all 113 Python blocks in the original snapshot still produce their expected output |
| `npm run typecheck` | Passed: `tsc --noEmit` |
| `npm run test:publication` | Passed: real direct Quartz builds in A, C and B; forced draft/pending/restricted/unpublished canaries absent from HTML, JSON/search, XML/feed and scripts |
| Mode A | 20 sitemap URLs, two RSS items; eligible article can be indexed |
| Mode C | Six editorial sitemap URLs, zero RSS items; unreviewed independent article is noindex |
| Mode B | Zero sitemap URLs, zero RSS items; conservative default |
| `npm run verify` | Passed: production build and artifact audit; 181 generated files and 25 HTML pages with consistent policy |
| Candidate tracked/staged audit | Passed: `audit:public -- --require-git` against a temporary candidate index, 315 files, 88 owned files scanned; real index unchanged |
| Snapshot preservation | All 201 saved note hashes verified; retired material is ignored and never staged |
| Historical triage | Five commits, 409 unique owned text blobs; source/identity findings recorded locally; no credential/personal-data pattern findings with the original reviewed numeric exceptions |
| Dependency/runtime/license diff | Upstream Quartz, MIT license, npm lockfile and runtime pins unchanged; no new external package |

## Browser checks

Chromium tested the static production output under `/digital-brain/`, matching GitHub Pages' path prefix:

- English default, consistent single robots tag, Digital Brain identity and retained graph-disabled setting;
- light/dark toggle, responsive layout at 1440px and 390px, no page-wide horizontal overflow;
- actual rendered math, highlighted code and flowchart without parser errors;
- equivalent EN/VI page switching, preference persistence through navigation/reload, and both-language search;
- language-local backlinks and all 24 actual source/tag index targets returning success;
- retired institutional URL returning 404; no legacy alias tree emitted;
- no browser JavaScript errors.

A separate real build temporarily withheld the Vietnamese arithmetic article. Its English page displayed the explicit Vietnamese fallback notice, retained VI preference and appeared in Vietnamese search with an EN label. The Vietnamese source was restored byte-for-byte and the full mode-B production verification rerun. No fallback fixture or temporary source change remains.

Visual inspection caught and fixed a generated error page entering the recent list in the smaller library. The recent-list eligibility regression now covers it. The long arithmetic equation was split consistently across EN/VI for mobile readability.

## Git and publication scope

The earlier convolution lesson commit was explicitly approved and its Pages workflow completed successfully. These checks were completed before the author approved committing and pushing the identity refactor on 2026-12-12. The approved commit must pass the audit again on its actual staged tree; the temporary candidate-index result does not replace that check. GitHub Actions records the deployment outcome. No history rewrite or visibility change is included in this approval.

Detailed source provenance, review register, original mappings and hashes stay in ignored local storage. The public report deliberately summarizes findings without republishing private identifiers. All active pages remain author-unreviewed; permission and factual review of the retired corpus are still outstanding. See [the implementation report](refactor-report.md), [publication policy](publication.md) and [migration procedure](migration.md).
