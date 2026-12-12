> **Historical record:** this describes the earlier refactor. Its bulk-withholding decision was superseded by the owner’s explicit restoration request on 2026-12-12. Current behavior and checks are in [restoration-report.md](restoration-report.md).

# Identity, publication and integrity refactor

## Scope and baseline

The audit examined all 201 active Markdown notes, repository-owned documentation/configuration/templates, generated HTML/search/XML artifacts and all five local Git commits at the baseline. Every baseline note was marked unreviewed and publishable by the former flag. Matched privacy values are redacted in new validation/audit logs. The audit is a provenance and privacy triage, not a legal opinion or a claim that every external source has been examined. No original teaching document was copied into this repository during this work.

Before editing, all 201 notes were preserved byte-for-byte with a SHA-256 manifest in ignored local storage. The previous docs, templates, scripts and configuration were preserved too. A detailed per-note audit, original attribution, proposed migration mappings and findings with exact locations remain in the local review register. This public report intentionally does not repeat confidential identifiers or private filenames.

## Findings and severity

| Finding | Evidence | Severity and action |
| --- | --- | --- |
| Institutional affiliation | 12 baseline notes had institutional-name matches; home/About and repository prose exposed affiliation | High privacy/identity concern; rewritten active pages and public documentation |
| Course-oriented identifiers | 195 notes had code matches, and identifiers appeared in paths, metadata, tags and navigation | High identity/discoverability concern; old active URL tree retired without aliases |
| Cohort/term metadata | 191 notes had cohort or academic-term matches | Medium privacy/identity concern; removed from active information architecture |
| Internal document filenames | 179 notes contained document-filename references | High provenance/disclosure concern; originals preserved locally rather than unattributed public rewriting |
| Close source dependence | 179 notes had slide-reference patterns; 163 pages were lecture notes and 10 were study/exam guides | High review priority; source rights and independence have not been established |
| Historical exposure | 376 of 409 examined unique repository-owned text blobs had identity/source-reference findings; 586 generated artifact files had such matches | High residual exposure; history, caches and the live site are not erased by working-tree changes |
| Private academic links | No matches to the audit's known private-link families | Limited negative result, not proof every external link is public or authorized |
| Search/sitemap/feed leakage | The old site exposed source-derived content and identifiers in generated artifacts despite noindex | Publication gates now precede emission; feed/sitemap selection is separate from site search |
| Review claims | All 201 baseline pages were author-unreviewed | Checking code or building did not establish author review, originality or permission |

Source attribution to legitimate textbooks, researchers and documentation is not treated as misconduct. The concern is whether particular protected material may be reused, and whether private provenance can be exposed. No permission or restriction is inferred solely from a filename or an automated pattern.

## Integrity classification and retained material

- **Independent:** new editorial pages and an independently written convolution/pooling arithmetic example with synthetic data, code and diagram. All remain author-unreviewed.
- **Referenced:** the new arithmetic article identifies public official documentation for conventions. Public references support claims; they do not grant blanket permission to reproduce unrelated material.
- **Needs review:** 195 retired course-tree pages, including navigation/overview pages and the lecture-derived corpus, are retained in the local register. The exact source, attribution, copied examples/figures, exercise origin and permission need manual review before recovery. This includes the full convolution lecture just published in the earlier, separately approved commit.
- **Restricted:** source documents and confidential material are excluded. The triage does not invent a definitive copyright verdict for an unavailable or unexamined source. Pending material is withheld conservatively; a confirmed restriction remains blocked.

The archive is preserved, not automatically relabeled independent or silently stripped of citations. There is no bulk replacement of the original study material with paraphrases. Restoration is per article using docs/migration.md. No author-reviewed flag has been assigned by the agent.

## Implemented changes

The active site is an independent knowledge library maintained by kyoobsidian, a Computer Science student. Home, About and Blog introductions are bilingual and describe the actual editorial approach, AI assistance, review limits, source attribution and GitHub feedback route. They do not state an institution, cohort or invented qualifications.

Public subjects use descriptive names and paths under Library/. The exact old identifier mapping stays in ignored local storage. New public subjects are Programming & Algorithmic Thinking, Software Engineering Foundations, Artificial Intelligence Foundations, Natural Language Processing and Information Retrieval. Political-economy material is deferred until an actual article exists. Topic overviews retain a meaningful learning direction without claiming an official syllabus or completed coverage.

The current active tree has 20 Markdown pages, ten in each language. Four subjects openly state that no articles are currently published. One small independent arithmetic guide is published in the AI subject. This limited coverage is deliberate; no unsupported blanket claim of safe reuse is made for the retired corpus.

