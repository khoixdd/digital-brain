#!/usr/bin/env node
// Privacy audit.
//   node scripts/audit-public.mjs                 audit the built site in public/
//   node scripts/audit-public.mjs --require-git   also audit files tracked or staged in Git
// Exit code 1 on any finding.
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { listNotes, parseNote, ROOT } from "./lib/notes.mjs"
import { scan } from "./lib/privacy.mjs"

const PUBLIC = path.join(ROOT, "public")
const TEXT = /\.(html|json|xml|js|css|txt|md|ya?ml|mjs|ts|tsx)$/i
const FORBIDDEN_FILE = /(^|\/)(\.env(\..*)?|.*\.(pem|key)|.*\.secret\..*)$/i
const ORIGINAL_DOC = /\.(pdf|pptx?|docx?|xlsx?|zip)$/i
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
for (const rel of built) {
  if (FORBIDDEN_FILE.test(rel)) report(`public/${rel}`, "secret-like file in the published site")
  if (ORIGINAL_DOC.test(rel)) report(`public/${rel}`, "document file in the published site (original course material?)")
  if (/(^|\/)private\//i.test(rel)) report(`public/${rel}`, "file from a private folder in the published site")
  if (!TEXT.test(rel)) continue
  for (const f of scan(fs.readFileSync(path.join(PUBLIC, rel), "utf8")))
    report(`public/${rel}:${f.line}`, `${f.name}: ${f.match}`)
}

// Unpublished notes must not have been emitted.
const slugOf = (rel) => rel.replace(/\.md$/, "").toLowerCase().replace(/ /g, "-")
for (const rel of listNotes()) {
  const { data } = parseNote(rel)
  if (data?.publish === true) continue
  const slug = slugOf(rel)
  const outputs = slug.endsWith("/index") ? [`${slug}.html`] : [`${slug}.html`, `${slug}/index.html`]
  for (const out of outputs) if (fs.existsSync(path.join(PUBLIC, out))) report(`public/${out}`, `emitted from unpublished note content/${rel}`)
}
console.log(`Audited ${built.length} files in public/.`)

// 2. Files tracked or staged in Git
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
    if (ORIGINAL_DOC.test(rel) && !rel.startsWith("quartz/")) report(rel, "document file is tracked or staged (keep course originals outside the repository)")
  }
  for (const rel of ownFiles) {
    if (!TEXT.test(rel) || !fs.existsSync(path.join(ROOT, rel))) continue
    const text = execFileSync("git", ["show", `:${rel}`], { cwd: ROOT, encoding: "utf8", maxBuffer: 64 << 20 })
    for (const f of scan(text)) report(`${rel}:${f.line} (staged)`, `${f.name}: ${f.match}`)
  }
  console.log(`Audited ${tracked.length} tracked/staged files (${ownFiles.length} scanned for private data).`)
}

for (const f of findings) console.error(`finding: ${f}`)
if (findings.length) {
  console.error(`\n${findings.length} privacy finding(s). Nothing should be published or committed until they are resolved.`)
  process.exit(1)
}
console.log("No privacy findings.")
