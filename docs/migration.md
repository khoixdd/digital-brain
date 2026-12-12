> **Superseded visibility decision (2026-12-12):** the owner requested restoration of the full study collection. The notes are now restored under the new subject paths. Keep the original snapshot untouched; do not automatically withhold pending/unreviewed content. See [restoration-report.md](restoration-report.md).

# Identity and URL migration

The public structure moves from institutional/term-based course folders to `Library/<descriptive-subject>/`. Titles, tags, note identities and navigation in the active library use subject names. This is a breaking URL migration: old course paths and their case variants are deliberately not redirected or emitted as aliases. Do not add them back merely to retain search discovery.

The new subjects are Programming & Algorithmic Thinking, Software Engineering Foundations, Artificial Intelligence Foundations, Natural Language Processing and Information Retrieval. Foundations of Political Economy remains a future subject: no empty public page is created without an article. Topic paths use descriptive names; preserve prerequisite order within a subject.

## Preserved originals

Before edits, all 201 Markdown notes were copied byte-for-byte to `private/refactor-2026-12-12/snapshot/content/`, with a SHA-256 manifest. The full prior repository-owned docs/templates/scripts/config are also preserved there. The retired course tree was moved, without rewriting its text, into `withheld-en/` and `withheld-vi/` beside the snapshot. This includes the newly added convolution lecture. There is no permanent deletion of study material.

The detailed before-audit and per-note review register, including internal old-to-new mappings and original citations, stay in that ignored directory. They must not be committed or uploaded. The public Git history still contains the earlier versions; ignoring current copies does not make past commits private. Original source documents were not copied into the repository.

The snapshot/content tree retains the original vault-relative links for private reading. Work on a copy when reviewing or editing; preserve the checksum-verified snapshot.

## Recovery and review

1. Verify hashes in snapshot-manifest.json before using an original; never edit the immutable snapshot.
2. Copy one original into an ignored private working draft and consult its genuine sources.
3. Review rights, adapted figures, copied examples, examination/assignment content and personal information. Public availability alone is insufficient permission.
4. Create a public topic article only when attribution and a rights basis can be established. Reorganize around concepts and use independently developed explanations/examples where appropriate; do not merely rename a close paraphrase.
5. Preserve source credit. If it would expose confidential material, keep the article withheld.
6. Translate, check code/numbers, validate links and metadata, then request author review and publication approval.

Restoring the complete collection was explicitly authorized by the owner. Retain lecture-derived/pending metadata; do not mark the collection independent. The exact migration map remains local because publishing it in the repository would expose the identifiers this migration removes from the active tree.
