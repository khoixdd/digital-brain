import assert from "node:assert/strict"
import test from "node:test"
import { counterpartSlug, langOfSlug, slugExists } from "../../plugins/shared/lang.js"
import { codeBlocks, displayMath, revisionOf, setFrontmatter, wikilinks } from "../lib/notes.mjs"
import { scan } from "../lib/privacy.mjs"

test("language of a slug comes from the vi/ prefix", () => {
  assert.equal(langOfSlug("index"), "en")
  assert.equal(langOfSlug("courses/cs420/index"), "en")
  assert.equal(langOfSlug("vi/index"), "vi")
  assert.equal(langOfSlug("vi/courses/cs420/index"), "vi")
  assert.equal(langOfSlug("video/notes"), "en")
})

test("counterpart slugs map both ways, including the home pages", () => {
  assert.equal(counterpartSlug("courses/cs420/index", "vi"), "vi/courses/cs420/index")
  assert.equal(counterpartSlug("vi/courses/cs420/index", "en"), "courses/cs420/index")
  assert.equal(counterpartSlug("index", "vi"), "vi/index")
  assert.equal(counterpartSlug("vi/index", "en"), "index")
  assert.equal(counterpartSlug("about", "en"), "about")
})

test("folder pages exist when any page lives below them", () => {
  const slugs = new Set(["vi/courses/cs420/index", "vi/about"])
  assert.equal(slugExists("vi/courses/index", slugs), true)
  assert.equal(slugExists("vi/tags/cs420", slugs), false)
})

test("wikilinks are extracted outside code and with escaped table pipes", () => {
  const body = "See [[Courses/CS420/index|CS420]] and | [[vi/About\\|About]] |\n```\n[[Not/A/Link]]\n```\n> [[Courses/index#x]]"
  assert.deepEqual(wikilinks(body), ["Courses/CS420/index", "vi/About", "Courses/index"])
})

test("code blocks inside callouts and display math are compared verbatim", () => {
  const body = "> ```python\n> x = 1\n> ```\n\n$$\na + b\n$$"
  assert.deepEqual(codeBlocks(body), ["python\nx = 1\n"])
  assert.deepEqual(displayMath(body), ["a + b"])
})

test("revision ignores frontmatter and line endings, but not body text", () => {
  assert.equal(revisionOf("Hello\r\nworld\n"), revisionOf("Hello\nworld"))
  assert.notEqual(revisionOf("Hello world"), revisionOf("Hello world!"))
})

test("setFrontmatter rewrites one key and keeps the rest", () => {
  const raw = "---\ntitle: A\ntranslation_status: current\n---\nBody"
  assert.equal(setFrontmatter(raw, { translation_status: "outdated" }), "---\ntitle: A\ntranslation_status: outdated\n---\nBody")
})

test("privacy scan flags student IDs and e-mails, not dates or counts", () => {
  // Fixtures are assembled at runtime so the repository audit does not flag this file.
  const fakeId = ["2312", "5001"].join("")
  const fakeMail = ["someone", "example.com"].join("@")
  assert.equal(scan(`MSSV ${fakeId}`).length, 1)
  assert.equal(scan(`mail me at ${fakeMail}`).length, 1)
  assert.equal(scan("2026-2027, 181,440 states, 1.8 × 10^14").length, 0)
})

test("an all-digit revision survives a YAML round trip when quoted", async () => {
  const YAML = (await import("yaml")).default
  const raw = setFrontmatter("---\nsource_revision: none\n---\n", { source_revision: '"406357173564"' })
  assert.equal(YAML.parse(raw.split("---")[1]).source_revision, "406357173564")
})
