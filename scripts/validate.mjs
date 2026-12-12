#!/usr/bin/env node
// Validate content/ before building: frontmatter, EN/VI pairing, links, translation
// freshness and consistency, publication flags and private data.
// Exit code 1 on any error. Usage: node scripts/validate.mjs
import {
  codeBlocks,
  displayMath,
  enPathOf,
  headingLevels,
  langOfPath,
  listNotes,
  parseNote,
  resolveLink,
  revisionOf,
  viPathOf,
  wikilinks,
} from "./lib/notes.mjs"
import { scan } from "./lib/privacy.mjs"
import { crawlerMetaTags } from "./noindex.mjs"
import { governanceFindings } from "./lib/governance.mjs"
import { publicationConfig } from "./lib/publication.mjs"
import {
  canPublish,
  SOURCE_TYPES,
  COPYRIGHT_REVIEWS,
  VISIBILITIES,
} from "../plugins/shared/publication.js"
publicationConfig()

const TYPES = ["home", "index", "page", "subject", "article", "post"]
const CONTENT_STATUS = ["complete", "draft", "stub"]
const REVIEW_STATUS = ["unreviewed", "reviewed"]
const TRANSLATION_STATUS = ["current", "outdated"]

let reviewPending = 0
const errors = []
const warnings = []
const error = (file, msg) => errors.push(`${file}: ${msg}`)
const warn = (file, msg) => warnings.push(`${file}: ${msg}`)

const files = listNotes()
const notes = new Map()
for (const rel of files) {
  try {
    notes.set(rel, parseNote(rel))
  } catch (e) {
    error(rel, "invalid frontmatter YAML (inspect the source locally)")
  }
}

const sameList = (a, b) => a.length === b.length && a.every((x, i) => x === b[i])

