#!/usr/bin/env node
// Privacy audit.
//   node scripts/audit-public.mjs                 audit the built site in public/
//   node scripts/audit-public.mjs --require-git   also audit files tracked or staged in Git
// Exit code 1 on any finding.
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { listNotes, parseNote, ROOT, stripCode } from "./lib/notes.mjs"
import { scan } from "./lib/privacy.mjs"
import { governanceFindings } from "./lib/governance.mjs"
import { publicationConfig } from "./lib/publication.mjs"
import {
  canPublish,
  isIndexable,
  robotsFor,
  publicSlug,
  pagePath,
  feedDocuments,
} from "../plugins/shared/publication.js"
import YAML from "yaml"
import { crawlerMetaTags } from "./noindex.mjs"

const PUBLIC = path.join(ROOT, "public")
const TEXT = /\.(html|json|xml|js|css|txt|md|ya?ml|mjs|ts|tsx)$/i
const FORBIDDEN_FILE = /(^|\/)(\.env(\..*)?|.*\.(pem|key)|.*\.secret\..*)$/i
const ORIGINAL_DOC = /\.(pdf|pptx?|docx?|xlsx?|zip)$/i
const reviewWarnings = []
const findings = []
const report = (where, msg) => findings.push(`${where}: ${msg}`)

function walk(dir, base = "") {
  const out = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = base ? `${base}/${entry.name}` : entry.name
    if (entry.isDirectory()) out.push(...walk(path.join(dir, entry.name), rel))
    else out.push(rel)
  }
  return out
}

