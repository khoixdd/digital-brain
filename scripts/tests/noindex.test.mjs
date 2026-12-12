import { test } from "node:test"
import assert from "node:assert/strict"
import { addNoindex, applyRobots, ROBOTS_META } from "../noindex.mjs"

test("inserts the current noindex directive in head and is idempotent", () => {
  const out = addNoindex('<html><head lang="en"><title>x</title></head></html>')
  assert.equal(out, `<html><head lang="en">${ROBOTS_META}<title>x</title></head></html>`)
  assert.equal(addNoindex(out), out)
})
test("replaces contradictory, duplicated and crawler-specific directives", () => {
  const html =
    '<head><meta content="index" name="robots"><meta name="robots" content="noindex"><meta name="googlebot" content="index"></head>'
  assert.equal(applyRobots(html, "noindex, follow"), `<head>${ROBOTS_META}</head>`)
})

test("handles unquoted, single-quoted and reordered crawler attributes", () => {
  const html = "<head><META content=index NAME=ROBOTS><meta name='bingbot' content='index'></head>"
  assert.equal(addNoindex(html), `<head>${ROBOTS_META}</head>`)
})
