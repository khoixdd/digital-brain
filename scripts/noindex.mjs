#!/usr/bin/env node
// Idempotent production safeguard; the Quartz head hook also applies policy in preview.
import { readdir, readFile, writeFile } from "node:fs/promises"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { listNotes, parseNote } from "./lib/notes.mjs"
import { publicationConfig } from "./lib/publication.mjs"
import { robotsFor, publicSlug } from "../plugins/shared/publication.js"

export const ROBOTS_META = '<meta name="robots" content="noindex, follow">'
export function crawlerMetaTags(html) {
  const tags = []
  for (const match of html.matchAll(/<meta\b[^>]*>/gi)) {
    const attrs = {}
    for (const a of match[0].matchAll(
      /\s(name|content)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi,
    )) {
      attrs[a[1].toLowerCase()] = a[2] ?? a[3] ?? a[4]
    }
    if (["robots", "googlebot", "bingbot"].includes(attrs.name?.toLowerCase()))
      tags.push({ tag: match[0], name: attrs.name.toLowerCase(), value: attrs.content ?? "" })
  }
  return tags
}
export function applyRobots(html, directive) {
  let cleaned = html
  for (const { tag } of crawlerMetaTags(html)) cleaned = cleaned.replace(tag, "")
  return cleaned.replace(
    /<head(\s[^>]*)?>/i,
    (tag) => `${tag}<meta name="robots" content="${directive}">`,
  )
}
export const addNoindex = (html) => applyRobots(html, "noindex, follow")
export async function* htmlFiles(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const file = join(dir, entry.name)
    if (entry.isDirectory()) yield* htmlFiles(file)
    else if (entry.name.endsWith(".html")) yield file
  }
}
export async function enforceIndexing(dir = "public") {
  const { mode } = publicationConfig()
  const data = new Map(listNotes().map((rel) => [publicSlug(rel) + ".html", parseNote(rel).data]))
  let count = 0
  for await (const file of htmlFiles(dir)) {
    const rel = file.slice(dir.length + 1).replace(/\\/g, "/")
    const html = await readFile(file, "utf8")
    await writeFile(file, applyRobots(html, robotsFor(data.get(rel), mode)))
    count++
  }
  console.log(`Indexing mode ${mode}: normalized robots directives on ${count} HTML pages.`)
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await enforceIndexing(process.argv[2])
