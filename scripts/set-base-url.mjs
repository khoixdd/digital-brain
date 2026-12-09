import fs from "node:fs"
import YAML from "yaml"

const value = process.env.PAGES_BASE_URL
if (!value || !/^[a-z0-9.-]+\.[a-z]{2,}(?:\/[a-zA-Z0-9._-]+)*$/.test(value) || value.includes("example.invalid")) {
  throw new Error("Set PAGES_BASE_URL to a real host/path without protocol or trailing slash.")
}
const file = "quartz.config.yaml"
const document = YAML.parseDocument(fs.readFileSync(file, "utf8"))
document.setIn(["configuration", "baseUrl"], value)
fs.writeFileSync(file, document.toString())
console.log(`Configured baseUrl: ${value}`)