// 1. Built site
if (!fs.existsSync(path.join(PUBLIC, "index.html"))) {
  console.error("public/index.html not found: run `npm run build` first.")
  process.exit(1)
}
const built = walk(PUBLIC)
const { mode, approved_assets } = publicationConfig()
const notes = new Map(listNotes().map((rel) => [publicSlug(rel), parseNote(rel).data]))
for (const rel of built) {
  if (FORBIDDEN_FILE.test(rel)) report(`public/${rel}`, "secret-like file in the published site")
  if (ORIGINAL_DOC.test(rel))
    report(`public/${rel}`, "document file in the published site (original course material?)")
  if (/(^|\/)private\//i.test(rel))
    report(`public/${rel}`, "file from a private folder in the published site")
  if (!TEXT.test(rel)) continue
  const text = fs.readFileSync(path.join(PUBLIC, rel), "utf8")
  for (const f of governanceFindings(rel + "\n" + text))
    reviewWarnings.push(`${f.name} in public/${rel}`)
  if (rel.endsWith(".html")) {
    const tags = crawlerMetaTags(text)
    const expected = robotsFor(notes.get(rel.replace(/\.html$/, "")), mode)
    if (tags.length !== 1 || tags[0].name !== "robots" || tags[0].value !== expected)
      report(`public/${rel}`, "missing or contradictory robots directive")
  }
  for (const f of scan(fs.readFileSync(path.join(PUBLIC, rel), "utf8")))
    report(`public/${rel}:${f.line}`, `${f.name} [value redacted]`)
}

// Unpublished notes must not have been emitted.
const slugOf = (rel) => rel.replace(/\.md$/, "").toLowerCase().replace(/ /g, "-")
for (const rel of listNotes()) {
  const { data } = parseNote(rel)
  if (canPublish(data)) continue
  const slug = slugOf(rel)
  const outputs = slug.endsWith("/index")
    ? [`${slug}.html`]
    : [`${slug}.html`, `${slug}/index.html`]
  for (const out of outputs)
    if (fs.existsSync(path.join(PUBLIC, out)))
      report(`public/${out}`, `emitted from unpublished note content/${rel}`)
}
// The index, sitemap and feed must agree with source policy, not merely omit HTML pages.
const indexPath = path.join(PUBLIC, "static/contentIndex.json")
const index = JSON.parse(fs.readFileSync(indexPath, "utf8"))
const generatedTags = new Set(["tags/index"])
for (const rel of listNotes()) {
  const { data, body } = parseNote(rel)
  if (!canPublish(data)) continue
  // Quartz also turns inline hashtags in prose into generated tag pages.
  const inline = [...stripCode(body).matchAll(/(?:^|\s)#([\p{L}\p{N}_/-]+)/gu)].map((m) => m[1])
  for (const tag of [...(data.tags ?? []), ...inline]) {
    const parts = String(tag).split("/")
    for (let i = 1; i <= parts.length; i++)
      generatedTags.add(publicSlug("tags/" + parts.slice(0, i).join("/")))
  }
}
for (const [slug, entry] of Object.entries(index)) {
  const source = notes.get(slug)
  if (source ? !canPublish(source) : !generatedTags.has(slug))
    report(
      `contentIndex:${slug}`,
      "index entry is not an eligible published source or derived tag page",
    )
  if (entry.filePath && /(^|\/)(private|withheld(?:-[^/]+)?)(\/|$)/i.test(entry.filePath))
    report(`contentIndex:${slug}`, "private source path")
}
for (const [slug, data] of notes)
  if (canPublish(data) && !index[slug])
    report(`contentIndex:${slug}`, "published source missing from search index")
const cfg = YAML.parse(fs.readFileSync(path.join(ROOT, "quartz.config.yaml"), "utf8"))
const expectedFeeds = feedDocuments(
  [...notes].filter(([, data]) => canPublish(data)).map(([slug, data]) => ({ slug, data })),
  cfg.configuration.baseUrl,
  mode,
)
for (const [file, expected] of [
  ["sitemap.xml", expectedFeeds.sitemap],
  ["index.xml", expectedFeeds.rss],
]) {
  const output = path.join(PUBLIC, file)
  if (!fs.existsSync(output) || fs.readFileSync(output, "utf8") !== expected)
    report(`public/${file}`, "does not match publication/indexing policy")
}
if (
  fs.existsSync(path.join(PUBLIC, "robots.txt")) &&
  /Disallow:\s*\//i.test(fs.readFileSync(path.join(PUBLIC, "robots.txt"), "utf8"))
)
  report("robots.txt", "blocks crawling needed to read noindex")
console.log(`Audited ${built.length} files in public/.`)

// 2. Current repository-owned content, documentation and templates (not ignored archives).
for (const dir of ["content", "docs", "templates"]) {
  for (const rel of walk(path.join(ROOT, dir))) {
    if (!TEXT.test(rel)) continue
    const text = fs.readFileSync(path.join(ROOT, dir, rel), "utf8")
    for (const f of governanceFindings(text)) reviewWarnings.push(`${f.name} in ${dir}/${rel}`)
  }
}
for (const file of ["README.md", "AGENTS.md", "quartz.config.yaml"]) {
  for (const f of governanceFindings(fs.readFileSync(path.join(ROOT, file), "utf8")))
    reviewWarnings.push(`${f.name} in ${file}`)
}

// 3. Files tracked or staged in Git
if (process.argv.includes("--require-git")) {
  let tracked
  try {
    tracked = execFileSync("git", ["ls-files", "--cached", "-z"], { cwd: ROOT, encoding: "utf8" })
      .split("\0")
      .filter(Boolean)
  } catch {
    console.error("--require-git: this folder is not a Git repository (run `git init` first).")
    process.exit(1)
  }
  const ownFiles = tracked.filter(
    (f) => !f.startsWith("quartz/") && !f.startsWith("node_modules/") && f !== "package-lock.json",
  )
  for (const rel of tracked) {
    if (FORBIDDEN_FILE.test(rel)) report(rel, "secret-like file is tracked or staged")
    if (/(^|\/)private\//i.test(rel)) report(rel, "file from private/ is tracked or staged")
    if (ORIGINAL_DOC.test(rel) && !rel.startsWith("quartz/"))
      report(
        rel,
        "document file is tracked or staged (keep course originals outside the repository)",
      )
  }
  for (const rel of ownFiles) {
    if (!TEXT.test(rel) || !fs.existsSync(path.join(ROOT, rel))) continue
    const text = execFileSync("git", ["show", `:${rel}`], {
      cwd: ROOT,
      encoding: "utf8",
      maxBuffer: 64 << 20,
    })
    for (const f of scan(text)) report(`${rel}:${f.line} (staged)`, `${f.name} [value redacted]`)
    if (/^(?:content|docs|templates)\//.test(rel) || ["README.md", "AGENTS.md"].includes(rel)) {
      for (const f of governanceFindings(rel + "\n" + text))
        reviewWarnings.push(`${f.name} in staged ${rel}`)
    }
  }
  console.log(
    `Audited ${tracked.length} tracked/staged files (${ownFiles.length} scanned for private data).`,
  )
}

if (reviewWarnings.length)
  console.log(
    `${reviewWarnings.length} provenance/identity reference match(es) flagged for manual review; none withheld automatically.`,
  )
for (const f of findings) console.error(`finding: ${f}`)
if (findings.length) {
  console.error(
    `\n${findings.length} privacy finding(s). Nothing should be published or committed until they are resolved.`,
  )
  process.exit(1)
}
console.log("No privacy findings.")
