import fs from "node:fs"
import { ROOT } from "./notes.mjs"
import { MODES } from "../../plugins/shared/publication.js"
export function publicationConfig() {
  const config = JSON.parse(fs.readFileSync(`${ROOT}/publication.config.json`, "utf8"))
  const mode = process.env.DIGITAL_BRAIN_INDEXING_MODE ?? config.mode
  if (!MODES.includes(mode)) throw new Error("Publication mode must be A, B or C")
  if (!Array.isArray(config.approved_assets)) throw new Error("approved_assets must be an array")
  return { ...config, mode }
}
