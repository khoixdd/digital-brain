import fs from "node:fs"
import { h } from "preact"
import { resolveRelative } from "@quartz-community/utils"
import { counterpartSlug, langOfSlug, slugExists, UI } from "../../shared/lang.js"

const read = (name) => fs.readFileSync(new URL(name, import.meta.url), "utf8")
const css = read("./switcher.css")
const beforeDOM = read("./switcher.before.inline.js")
const afterDOM = read("./switcher.after.inline.js")

/**
 * Bilingual bar rendered above every page body.
 * - EN/VI links point to the equivalent page (static links, work without JavaScript).
 * - A hidden fallback notice is revealed by the client script when the reader
 *   prefers Vietnamese but only the English page exists.
 * - An "outdated translation" notice is rendered statically from frontmatter.
 */
const LanguageSwitcherView = (props) => {
  const { fileData, allFiles } = props
  const slug = fileData.slug ?? "index"
  const pageLang = langOfSlug(slug)
  const slugs = new Set(allFiles.map((f) => f.slug))
  slugs.add(slug)

  const targets = {}
  for (const lang of ["en", "vi"]) {
    const target = counterpartSlug(slug, lang)
    const exists = target === slug || slugExists(target, slugs)
    targets[lang] = { exists, href: resolveRelative(slug, exists ? target : slug) }
  }

  const status = fileData.frontmatter?.translation_status
  const outdated = pageLang === "vi" && (status === "outdated" || status === "machine-draft")
  const t = UI[pageLang]

  const pill = (lang, label, title) =>
    h(
      "a",
      {
        href: targets[lang].href,
        hreflang: lang,
        lang,
        class: lang === pageLang ? "lang-pill active" : "lang-pill",
        "aria-current": lang === pageLang ? "true" : undefined,
        "data-lang": lang,
        "data-router-ignore": "",
        "data-exists": String(targets[lang].exists),
        title,
      },
      label,
    )

  return h(
    "div",
    {
      class: "language-bar",
      "data-page-lang": pageLang,
      "data-has-en": String(targets.en.exists),
      "data-has-vi": String(targets.vi.exists),
    },
    h(
      "nav",
      { class: "language-switcher", "aria-label": `${UI.en.switcherLabel} / ${UI.vi.switcherLabel}` },
      pill("en", "EN", "English (default)"),
      pill(
        "vi",
        "VI",
        targets.vi.exists ? "Tiếng Việt" : "Tiếng Việt — chưa có bản dịch, hiển thị bản tiếng Anh",
      ),
    ),
    !targets.vi.exists && pageLang === "en"
      ? h(
          "p",
          { class: "lang-notice lang-fallback", lang: "vi", hidden: true, role: "note" },
          UI.vi.fallbackNotice,
        )
      : null,
    outdated ? h("p", { class: "lang-notice lang-outdated", role: "note" }, t.outdatedNotice) : null,
  )
}

LanguageSwitcherView.displayName = "LanguageSwitcher"
LanguageSwitcherView.css = css
LanguageSwitcherView.beforeDOMLoaded = beforeDOM
LanguageSwitcherView.afterDOMLoaded = afterDOM

/** Quartz component constructor (options are not used). */
export const LanguageSwitcher = () => LanguageSwitcherView
