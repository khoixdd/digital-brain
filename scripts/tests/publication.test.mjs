import test from "node:test"
import assert from "node:assert/strict"
import {
  canPublish,
  isIndexable,
  robotsFor,
  feedDocuments,
} from "../../plugins/shared/publication.js"
import { governanceFindings } from "../lib/governance.mjs"
import render from "preact-render-to-string"
import { LocalizedRecentNotes } from "../../plugins/localized-recent-notes/dist/components.js"
import { PublicationGate } from "../../plugins/publication-policy/dist/index.js"

const article = {
  note_id: "test-article",
  lang: "en",
  publish: true,
  content_status: "complete",
  copyright_review: "cleared",
  source_type: "independent",
  rights_basis: "Original explanation and synthetic example created for this library.",
  review_status: "unreviewed",
  visibility: "default",
  type: "article",
  title: "Convolution",
  description: "An original example.",
}

test("publication follows the owner flag and keeps review/completeness informational", () => {
  assert.equal(canPublish(article), true)
  for (const patch of [
    { publish: "true" },
    { publish: false },
    { copyright_review: undefined },
    { rights_basis: "" },
    { source_type: "unknown" },
    { review_status: undefined },
    { visibility: "unknown" },
  ])
    assert.equal(canPublish({ ...article, ...patch }), false, JSON.stringify(patch))
  for (const patch of [
    { content_status: "draft" },
    { content_status: "stub" },
    { copyright_review: "pending", rights_basis: undefined },
    { copyright_review: "restricted", rights_basis: undefined },
  ])
    assert.equal(canPublish({ ...article, ...patch }), true)
  assert.equal(canPublish(undefined), false)
})
test("Quartz gate respects published pending/draft notes and fails explicitly on unsafe metadata", () => {
  const gate = PublicationGate()
  const file = (data) => [{}, { data: { relativePath: "Library/example.md", frontmatter: data } }]
  assert.equal(gate.shouldPublish({}, file(article)), true)
  assert.equal(
    gate.shouldPublish({}, file({ ...article, copyright_review: "pending", publish: true })),
    true,
  )
  assert.equal(
    gate.shouldPublish({}, file({ ...article, content_status: "draft", publish: true })),
    true,
  )
  assert.throws(() => gate.shouldPublish({}, file({ ...article, title: ["CS", "420"].join("") })))
  assert.throws(() =>
    gate.shouldPublish(
      {},
      file({ ...article, description: ["privacy-probe", "example.test"].join("@") }),
    ),
  )
  assert.equal(gate.shouldPublish({}, file({ ...article, publish: false })), false)
  assert.throws(() => gate.shouldPublish({}, file({ ...article, title: undefined })))
  assert.equal(
    gate.shouldPublish({}, [{}, { data: { relativePath: "private/source.pdf" } }]),
    false,
  )
})
test("all three indexing modes respect eligibility and explicit unlisted status", () => {
  assert.equal(isIndexable(article, "A"), true)
  assert.equal(isIndexable(article, "B"), false)
  assert.equal(isIndexable(article, "C"), false)
  assert.equal(isIndexable({ ...article, review_status: "reviewed" }, "C"), true)
  assert.equal(isIndexable({ ...article, type: "home" }, "C"), true)
  assert.equal(isIndexable({ ...article, type: "subject" }, "C"), false)
  assert.equal(isIndexable({ ...article, type: "page" }, "C"), false)
  for (const mode of ["A", "B", "C"]) {
    assert.equal(
      isIndexable({ ...article, visibility: "unlisted", review_status: "reviewed" }, mode),
      false,
    )
    assert.equal(isIndexable({ ...article, visibility: "indexable", publish: false }, mode), false)
  }
  assert.equal(isIndexable({ ...article, visibility: "indexable" }, "B"), false)
  assert.equal(
    isIndexable({ ...article, source_type: "lecture-derived", review_status: "reviewed" }, "C"),
    false,
  )
  assert.throws(() => robotsFor(article, "invalid"))
})
test("sitemap and RSS respect indexing mode and explicit unpublished decisions", () => {
  const pages = [
    { slug: "index", data: { ...article, type: "home" } },
    { slug: "Library/visible", data: { ...article, title: "A & B", review_status: "reviewed" } },
    { slug: "Library/draft", data: { ...article, content_status: "draft", publish: false } },
    {
      slug: "Library/restricted",
      data: { ...article, copyright_review: "restricted", publish: false },
    },
    { slug: "Library/unreviewed", data: article },
  ]
  const b = feedDocuments(pages, "example.invalid/library", "B")
  assert.equal(b.sitemap.includes("<url>"), false)
  assert.equal(b.rss.includes("<item>"), false)
  const c = feedDocuments(pages, "example.invalid/library", "C")
  assert.ok(c.sitemap.includes("/Library/visible"))
  assert.ok(c.rss.includes("A &amp; B"))
  assert.equal(c.rss.includes("unreviewed"), false)
  assert.equal(c.sitemap.includes("restricted"), false)
  assert.equal(c.sitemap.includes("/draft"), false)
})
test("governance flags internal identifiers and private links while allowing legitimate public citations", () => {
  const code = ["CS", "420"].join(""),
    name = ["2026", code, "Lecture", "CNN.pdf"].join("-")
  assert.ok(governanceFindings(code).some((f) => f.name.includes("identifier")))
  assert.ok(governanceFindings(name).some((f) => f.name.includes("filename")))
  assert.ok(
    governanceFindings("https://drive.google.com/file/d/example").some((f) =>
      f.name.includes("link"),
    ),
  )
  assert.equal(
    governanceFindings(
      "Stanford CS231n; MIT Press; https://docs.pytorch.org/; natural language processing",
    ).length,
    0,
  )
})

test("recent pages omit generated errors and withheld drafts", () => {
  const component = LocalizedRecentNotes()
  const html = render(
    component({
      fileData: { slug: "index" },
      allFiles: [
        { slug: "404", frontmatter: { title: "Generated error" } },
        { slug: "library/held", frontmatter: { ...article, publish: false, title: "Held draft" } },
        { slug: "library/visible", frontmatter: { ...article, title: "Visible guide" } },
      ],
      cfg: {},
    }),
  )
  assert.ok(html.includes("Visible guide"))
  assert.ok(!html.includes("Generated error"))
  assert.ok(!html.includes("Held draft"))
})
