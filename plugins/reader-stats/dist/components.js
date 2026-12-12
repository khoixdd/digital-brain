import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import { h } from "preact"

const Stats = ({ fileData }) => {
  const note = fileData.frontmatter
  if (!note?.publish || !note.note_id) return null
  const article = ["article", "post"].includes(note.type)
  return h("div", {
    class: "reader-stats",
    hidden: true,
    "data-kind": note.type,
    "data-key": article ? createHash("sha256").update(note.note_id).digest("hex").slice(0, 24) : "",
  })
}

Stats.displayName = "ReaderStats"
Stats.afterDOMLoaded = readFileSync(new URL("./stats.inline.js", import.meta.url), "utf8")
Stats.css = `
.reader-stats:not([hidden]) {
  display: flex; flex-wrap: wrap; align-items: center; gap: .65rem 1.1rem;
  margin: 1.5rem 0; padding-top: 1rem; border-top: 1px solid var(--lightgray);
  color: var(--darkgray); font-size: .93rem; font-variant-numeric: tabular-nums;
}
.reader-stats button {
  font: inherit; color: var(--secondary); background: transparent;
  border: 1px solid currentColor; border-radius: 2rem; padding: .45rem .9rem; cursor: pointer;
}
.reader-stats button:hover, .reader-stats button[data-sent] { background: var(--highlight); }
.reader-stats button:disabled { cursor: default; }
.reader-stats details { flex-basis: 100%; font-size: .85rem; }
.reader-stats summary { cursor: pointer; }
`
export const ReaderStats = () => Stats
