// Shared helpers for the content scripts (validate, i18n, audit).
import crypto from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import YAML from "yaml"

export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..")
export const CONTENT = path.join(ROOT, "content")
export const VI_DIR = "vi"

/** Recursively list Markdown files under content/, as POSIX paths relative to content/. */
export function listNotes(dir = CONTENT, base = "") {
  const out = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".") || entry.name === "private") continue
    const rel = base ? `${base}/${entry.name}` : entry.name
    const abs = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...listNotes(abs, rel))
    else if (entry.name.endsWith(".md")) out.push(rel)
  }
  return out.sort()
}

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/

/** Split a note into { data, body, raw }. Throws on invalid YAML. */
export function parseNote(rel) {
  const raw = fs.readFileSync(path.join(CONTENT, rel), "utf8")
  const match = raw.match(FRONTMATTER)
  if (!match) return { data: null, body: raw, raw }
  return { data: YAML.parse(match[1]) ?? {}, body: raw.slice(match[0].length), raw }
}

export const langOfPath = (rel) => (rel.startsWith(`${VI_DIR}/`) ? "vi" : "en")
export const enPathOf = (rel) => (langOfPath(rel) === "vi" ? rel.slice(VI_DIR.length + 1) : rel)
export const viPathOf = (rel) => (langOfPath(rel) === "vi" ? rel : `${VI_DIR}/${rel}`)

/**
 * Revision of an English note: hash of its body (frontmatter excluded), so that
 * editing dates or flags does not mark translations outdated.
 */
export function revisionOf(body) {
  const normalized = body.replace(/\r\n/g, "\n").trim()
  return crypto.createHash("sha256").update(normalized).digest("hex").slice(0, 12)
}

/** Remove blockquote/callout prefixes so fenced blocks inside callouts are found. */
const unquote = (body) => body.replace(/^(?:> ?)+/gm, "")

/** Fenced code blocks (including mermaid), in order. */
export function codeBlocks(body) {
  const blocks = []
  const re = /^(```+|~~~+)([^\n]*)\n([\s\S]*?)^\1[ \t]*$/gm
  for (const m of unquote(body).matchAll(re)) blocks.push(`${m[2].trim()}\n${m[3]}`)
  return blocks
}

/** Body with fenced code and inline code removed (for link and math scanning). */
export function stripCode(body) {
  return unquote(body)
    .replace(/^(```+|~~~+)[^\n]*\n[\s\S]*?^\1[ \t]*$/gm, "")
    .replace(/`[^`\n]*`/g, "")
}

/** Display math blocks ($$ … $$), whitespace-normalized, in order. */
export function displayMath(body) {
  return [...stripCode(body).matchAll(/\$\$([\s\S]*?)\$\$/g)].map((m) => m[1].replace(/\s+/g, " ").trim())
}

/** Headings of level 2 and 3, as levels only (titles differ by language). */
export function headingLevels(body) {
  return [...stripCode(body).matchAll(/^(#{2,3}) \S/gm)].map((m) => m[1].length)
}

/** Wikilink targets: [[target]], [[target|alias]], [[target#heading]], ![[embed]]. */
export function wikilinks(body) {
  const links = []
  for (const m of stripCode(body).matchAll(/!?\[\[([^\]\n]+?)\]\]/g)) {
    const inner = m[1].replace(/\\\|/g, "|")
    const target = inner.split("|")[0].split("#")[0].trim()
    if (target) links.push(target)
  }
  return links
}

/** Resolve a root-relative wikilink target to a content file (case-insensitive, like Quartz slugs). */
export function resolveLink(target, files) {
  const clean = target.replace(/^\/+/, "").replace(/\.md$/i, "")
  const candidates = [`${clean}.md`, `${clean}/index.md`].map((c) => c.toLowerCase())
  return files.find((f) => candidates.includes(f.toLowerCase())) ?? null
}

/** Rewrite scalar frontmatter keys in place, keeping the rest of the file untouched. */
export function setFrontmatter(raw, updates) {
  const match = raw.match(FRONTMATTER)
  if (!match) throw new Error("note has no frontmatter")
  let fm = match[1]
  for (const [key, value] of Object.entries(updates)) {
    const line = `${key}: ${value}`
    const re = new RegExp(`^${key}:.*$`, "m")
    fm = re.test(fm) ? fm.replace(re, line) : `${fm}\n${line}`
  }
  return raw.replace(match[1], fm)
}
