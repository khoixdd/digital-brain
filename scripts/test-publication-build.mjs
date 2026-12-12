#!/usr/bin/env node
// Direct-build regression: review labels must not silently hide owner-published notes.
import fs from "node:fs"
import path from "node:path"
import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { ROOT, parseNote } from "./lib/notes.mjs"
import { robotsFor } from "../plugins/shared/publication.js"

const fixtures = [
  {
    name: "policy-visible-draft",
    content_status: "draft",
    copyright_review: "pending",
    publish: true,
  },
  {
    name: "policy-visible-pending",
    content_status: "complete",
    copyright_review: "pending",
    publish: true,
  },
  {
    name: "policy-owner-hidden-pending",
    content_status: "complete",
    copyright_review: "pending",
    publish: false,
  },
  {
    name: "policy-owner-hidden-cleared",
    content_status: "complete",
    copyright_review: "cleared",
    publish: false,
  },
]
const folder = "Library/artificial-intelligence/"
const files = fixtures.map((f) => path.join(ROOT, "content", folder, f.name + ".md"))
for (const file of files) if (fs.existsSync(file)) throw new Error(`Refusing to overwrite ${file}`)
const run = (script, mode) =>
  execFileSync(process.execPath, script, {
    cwd: ROOT,
    env: { ...process.env, DIGITAL_BRAIN_INDEXING_MODE: mode },
    encoding: "utf8",
    maxBuffer: 32 << 20,
  })
const walk = (dir) =>
  fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]))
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
      rights_basis: "Original synthetic test fixture created for this regression.",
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
        "\n---\n\nOwner-controlled publication regression fixture.\n",
    )
  }
  for (const mode of ["A", "C", "B"]) {
    run(["quartz/bootstrap-cli.mjs", "build"], mode)
    run(["scripts/noindex.mjs"], mode)
    run(["scripts/audit-public.mjs"], mode)
    const index = JSON.parse(
      fs.readFileSync(path.join(ROOT, "public/static/contentIndex.json"), "utf8"),
    )
    for (const f of fixtures) {
      const slug = folder.toLowerCase() + f.name
      assert.equal(fs.existsSync(path.join(ROOT, "public", slug + ".html")), f.publish, slug)
      assert.equal(Boolean(index[slug]), f.publish, slug)
    }
    for (const file of walk(path.join(ROOT, "public"))) {
      if (!/\.(html|json|xml|txt|js)$/.test(file)) continue
      const body = fs.readFileSync(file, "utf8")
      for (const f of fixtures.filter((f) => !f.publish))
        assert.ok(!body.includes(f.name), `owner-hidden article leaked into ${file}`)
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
    const sitemap = fs.readFileSync(path.join(ROOT, "public/sitemap.xml"), "utf8"),
      rss = fs.readFileSync(path.join(ROOT, "public/index.xml"), "utf8")
    const urls = [...sitemap.matchAll(/<loc>/g)].length,
      items = [...rss.matchAll(/<item>/g)].length
    if (mode === "B") {
      assert.equal(urls, 0)
      assert.equal(items, 0)
    } else assert.ok(urls > 0)
    assert.ok(
      !fs.existsSync(path.join(ROOT, "public/courses")),
      "obsolete institutional URL tree emitted",
    )
    console.log(
      `Mode ${mode}: published draft/pending fixtures visible in HTML and search; owner-hidden fixtures absent; ${urls} sitemap URLs, ${items} RSS items.`,
    )
  }
} finally {
  for (const file of files) if (fs.existsSync(file)) fs.unlinkSync(file)
  // Leave a real complete build, never published fixture artifacts.
  run(["quartz/bootstrap-cli.mjs", "build"], "B")
  run(["scripts/noindex.mjs"], "B")
  run(["scripts/audit-public.mjs"], "B")
}
