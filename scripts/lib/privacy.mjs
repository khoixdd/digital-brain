import fs from "node:fs"

// Patterns that must never appear in published content or committed files.
// Extend `ALLOWED` for known-safe matches instead of weakening a pattern.

export const PATTERNS = [
  { name: "student ID (8 digits starting with 2)", re: /(?<![\d.,/-])2\d{7}(?![\d.,/-])/g },
  { name: "e-mail address", re: /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g },
  { name: "meeting link", re: /(?:meet\.google\.com\/[a-z-]+|zoom\.us\/j\/\d+|teams\.microsoft\.com\/l\/meetup-join)/gi },
  { name: "GitHub token", re: /\b(?:ghp|gho|ghu|ghs|github_pat)_[A-Za-z0-9_]{20,}/g },
  { name: "API key", re: /\b(?:sk-[A-Za-z0-9_-]{20,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{35})/g },
  { name: "private key", re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/g },
  { name: "grade record", re: /\b(?:GPA|grade|điểm số|bảng điểm)\s*[:=]\s*\d/gi },
]

/** Known-safe exact matches, reviewed and listed with reasons in scripts/privacy-allowlist.json. */
const allowlist = JSON.parse(fs.readFileSync(new URL("../privacy-allowlist.json", import.meta.url), "utf8"))
export const ALLOWED = new Set(allowlist.entries.map((e) => e.value))

/** Return [{ name, match, line }] for every finding in `text`. */
export function scan(text) {
  const findings = []
  for (const { name, re } of PATTERNS) {
    for (const m of text.matchAll(re)) {
      if (ALLOWED.has(m[0])) continue
      const line = text.slice(0, m.index).split("\n").length
      findings.push({ name, match: m[0], line })
    }
  }
  return findings
}
