# Runbook: new semester, new materials, new posts

The checklist for whoever adds content next, whether that is the owner, Claude, or another AI
agent. Read [AGENTS.md](../AGENTS.md) first: it holds the rules. This file gives the order of
work. Details of a single lecture note are in [workflow.md](workflow.md).

## 0. Setup (once per machine)

```bash
nvm install 24.22.2 && nvm use 24.22.2
npm ci
npm run verify            # must pass before you start
```

Original materials (slides, syllabi, books, assignments) stay **outside** this repository, in
one folder per semester and course, for example `<materials-root>/Year3/Sem1/<course>/`.
Tell the agent where that folder is; never copy its files into `content/`.

## 1. A new semester starts

1. **Collect materials.** Put each course's syllabus and slides in its own folder under the
   semester folder.
2. **Create each course page.**
   ```bash
   mkdir -p content/Courses/<CODE> content/vi/Courses/<CODE>
   cp templates/en/course.md content/Courses/<CODE>/index.md
   cp templates/vi/course.md content/vi/Courses/<CODE>/index.md
   ```
   Fill it from the syllabus (overview, objectives, lecture sequence with deck names,
   references) and set `semester: <YYYY-YYYY-HKn>`. Without a syllabus the page stays a stub
   with a `> [!warning]` notice: never invent the course structure.
   Courses without a code use a descriptive folder name such as `Political-Economy`.
3. **List the semester.**
   - `content/Courses/index.md`: add a new `## <YYYY–YYYY>, semester <n> (HK<n>)` section
     **above** the previous one, with the table of its courses.
   - `content/index.md`: replace the "This semester" list with the new courses. Earlier
     semesters stay reachable from the Courses page.
   - Do the same in `content/vi/…`.
4. **Track progress.** Add a section per course to [progress.md](progress.md): the syllabus
   file, then one row per deck (`# | Deck | Slides | Status`). Record slide errata there too.
5. **Check.** `npm run validate`, then commit and push (section 5).

## 2. New materials for an existing course

Work one deck at a time, **in syllabus order**:

1. Read the syllabus section, then every slide of the deck (render slides as images when the
   text loses formulas or figures).
2. Write the English note from `templates/en/lecture.md` (file name
   `Lecture-<n>-<m>-<Slug>.md`), following AGENTS.md "Writing a lecture note": slide
   citations **(S12)**, **Supplementary** callouts for anything not in the slides, worked
   examples, misconceptions, summary, review questions, references.
3. Run every code block (`npm run check:code`) and recompute every number.
4. Write the Vietnamese note, then `npm run i18n -- sync vi/<path>.md`.
5. Link the note from the course page (table of contents and lecture list, EN and VI) and
   update the exam-preparation page if the course has one.
6. Set the deck's row in progress.md to `done`.

Courses that are not lecture-based keep their own sub-folders, as CS418 does: `Seminar/` (one
note per group presentation, plus a review page) and `Coursera/` (one note per video lecture
folder). Project folders hold **theory only**, never a solution.

## 3. A blog post

Posts are the owner's own writing: experience, lessons, opinions. An agent may translate,
proofread or format a post, but does not invent the owner's experiences or opinions.

1. Copy the template:
   ```bash
   cp templates/en/post.md content/Blog/2027-01-15-What-I-Learned-in-HK1.md
   ```
   File names start with the date (`YYYY-MM-DD-Title-Words.md`); `note_id` is
   `post-<yyyy>-<mm>-<slug>`; fill `title`, `description` (one sentence) and `created`.
2. Write the post. A post may be drafted in Vietnamese: the agent then writes the English
   version at the path above, and the Vietnamese one at the same path under
   `content/vi/Blog/`, and runs `npm run i18n -- sync vi/Blog/<file>.md`.
3. Set `publish: true` when it is ready, and `review_status: reviewed` once the owner has
   re-read it.
4. The Blog page lists posts automatically, newest first. Same privacy rules as notes: no
   grades, exam content, assignment solutions, or names and IDs of other students.

## 4. Before every commit

```bash
npm run validate
npm run test:site
npm run check:code
npm run verify
git add -A && npm run audit:public -- --require-git
git diff --cached --stat            # review: only the files you meant to change
```

Report failures as they are; do not commit with a failing check. Never commit
`quartz.lock.json`, original materials, or `private/`. Do not run `quartz sync`.

## 5. Publish

The site deploys from `main` of the public repository
[khoixdd/digital-brain](https://github.com/khoixdd/digital-brain) (see
[deployment.md](deployment.md)):

```bash
git commit -m "CS420: add Lecture 7.1 — Convolutional Neural Networks"
git push
```

GitHub Actions validates, builds and deploys in about two minutes; the run is listed under
**Actions**. An agent commits and pushes only with the owner's approval.

## 6. Rename the site

The site name (now **kyoobsidian**) appears in three places: `pageTitle` and `pageTitleSuffix` in
`quartz.config.yaml` (the name at the top left and in browser tabs), and the `title` of
`content/index.md` and `content/vi/index.md` (the home page heading). Footer links are under
`@quartz-community/footer` in the same file. Changing the address
(`khoixdd.github.io/digital-brain`) means renaming the repository and updating the
`PAGES_BASE_URL` variable; see deployment.md.

## 7. Prompts to give an agent

Copy, adjust the paths, and paste:

- *New semester:* "Read AGENTS.md and docs/runbook.md. New semester HK2 2026–2027; materials
  are in `<folder>`. Create the course pages from the syllabi (section 1 of the runbook), add
  the semester to the Courses page and home page, and add progress.md sections. Do not write
  lecture notes yet. Show me the diff before committing."
- *Lecture notes:* "Read AGENTS.md and docs/runbook.md. Write the CS420 notes for the decks in
  `<folder>` in syllabus order, English and Vietnamese, one deck at a time, updating
  progress.md after each. Run all checks. Ask before committing."
- *Post:* "Here is my draft (Vietnamese). Make it a post following docs/runbook.md section 3:
  fix the grammar but keep my wording and opinions, write the English version, and do not add
  anything I did not say."

## 8. Things that are out of scope

No knowledge graph, concept databases, spaced repetition, grade or deadline tracking, or AI
search (AGENTS.md "Current scope"). Prefer writing notes over writing software.
