import { h } from "preact"
import { resolveRelative } from "@quartz-community/utils"
import { langOfSlug, UI } from "../../shared/lang.js"
import { canPublish } from "../../shared/publication.js"

const HOME = new Set(["index", "vi/index"])

const dateOf = (file) => {
  const d = file.dates?.modified ?? file.dates?.created ?? file.frontmatter?.last_updated
  const time = d ? new Date(d).getTime() : NaN
  return Number.isNaN(time) ? 0 : time
}

const isListable = (slug) =>
  slug &&
  !HOME.has(slug) &&
  !slug.endsWith("/index") &&
  slug !== "index" &&
  !slug.startsWith("tags/")

/** Recently updated notes in the language of the current home page. */
export const LocalizedRecentNotes = (opts = {}) => {
  const limit = Number(opts.limit) > 0 ? Number(opts.limit) : 6
  const Component = ({ fileData, allFiles, cfg }) => {
    const slug = fileData.slug
    if (!HOME.has(slug)) return null
    const lang = langOfSlug(slug)
    const notes = allFiles
      .filter((f) => canPublish(f.frontmatter) && isListable(f.slug) && langOfSlug(f.slug) === lang)
      .sort(
        (a, b) =>
          dateOf(b) - dateOf(a) ||
          String(a.frontmatter?.title).localeCompare(String(b.frontmatter?.title)),
      )
      .slice(0, limit)
    const locale = lang === "vi" ? "vi-VN" : "en-US"
    const fmt = new Intl.DateTimeFormat(locale, { year: "numeric", month: "short", day: "2-digit" })
    return h(
      "section",
      { class: "localized-recent-notes", lang },
      h("h2", null, UI[lang].recentTitle),
      notes.length === 0
        ? h("p", null, UI[lang].noRecent)
        : h(
            "ul",
            null,
            notes.map((f) =>
              h(
                "li",
                null,
                h(
                  "a",
                  { href: resolveRelative(slug, f.slug), class: "internal" },
                  f.frontmatter?.title ?? f.slug,
                ),
                dateOf(f)
                  ? h("span", { class: "recent-date" }, " · ", fmt.format(new Date(dateOf(f))))
                  : null,
              ),
            ),
          ),
    )
  }
  Component.displayName = "LocalizedRecentNotes"
  Component.css = `
.localized-recent-notes { margin-top: 2rem; }
.localized-recent-notes ul { padding-left: 1.2rem; }
.localized-recent-notes .recent-date { color: var(--gray); font-size: 0.85em; }
`
  return Component
}
