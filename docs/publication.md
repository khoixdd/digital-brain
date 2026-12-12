# Publication and indexing policy

## Publication eligibility

The Quartz PublicationGate runs independently of npm hooks. A Markdown page needs all of:

- `publish: true` (an explicit publication request);
- `content_status: complete` (not draft/stub);
- `copyright_review: cleared` and a meaningful `rights_basis`;
- valid source, review and visibility metadata.

These gates protect HTML, backlinks, navigation and the content index. Source validation also rejects identifiers, conflicting fields, private links and broken/public-to-private links. Matched privacy values are redacted in validation/audit output; review the source locally rather than echoing credentials into CI logs. An unpublished file in a public repository is still public: confidentiality-sensitive work stays outside Git, not merely behind `publish: false`.

## Metadata

| Field | Values and meaning |
| --- | --- |
| `note_id` | Stable language-independent identity, shared by EN/VI |
| `type` | home, index, page, subject, article or post |
| `content_status` | complete, draft or stub; a stub has a visible warning |
| `review_status` | unreviewed or reviewed; only the author sets reviewed |
| `publish` | Boolean publication request; never overrides other gates |
| `source_type` | independent (new explanation/example), referenced (attributed public sources), lecture-derived (origin remains material to reuse review) |
| `copyright_review` | pending, cleared or restricted; cleared requires documented evidence/reasoning |
| `rights_basis` | Public-safe account of original authorship, license or permission; confidential evidence stays outside Git |
| `visibility` | default (follow mode), unlisted (always noindex), indexable (request indexing within mode's limits) |
| `subject` | Descriptive subject slug for subjects/articles |
| `sources` | Genuine public references for derived/referenced articles; precise chapters/pages/URLs where useful |

There is no second `publication_status` flag: existing completeness and publish fields already express that state. Semester, institutional course identifiers, old aliases, permalinks, duplicate draft/unlisted flags and page-specific robots overrides are rejected. No automated check certifies originality or copyright compliance; it can require evidence and catch obvious contradictions. A passing code test does not mark a note author-reviewed.

## Indexing modes

Edit `publication.config.json`'s `mode`, or set `DIGITAL_BRAIN_INDEXING_MODE` for a build. Unknown values fail the build. Keep the same environment value for build and audit.

| Mode | HTML | Sitemap | RSS |
| --- | --- | --- | --- |
| A: public/discoverable | Index eligible pages unless explicitly unlisted | Only indexable pages | Indexable articles/posts only; titles and descriptions, not full text |
| B: public/unlisted — default | `noindex, follow` everywhere | Empty URL set | Empty item list |
| C: selective | Index eligible home/About, Blog/posts and author-reviewed independent articles; all others noindex | Only indexable pages | Only qualifying indexable articles/posts |

`visibility: indexable` never bypasses mode B, pending rights, draft status or mode C's independent-article approval. Generated folder/tag/404 pages are conservatively noindex. Search remains available within the website in every mode and is not the same thing as search-engine indexing.

Quartz 5.5.0's actual YAML contentIndex settings disable its ordinary sitemap/RSS outputs. The local PublicationFeeds emitter generates filtered XML instead. The IndexingPolicy head hook applies directives in preview and production; the postbuild script normalizes directives to a single consistent tag. The publication audit verifies XML against source policy, robot tags and every search entry. It does not rely on undocumented Quartz bilingual/indexing features.

## Privacy limits

Noindex is not authentication. Anyone can open public pages and download their search index. Do not block crawling with robots.txt: compliant engines need to read noindex. Engines may take time to remove previously indexed content; not all crawlers comply. Public repositories, Git history, forks, Actions artifacts, search indexes and caches can expose content independently of Pages.

Sensitive or unauthorized material must not be published in the first place. Withholding current pages does not erase earlier commits or the live site. Changes to visibility, history, remote artifacts or deployment require explicit approval. Keep confidential evidence and detailed internal mappings in ignored storage; .gitignore prevents future accidental tracking, not access to past public copies.

## Review and feedback

Classify material as independent, referenced, needs review or restricted in the review record. Mixed lecture-derived notes remain needs review until sources and permissions can be examined. Do not infer permission from public availability, educational purpose or AI paraphrasing. Preserve legitimate attribution. If it cannot be given without disclosing confidential material, withhold the note.

Use [GitHub Issues](https://github.com/khoixdd/digital-brain/issues) for corrections and public-safe attribution concerns. Do not upload confidential evidence to an issue. For a removal concern, identify the URL and affected passage without reproducing the disputed material.
