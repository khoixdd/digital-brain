#!/usr/bin/env node
// Add <meta name="robots" content="noindex, nofollow"> to every built HTML page so search
// engines do not list the site. Anyone with the link can still open it. Runs after
// `npm run build` (npm "postbuild"). robots.txt cannot do this for a project site under a
// sub-path (e.g. user.github.io/digital-brain/), because crawlers only read /robots.txt.
import { readdir, readFile, writeFile } from "node:fs/promises"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

export const ROBOTS_META = '<meta name="robots" content="noindex, nofollow">'

export function addNoindex(html) {
  if (html.includes('name="robots"')) return html
  return html.replace(/<head(\s[^>]*)?>/i, (tag) => `${tag}${ROBOTS_META}`)
}

async function* htmlFiles(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) yield* htmlFiles(path)
    else if (entry.name.endsWith(".html")) yield path
  }
}

async function main(dir = "public") {
  let changed = 0
  for await (const file of htmlFiles(dir)) {
    const html = await readFile(file, "utf8")
    const out = addNoindex(html)
    if (out !== html) {
      await writeFile(file, out)
      changed++
    }
  }
  console.log(`noindex: added robots meta to ${changed} page(s) in ${dir}/`)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await main(process.argv[2])
}