PublicationGate blocks incomplete, pending, restricted, malformed or identifier/private-data-bearing Markdown even in a direct Quartz invocation. Approved media require an explicit asset path. Validation checks metadata, pairing, links, privacy and institutional patterns. It rejects legacy aliases/permalinks and conflicting robots fields. The recent-pages listing now filters eligible sources, excluding generated error pages. The existing language switcher, search, backlinks, math/code, theme and responsive layout remain; the graph stays disabled as before.

IndexingPolicy applies robots directives in Quartz's head hook, including preview. The postbuild safeguard replaces duplicates/conflicts. PublicationFeeds generates policy-filtered XML; supported Quartz YAML settings disable the ordinary unrestricted sitemap/RSS output. Search remains usable in all modes and contains only published material plus generated tags derived from it. No backend or external package was added.

The GitHub repository description was updated to “Independent bilingual knowledge library and personal writing by kyoobsidian.” No visibility, history or deployment settings were changed. The author approved committing and pushing the refactor on 2026-12-12; GitHub Actions records the resulting deployment status. The earlier convolution commit was separately authorized and deployed successfully before this refactor began.

## Files and architecture

| Area | Changed files |
| --- | --- |
| Identity and content | content/index.md, About.md, Blog/index.md; matching Vietnamese pages; Library/index.md, five subject overviews and convolution-arithmetic.md in both languages |
| Preservation | Ignored private/refactor-2026-12-12 snapshot, manifests, audit and per-note review records; retired source tree retained there |
| Policy | publication.config.json; plugins/publication-policy/; plugins/shared/publication.js |
| Validation | scripts/validate.mjs; scripts/lib/governance.mjs and publication.mjs; scripts/audit-public.mjs; scripts/noindex.mjs; inactive teaching-specific privacy exceptions retired; legitimate public upstream attribution exception retained |
| Regression tests | scripts/tests/bilingual.test.mjs, noindex.test.mjs, publication.test.mjs; scripts/test-publication-build.mjs |
| Configuration/CI | quartz.config.yaml, package.json and .github/workflows/deploy.yml; no dependency or pinned-runtime change |
| Templates | bilingual article, subject, study-guide and post templates; original templates preserved locally |
| Documentation | README.md, AGENTS.md, runbook, workflow, architecture, deployment, publication, migration, progress and validation reports |

The old URL tree is intentionally a breaking change, with no public mapping redirects. The complete filesystem diff shows retired files as removals because their preserved local copies are ignored. This is not permanent deletion or Git-history rewriting.

## Indexing configuration

Mode B is the committed default: public HTML carries noindex, follow; sitemap has zero URLs and RSS has zero items. Mode A permits eligible source pages to be indexed unless explicitly unlisted. Mode C permits editorial home/About/Blog pages and author-reviewed independent articles, keeping unreviewed articles and other designated pages noindex. Visibility requests cannot bypass publication gates or mode limits. Generated tag/folder/404 pages are conservative noindex.

The public site search index remains downloadable. Noindex is not authentication; compliant engines need crawling access to read it. Engines may retain older results, and noncompliant crawlers, Git history, repository search, forks, caches and Actions artifacts remain outside this control. Do not publish confidential or unauthorized material in the first place.

## Verification record

Final verification and browser outcomes are recorded in docs/validation-report.md. Actual build tests cover A, C and B with forced draft, pending, restricted and unpublished fixtures; none may appear in HTML, search, feeds or scripts. Unit tests cover publication and language rules, contradictory directives and known identifier/private-link families. Code checks distinguish active independent examples from the immutable archived examples.

## Remaining decisions and trade-offs

1. The retired corpus needs human source/rights review, and factual author review remains pending for all active pages. Automated triage has not established permission or legal status.
2. Withholding leaves substantially less material public. The original learning notes remain available locally for personal study; expanding the library requires genuine source review and independent explanation, not a bulk metadata change.
3. Old links will break. Redirects would preserve precisely the institutional identifiers this migration retires. The private map supports manual recovery without republishing old aliases.
4. Existing public Git history and older caches may still expose prior material after publication of the refactor. No history rewrite, removal request, cache purge or visibility change has been performed. Each of those remote remediation actions needs separate explicit approval.
5. Generic patterns cannot identify every person, private host or copyright issue. Legitimate citations can need manual exceptions; do not weaken detectors or remove attribution automatically.
6. Before a refactor commit, stage the intended migration and run the tracked/staged audit on that exact tree. The earlier temporary candidate-index audit is preliminary validation; it does not replace auditing the real staged tree.
7. The author approved publication of this identity migration separately from the earlier convolution lesson. Mode C should be enabled only when the author has approved the articles it would index. Restoring retired material still requires source and rights review.
