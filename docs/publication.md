# Publication and indexing policy

## Owner-controlled publication

On 2026-12-12 the owner explicitly requested restoration of every earlier study note, retaining the new subject names and interface. **Only hide an article when the owner asks.** Use boolean `publish` as the visibility decision. Do not automatically withhold notes based on incomplete, unreviewed, pending or restricted-review labels. Those labels record facts, not an instruction to remove content.

Valid metadata is still required. `publish: false` excludes a note from HTML, navigation, backlinks and search. Explicitly published drafts/stubs stay visible with an incomplete/provisional notice. New templates default to publish: false; restoring existing notes does not invent additional permission or change their academic review status.

## Metadata

| Field | Meaning |
| --- | --- |
| note_id | Stable language-independent identity shared by EN/VI |
| type | home, index, page, subject, article or post |
| content_status | complete, draft or stub; informational, not a publication gate |
| review_status | unreviewed or reviewed; only the author sets reviewed |
| publish | Explicit owner-controlled boolean visibility flag |
| source_type | independent, referenced or lecture-derived; retain actual provenance |
| copyright_review | pending, cleared or restricted; informational source-review record |
| rights_basis | Required for a cleared claim; never invent permission for a pending note |
| visibility | default, unlisted or indexable; affects search-engine indexing, not website visibility |
| subject | Descriptive subject slug |
| sources | Accurate source labels/citations; locally held material is identified as local |

Original local filenames and migration mappings remain in ignored private registers. Descriptive source labels retain slide/page scope and attribution; they do not present private slides as public documents. Keep legitimate authors and public references. A restored lecture-derived note remains lecture-derived, pending and author-unreviewed unless actual review establishes otherwise.

## Validation and privacy

Schema errors, broken links, inconsistent translations, credentials and personal-data findings remain errors. The direct Quartz gate raises an explicit build error for critical privacy findings rather than silently dropping pages. Public paths/titles/tags use descriptive identities. Bibliographic affiliations and research-year ranges flagged in body text are warnings for manual review, never automatic withholding. Matched sensitive values are redacted from diagnostics.

Keep original course documents, confidential evidence and credentials outside Git. A public repository exposes source files even when publish is false. Do not add actual confidential assignments, examination papers, project solutions or personal records. If a concrete concern is found, report it to the owner instead of making an unrequested bulk visibility change.

## Indexing modes

Edit publication.config.json or use DIGITAL_BRAIN_INDEXING_MODE for a build. Unknown modes fail. Keep the same mode for build and audit.

| Mode | HTML | Sitemap and RSS |
| --- | --- | --- |
| A: discoverable | Published pages are indexable unless explicitly unlisted | Indexable source pages; RSS articles/posts use descriptions |
| B: unlisted — default | noindex, follow for all pages | Empty sitemap URL set and RSS item list |
| C: selective | Editorial home/About/Blog and author-reviewed independent articles may be indexed | Only indexable pages/articles |

Indexing is separate from publication. In every mode, owner-published notes remain accessible through the website and site search. A pending source review never makes an article disappear. Generated tag/folder/404 pages remain conservatively noindex. The existing head hook, filtered XML emitter and postbuild normalization stay in place.

## Privacy limits and feedback

Noindex is not authentication. Public pages and the site search index can be downloaded. Do not block crawling needed to read noindex. Crawlers, Git history, forks, caches and old artifacts may retain earlier content. No automated check establishes permission or academic accuracy.

Use [GitHub Issues](https://github.com/khoixdd/digital-brain/issues) for public-safe corrections and attribution concerns. Do not attach private documents or personal information. History rewriting, visibility changes and deployment still require the owner's authorization. See [the restoration report](restoration-report.md).