for (const [rel, { data, body, raw }] of notes) {
  if (!data) {
    error(rel, "missing YAML frontmatter")
    continue
  }
  const lang = langOfPath(rel)

  // Frontmatter
  for (const key of ["title", "note_id", "lang", "type", "content_status", "review_status"]) {
    if (data[key] === undefined || data[key] === "")
      error(rel, `missing frontmatter field "${key}"`)
  }
  if (typeof data.publish !== "boolean") error(rel, `"publish" must be true or false`)
  if (data.lang && data.lang !== lang)
    error(rel, `declared lang does not match its folder (${lang})`)
  if (data.type && !TYPES.includes(data.type))
    error(rel, `unknown type (allowed: ${TYPES.join(", ")})`)
  if (data.content_status && !CONTENT_STATUS.includes(data.content_status))
    error(rel, `content_status must be one of ${CONTENT_STATUS.join(", ")}`)
  if (data.review_status && !REVIEW_STATUS.includes(data.review_status))
    error(rel, `review_status must be one of ${REVIEW_STATUS.join(", ")}`)
  for (const key of ["source_type", "copyright_review", "visibility"]) {
    if (data[key] === undefined) error(rel, `missing governance metadata "${key}"`)
  }
  if (!SOURCE_TYPES.includes(data.source_type)) error(rel, "unknown source_type")
  if (!COPYRIGHT_REVIEWS.includes(data.copyright_review)) error(rel, "unknown copyright_review")
  if (!VISIBILITIES.includes(data.visibility)) error(rel, "unknown visibility")
  if (["subject", "article"].includes(data.type) && !data.subject)
    error(rel, "missing subject slug")
  if (data.publish === true && !canPublish(data))
    error(
      rel,
      "publication metadata is invalid; publish is the owner-controlled visibility flag, while review/completeness remain informational",
    )
  if (
    data.publish === true &&
    data.type === "article" &&
    data.content_status !== "stub" &&
    data.source_type !== "independent" &&
    (!Array.isArray(data.sources) || data.sources.length === 0)
  )
    error(rel, "referenced or derived content needs attributed sources")
  for (const key of [
    "semester",
    "course",
    "lecture",
    "aliases",
    "permalink",
    "robots",
    "noindex",
    "publication_status",
    "draft",
    "unlisted",
  ]) {
    if (data[key] !== undefined)
      error(rel, `legacy or conflicting field "${key}"; use subject and the publication policy`)
  }
  const identity = {
    path: rel,
    title: data.title,
    note_id: data.note_id,
    subject: data.subject,
    tags: data.tags,
  }
  for (const f of governanceFindings(JSON.stringify(identity)))
    error(rel, `public identity metadata needs correction (${f.name}); inspect locally`)
  const reviewFindings = governanceFindings(body + "\n" + JSON.stringify(data.sources ?? []))
  if (reviewFindings.length)
    warn(
      rel,
      `${reviewFindings.length} provenance/identity reference(s) need manual review; no automatic withholding`,
    )
  if (data.copyright_review !== "cleared") reviewPending++

  // Blog posts live in Blog/ (and vi/Blog/), dated and described.
  const inBlog = /^(vi\/)?Blog\//.test(rel)
  if (data.type === "post") {
    if (!inBlog) error(rel, "a post must live in content/Blog/ (or content/vi/Blog/)")
    if (!data.created) error(rel, 'a post needs "created" (its publication date)')
    if (!data.description) error(rel, 'a post needs a one-sentence "description"')
  } else if (inBlog && data.type !== "index") {
    error(rel, 'pages in Blog/ must have type "post"')
  }

  // Incomplete pages must say so visibly.
  if (data.content_status === "stub" && !/^> \[!warning\]/m.test(body))
    error(rel, "a stub must start with a visible `> [!warning]` notice")

  if (crawlerMetaTags(body).length)
    error(
      rel,
      "do not inject crawler meta tags in Markdown; use visibility and the publication policy",
    )

  // Private data in source notes.
  for (const f of scan(raw + "\n" + rel))
    error(rel, `possible private data (${f.name}) on line ${f.line} [value redacted]`)

  // Links
  for (const target of wikilinks(body)) {
    const resolved = resolveLink(target, files)
    if (!resolved) {
      error(
        rel,
        `broken link [[${target}]] (use root-relative paths, e.g. Library/artificial-intelligence/index)`,
      )
      continue
    }
    const targetLang = langOfPath(resolved)
    if (lang === "en" && targetLang === "vi")
      error(rel, `English note links to Vietnamese page [[${target}]]`)
    if (lang === "vi" && targetLang === "en" && notes.has(viPathOf(resolved)))
      error(
        rel,
        `links to English [[${target}]] although ${viPathOf(resolved)} exists; link the vi/ page`,
      )
    const targetData = notes.get(resolved)?.data
    if (canPublish(data) && targetData && !canPublish(targetData))
      error(rel, `published note links to unpublished note [[${target}]]`)
  }

  // Vietnamese translation rules
  if (lang === "vi") {
    const enRel = enPathOf(rel)
    const en = notes.get(enRel)
    if (!en?.data) {
      error(rel, `no English source note at content/${enRel} (English is canonical)`)
      continue
    }
    for (const key of [
      "note_id",
      "type",
      "subject",
      "content_status",
      "review_status",
      "publish",
      "source_type",
      "copyright_review",
      "rights_basis",
      "visibility",
    ]) {
      if (en.data[key] !== data[key])
        error(rel, `"${key}" differs from ${enRel}; inspect the metadata locally`)
    }
    for (const key of ["tags", "sources"]) {
      if (JSON.stringify(en.data[key] ?? []) !== JSON.stringify(data[key] ?? []))
        error(rel, `"${key}" differs from ${enRel}`)
    }
    if (!TRANSLATION_STATUS.includes(data.translation_status))
      error(rel, `translation_status must be one of ${TRANSLATION_STATUS.join(", ")}`)
    if (data.translation_status === "current") {
      const rev = revisionOf(en.body)
      if (String(data.source_revision) !== rev)
        error(
          rel,
          `translation is not synchronized with ${enRel}. ` +
            "Update the translation and run `npm run i18n -- sync " +
            rel +
            "`, " +
            "or run `npm run i18n -- mark-outdated`.",
        )
      if (!sameList(codeBlocks(body), codeBlocks(en.body)))
        error(rel, "code blocks differ from the English note")
      if (!sameList(displayMath(body), displayMath(en.body)))
        error(rel, "display formulas differ from the English note")
      if (!sameList(headingLevels(body), headingLevels(en.body)))
        error(rel, "section structure (## / ### headings) differs from the English note")
      const enLinks = wikilinks(en.body)
        .map((t) => resolveLink(t, files))
        .filter(Boolean)
      const viLinks = wikilinks(body)
        .map((t) => resolveLink(t, files))
        .filter(Boolean)
        .map(enPathOf)
      if (!sameList([...new Set(enLinks)].sort(), [...new Set(viLinks)].sort()))
        error(rel, "links to different pages than the English note")
    } else if (data.translation_status === "outdated") {
      warn(rel, "translation is marked outdated; the English page is the reference")
    }
  }
}

// Pairing: report English notes without a translation (they fall back to English).
const missing = files.filter((rel) => langOfPath(rel) === "en" && !notes.has(viPathOf(rel)))
for (const rel of missing)
  warn(rel, "no Vietnamese translation yet (site shows the English page with a notice)")

// Duplicate note IDs within one language.
for (const lang of ["en", "vi"]) {
  const seen = new Map()
  for (const [rel, { data }] of notes) {
    if (!data?.note_id || langOfPath(rel) !== lang) continue
    if (seen.has(data.note_id)) error(rel, `duplicate note_id (also ${seen.get(data.note_id)})`)
    seen.set(data.note_id, rel)
  }
}

const enCount = files.filter((f) => langOfPath(f) === "en").length
console.log(
  `Checked ${files.length} notes (${enCount} English, ${files.length - enCount} Vietnamese).`,
)
if (reviewPending)
  console.log(
    `Source review pending for ${reviewPending} notes; publication follows explicit publish flags.`,
  )
for (const w of warnings) console.log(`warning: ${w}`)
for (const e of errors) console.error(`error: ${e}`)
if (errors.length > 0) {
  console.error(`\n${errors.length} error(s).`)
  process.exit(1)
}
console.log(warnings.length ? `OK with ${warnings.length} warning(s).` : "OK.")
