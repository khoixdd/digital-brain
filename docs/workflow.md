# Workflow: adding and updating notes

For the overall order of work (new semester, new materials, posts, publishing) see
[runbook.md](runbook.md). This page details a single lecture note.

All commands assume Node 24.22.2 (`nvm use 24.22.2`) and the repository root.

## Add a lecture note

1. **Collect the sources.** Keep slides and syllabi outside the repository (for example in
   your course folder). Note the exact file names; they are cited in the note.
2. **Copy the template.**
   ```bash
   cp templates/en/lecture.md content/Courses/CS420/Lecture-1-2-Global-Search.md
   ```
   Fill in the frontmatter (`note_id`, `course`, `lecture`, `order`, `sources`, dates).
3. **Write the English note** in slide order, with slide references `(S12)` and
   `Supplementary` callouts for anything not in the slides (see AGENTS.md).
4. **Link it** from the course page table of contents and the "Lecture notes" list:
   `[[Courses/CS420/Lecture-1-2-Global-Search|Lecture 1.2]]` (inside a table, escape the pipe:
   `\|`).
5. **Translate.**
   ```bash
   cp templates/vi/lecture.md content/vi/Courses/CS420/Lecture-1-2-Global-Search.md
   ```
   Same `note_id`, same sections, formulas, code and link targets, with `vi/` links:
   `[[vi/Courses/CS420/Lecture-1-2-Global-Search|Bài 1.2]]`. Update the Vietnamese course page
   too.
6. **Record the sync** (only when the translation matches the English note):
   ```bash
   npm run i18n -- sync vi/Courses/CS420/Lecture-1-2-Global-Search.md vi/Courses/CS420/index.md
   ```
7. **Publish flag.** Set `publish: true` in both files when the note should be part of the
   site.
8. **Check and preview.**
   ```bash
   npm run verify
   npm run preview          # http://localhost:8080
   ```

## Update an English note

- Update the Vietnamese note in the same change and run `npm run i18n -- sync vi/<path>.md`, or
- run `npm run i18n -- mark-outdated` to flag the translation; the Vietnamese page then shows
  an "outdated translation" notice until it is updated and synced.

`npm run validate` fails if an English note changed while its translation is still marked
`current`, so a stale translation cannot slip through unnoticed.

## Organize a new course

1. Read the syllabus. Copy `templates/en/course.md` to `content/Courses/<CODE>/index.md` and
   fill overview, objectives, the lecture sequence (with deck names), references.
2. Add the course to `content/index.md` and `content/Courses/index.md`.
3. Translate to `content/vi/…`, then sync.
4. Without a syllabus, keep `content_status: stub` and the warning notice; do not guess the
   structure.

## Working with an AI agent

Give the agent the syllabus and slide paths and ask for one lecture at a time, for example:
"Write CS420 Lecture 1.2 from `…/2025-CS420-Lecture1-P2-GlobalSearch.pdf`, English and
Vietnamese, following AGENTS.md." Review the result against the slides, then set
`review_status: reviewed` yourself.

## Using Obsidian

Open the `content/` folder as a vault. In *Settings → Files and links*, set
"New link format" to **Absolute path in vault** so links match `[[Courses/…]]`.
