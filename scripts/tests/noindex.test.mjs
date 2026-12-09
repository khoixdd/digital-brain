import { test } from "node:test"
import assert from "node:assert/strict"
import { addNoindex, ROBOTS_META } from "../noindex.mjs"

test("adds the robots meta right after <head>", () => {
  const out = addNoindex('<html><head lang="en"><title>x</title></head></html>')
  assert.equal(out, `<html><head lang="en">${ROBOTS_META}<title>x</title></head></html>`)
})

test("does not add a second robots meta", () => {
  const html = '<html><head><meta name="robots" content="noindex"></head></html>'
  assert.equal(addNoindex(html), html)
})
