// Runs once in <head>, before Quartz defines `fetchData`.
// 1. Decide the active language mode: saved preference, else the language of the first page.
// 2. Serve graph, search and explorer a language-localized content index, so the
//    English and Vietnamese versions of one concept never appear as two nodes.
;(() => {
  const KEY = "digital-brain:lang"
  const isLang = (v) => v === "en" || v === "vi"
  let saved = null
  try {
    saved = localStorage.getItem(KEY)
  } catch {}
  const pageLang = (document.documentElement.lang || "en").toLowerCase().startsWith("vi") ? "vi" : "en"
  const mode = isLang(saved) ? saved : pageLang
  window.digitalBrainLang = { key: KEY, mode, saved: isLang(saved) ? saved : null }
  document.documentElement.setAttribute("data-lang-mode", mode)

  const langOf = (slug) => (slug === "vi" || slug.startsWith("vi/") ? "vi" : "en")
  const toVi = (slug) => (slug === "index" ? "vi/index" : "vi/" + slug)
  const toEn = (slug) => (slug === "vi/index" || slug === "vi" ? "index" : slug.slice(3))

  // Keep one entry per logical page: the active-language version when it exists,
  // otherwise the English canonical page (explicit fallback, labelled "(EN)").
  function localize(index) {
    const has = (s) => Object.prototype.hasOwnProperty.call(index, s)
    const resolve = (slug) => {
      if (mode === "vi") return langOf(slug) === "en" && has(toVi(slug)) ? toVi(slug) : slug
      return langOf(slug) === "vi" && has(toEn(slug)) ? toEn(slug) : slug
    }
    for (const slug of Object.keys(index)) {
      const lang = langOf(slug)
      // EN view: English only (English is canonical, so every logical page has one).
      // VI view: Vietnamese pages, plus English pages that have no translation yet.
      const drop = mode === "en" ? lang === "vi" : lang === "en" && has(toVi(slug))
      if (drop) {
        delete index[slug]
        continue
      }
      const entry = index[slug]
      if (!entry || typeof entry !== "object") continue
      if (Array.isArray(entry.links)) {
        entry.links = [...new Set(entry.links.map(resolve))].filter((l) => l !== slug)
      }
      if (mode === "vi" && lang === "en" && typeof entry.title === "string" && !entry.title.endsWith(" (EN)")) {
        entry.title += " (EN)"
      }
      // The explorer builds its tree from filePath. In Vietnamese mode it shows the vi/ folder
      // as the root (see below), so an untranslated English page is placed at its
      // Vietnamese position; its slug, and therefore its link, stays English.
      if (mode === "vi" && lang === "en" && typeof entry.filePath === "string" && !entry.filePath.startsWith("vi/")) {
        entry.filePath = "vi/" + entry.filePath
      }
    }
    return index
  }

  // Vietnamese mode: root the explorer at vi/, so its tree mirrors the English one instead of
  // showing a single "vi" folder. Registered here, in <head>, so it runs before the explorer's
  // own "nav" handler reads data-root-folder.
  if (mode === "vi") {
    document.addEventListener("nav", () => {
      for (const el of document.querySelectorAll(".explorer")) el.dataset.rootFolder = "vi"
    })
  }

  const originalFetch = window.fetch.bind(window)
  window.fetch = (input, init) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input?.url
    if (!url || !/static\/contentIndex\.json(?:$|[?#])/.test(url)) return originalFetch(input, init)
    return originalFetch(input, init).then(async (response) => {
      if (!response.ok) return response
      const data = await response.json()
      const index = data && typeof data.content === "object" && data.content ? data.content : data
      if (index && typeof index === "object") localize(index)
      return new Response(JSON.stringify(data), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    })
  }
})()
