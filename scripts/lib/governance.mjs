// Evidence-oriented publication checks. Findings need review; they are not legal verdicts.
const rules = [
  ["institution-specific course identifier", /\bCS(?:160|300|418|419|420)\b/gi],
  [
    "institutional affiliation",
    /\b(?:HCMUS|VNU[-– ]?HCM|APCS)\b|University of Science|Đại học Khoa học Tự nhiên|ĐHQG/gi,
  ],
  ["cohort or academic-term identifier", /\b(?:\d{2}TT|HK[12])\b|20\d{2}[-–]20\d{2}/g],
  [
    "internal teaching filename",
    /\b(?:20\d{2}[-_ ]CS\d+|CS\d{3}[_-]|LN\d{2}\s*[-_]|APCS[_-])[^\n<>`"']*\.(?:pdf|pptx?|docx?|xlsx?)/gi,
  ],
  [
    "potentially private academic link",
    /https?:\/\/[^\s<>"')]*(?:moodle|classroom\.google|courses\.|meet\.google|zoom\.us\/j|teams\.microsoft|drive\.google|docs\.google)[^\s<>"')]*/gi,
  ],
]
export function governanceFindings(text) {
  const findings = []
  for (const [name, pattern] of rules) {
    for (const m of String(text).matchAll(pattern))
      findings.push({ name, match: m[0], line: String(text).slice(0, m.index).split("\n").length })
  }
  return findings
}
