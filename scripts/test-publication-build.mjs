#!/usr/bin/env node
// Integration test: use direct Quartz builds to prove gates work without validation hooks.
import fs from "node:fs"
import path from "node:path"
import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { ROOT, parseNote } from "./lib/notes.mjs"
import { robotsFor } from "../plugins/shared/publication.js"

const fixtures = [
  {
    name: "policy-draft-canary",
    content_status: "draft",
    copyright_review: "cleared",
    publish: true,
  },
  {
    name: "policy-pending-canary",
    content_status: "complete",
    copyright_review: "pending",
    publish: true,
  },
  {
    name: "policy-restricted-canary",
    content_status: "complete",
    copyright_review: "restricted",
    publish: true,
  },
  {
    name: "policy-unpublished-canary",
    content_status: "complete",
    copyright_review: "cleared",
    publish: false,
  },
]
const files = fixtures.map((f) =>
  path.join(ROOT, "content/Library/artificial-intelligence", f.name + ".md"),
)
for (const file of files) if (fs.existsSync(file)) throw new Error(`Refusing to overwrite ${file}`)
const run = (script, mode) =>
  execFileSync(process.execPath, script, {
    cwd: ROOT,
    env: { ...process.env, DIGITAL_BRAIN_INDEXING_MODE: mode },
    encoding: "utf8",
    maxBuffer: 16 << 20,
  })
function walk(dir) {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]))
}
try {
  for (let i = 0; i < fixtures.length; i++) {
    const f = fixtures[i]
    const data = {
      title: f.name,
      note_id: f.name,
      lang: "en",
      type: "article",
      subject: "artificial-intelligence",
      review_status: "unreviewed",
      source_type: "independent",
      rights_basis: "Original synthetic test fixture, never intended for publication.",
      visibility: "default",
      ...f,
    }
    fs.writeFileSync(
      files[i],
      "---\n" +
        Object.entries(data)
          .filter(([k]) => k !== "name")
          .map(([k, v]) => `${k}: ${JSON.stringify(v)}`)
          .join("\n") +
        "\n---\n\nPUBLICATION_CANARY_NEVER_EMIT\n",
    )
  }
  for (const mode of ["A", "C", "B"]) {
    run(["quartz/bootstrap-cli.mjs", "build"], mode)
    run(["scripts/noindex.mjs"], mode)
    run(["scripts/audit-public.mjs"], mode)
    for (const file of walk(path.join(ROOT, "public"))) {
      if (!/\.(html|json|xml|txt|js)$/.test(file)) continue
      const body = fs.readFileSync(file, "utf8")
      assert.ok(!body.includes("PUBLICATION_CANARY_NEVER_EMIT"), `canary leaked in ${file}`)
      for (const f of fixtures) assert.ok(!body.includes(f.name), `withheld slug leaked in ${file}`)
    }
    const article = fs.readFileSync(
      path.join(ROOT, "public/library/artificial-intelligence/convolution-arithmetic.html"),
      "utf8",
    )
    assert.ok(
      article.includes(
        `content="${robotsFor(parseNote("Library/artificial-intelligence/convolution-arithmetic.md").data, mode)}"`,
      ),
    )
    const sitemap = fs.readFileSync(path.join(ROOT, "public/sitemap.xml"), "utf8")
    const rss = fs.readFileSync(path.join(ROOT, "public/index.xml"), "utf8")
    const urls = [...sitemap.matchAll(/<loc>/g)].length,
      items = [...rss.matchAll(/<item>/g)].length
    if (mode === "B") {
      assert.equal(urls, 0)
      assert.equal(items, 0)
    } else assert.ok(urls > 0, "editorial pages should be indexable")
    assert.ok(!fs.existsSync(path.join(ROOT, "public/courses")), "obsolete URL tree emitted")
    console.log(
      `Mode ${mode}: ${urls} sitemap URLs, ${items} RSS items; four withheld fixtures absent from HTML, search, feeds and scripts.`,
    )
  }
} finally {
  for (const file of files) if (fs.existsSync(file)) fs.unlinkSync(file)
}
