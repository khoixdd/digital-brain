# Owner-requested study-note restoration

## Decision

On 2026-12-12 the owner requested restoration of the complete earlier study collection, retaining the descriptive subject names and current interface. The earlier bulk-withholding decision is superseded. Only hide an article when the owner explicitly requests it; use publish: false. Review, copyright and completeness labels do not automatically remove published notes.

## Restored collection

The active content tree contains 203 Markdown pages: 102 English and 101 Vietnamese. All 195 earlier course-tree locations have a descriptive Library destination. The two old catalogue pages are represented by the current bilingual subject catalogue; the other 193 source-tree pages are restored. The newer home/About/Blog identity and independent convolution arithmetic example remain in place.

Restored subjects: Programming & Algorithmic Thinking, Software Engineering Foundations, Artificial Intelligence Foundations, Natural Language Processing, Information Retrieval and the explicitly provisional Foundations of Political Economy overview. The collection includes full lecture notes, updated topic guides, study reviews, Coursera notes, research seminars and project theory. The full CNN note is restored at Library/artificial-intelligence/convolutional-neural-networks.md, alongside the shorter independent arithmetic example.

The existing English-only probabilistic-parsing note is retained. No Vietnamese translation or completed coverage was fabricated. Source order and previous/next links are preserved using the new paths. Old institutional URL aliases remain disabled; readers enter through the descriptive subject catalogue.

## Preservation and attribution

The original 201-note snapshot remains untouched, with saved SHA-256 hashes. Exact original filenames, source-label mappings and old/new paths are retained in ignored private storage. The restoration does not rewrite Git history or stage the archive.

All 1,152 fenced blocks in the restored source-tree notes were retained. Display formulas match the original notes. Ten fenced blocks across paired languages have identity-only edits: introductory C++ comments, neutral identifiers in synthetic record examples and the classroom name in a demonstration prompt. Numerical values and executable algorithms were retained. Research seminar references use distinct descriptive names, preserving comparisons between the presentations.

Locally held sources are explicitly labelled as local; authors, public academic references and slide/page citations remain. Original internal filenames are replaced by descriptive source labels, with exact provenance available locally. Restored notes retain source_type: lecture-derived, copyright_review: pending and their actual author-review/completeness states. Restoration does not assert permission or independent authorship.

## Publication behavior

- publish controls visibility. Existing published draft/stub/pending notes remain visible; incomplete/provisional notices remain explicit.
- publish: false is still honored, including absence from HTML, site search and feeds.
- Invalid metadata or critical privacy findings fail the build explicitly rather than silently filtering an owner-published article.
- Bibliographic affiliations and research-year ranges flagged in prose are manual-review warnings, not removal commands.
- Descriptive public identity is retained in paths, titles, note IDs and tags. Synthetic classroom identifiers use neutral labels.
- Mode B remains the default: noindex, follow; empty sitemap and RSS. Indexing is separate from website visibility.
- UI theme, graph-disabled setting, language persistence, explicit English fallback, search, backlinks, math, code highlighting and diagrams remain in place. No external dependency was added.

AGENTS.md, README, publication policy, authoring/runbook and architecture documentation now reflect the owner's correction. Earlier refactor reports are marked historical rather than presented as the current withholding policy.

## Validation

Completed checks:

- Validation: 203 notes (102 EN, 101 VI), consistent schema, pairing, source revision, code/formulas and internal links. Fifteen informational warnings cover source-reference patterns and the existing missing Vietnamese translation.
- Production: 552 output files, 396 HTML pages with mode-B directives, all 203 active notes in site search; no critical privacy findings.
- Python: 115 blocks passed against their recorded output.
- C++: both complete examples with identity-only comment edits compiled using C++17, warnings and address/undefined sanitizers; original/restored outputs were identical.
- Diagrams: 83 distinct English Mermaid diagrams parsed with the actual Quartz renderer, no errors. Paired diagrams remain identical across languages.
- Real indexing-mode regression: published draft/pending fixtures remain in HTML/search in A, C and B; only explicit publish: false fixtures are absent. Mode C lists six editorial URLs; mode B has no sitemap URLs or RSS items. Fixtures are removed and the full site rebuilt after the test.
- Browser: all 203 active pages returned HTTP 200 under /digital-brain/. Subject navigation reaches the full CNN article, including transfer learning; EN/VI switching, persisted preference, search, localized backlinks, mobile layout, original English-only fallback and provisional overview were checked. No JavaScript errors occurred.

The staged diff retains trailing whitespace from the original study notes, including recorded code output; `git diff --check` therefore reports formatting warnings. Known restored KaTeX Vietnamese-text warnings remain; no academic content is hidden to suppress those warnings. The one untranslated parsing note uses the existing explicit English fallback.

This is the owner-requested corrective restoration of the deployed refactor. Publication is limited to restoring the collection and its visibility policy while retaining the approved identity/interface. No history rewrite, repository visibility change or unrelated feature is included. GitHub Actions records the corrective deployment result.
