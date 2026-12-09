#!/usr/bin/env node
// Translation bookkeeping for EN (canonical) / VI pairs.
//
//   npm run i18n                      show the status of every pair
//   npm run i18n -- mark-outdated     mark VI notes whose English source changed
//   npm run i18n -- sync <vi-file…>   record that these VI notes match their English source
//   npm run i18n -- sync --all        same, for every VI note (only after checking them!)
import fs from "node:fs"
import path from "node:path"
import {
  CONTENT,
  enPathOf,
  langOfPath,
  listNotes,
  parseNote,
  revisionOf,
  setFrontmatter,
  viPathOf,
} from "./lib/notes.mjs"

const [command = "status", ...args] = process.argv.slice(2)
const files = listNotes()
const viFiles = files.filter((f) => langOfPath(f) === "vi")
const enFiles = files.filter((f) => langOfPath(f) === "en")

function stateOf(viRel) {
  const vi = parseNote(viRel)
  const enRel = enPathOf(viRel)
  if (!fs.existsSync(path.join(CONTENT, enRel))) return { vi, enRel, state: "orphan" }
  const rev = revisionOf(parseNote(enRel).body)
  const declared = vi.data?.translation_status
  if (declared === "outdated") return { vi, enRel, rev, state: "outdated" }
  return { vi, enRel, rev, state: String(vi.data?.source_revision) === rev ? "current" : "stale" }
}

const write = (rel, raw) => fs.writeFileSync(path.join(CONTENT, rel), raw)
const toVi = (arg) => {
  const rel = arg.replace(/^content\//, "")
  return langOfPath(rel) === "vi" ? rel : viPathOf(rel)
}

if (command === "status") {
  const rows = enFiles.map((en) => {
    const vi = viPathOf(en)
    return [en, files.includes(vi) ? stateOf(vi).state : "missing"]
  })
  for (const vi of viFiles) if (stateOf(vi).state === "orphan") rows.push([vi, "orphan (no English source)"])
  const width = Math.max(...rows.map((r) => r[0].length))
  for (const [file, state] of rows) console.log(`${file.padEnd(width)}  ${state}`)
  const count = (s) => rows.filter((r) => r[1] === s).length
  console.log(
    `\n${count("current")} current, ${count("stale")} stale, ${count("outdated")} outdated, ${count("missing")} missing`,
  )
  if (count("stale")) console.log("Stale = English changed after the last sync. Run `npm run i18n -- mark-outdated`.")
} else if (command === "mark-outdated") {
  let changed = 0
  for (const rel of viFiles) {
    const { vi, state } = stateOf(rel)
    if (state !== "stale") continue
    write(rel, setFrontmatter(vi.raw, { translation_status: "outdated" }))
    console.log(`marked outdated: ${rel}`)
    changed++
  }
  console.log(changed ? `${changed} note(s) marked outdated.` : "No stale translations.")
} else if (command === "sync") {
  const targets = args.includes("--all") ? viFiles : args.map(toVi)
  if (targets.length === 0) {
    console.error("Usage: npm run i18n -- sync <vi-file…> | --all")
    process.exit(1)
  }
  for (const rel of targets) {
    if (!files.includes(rel)) {
      console.error(`not found: content/${rel}`)
      process.exitCode = 1
      continue
    }
    const { vi, rev, state } = stateOf(rel)
    if (state === "orphan") {
      console.error(`no English source for ${rel}`)
      process.exitCode = 1
      continue
    }
    // Quoted: an all-digit hash would otherwise be read back by YAML as a number.
    write(rel, setFrontmatter(vi.raw, { translation_status: "current", source_revision: `"${rev}"` }))
    console.log(`synced: ${rel} → ${rev}`)
  }
} else {
  console.error(`Unknown command "${command}". Use status, mark-outdated or sync.`)
  process.exit(1)
}
