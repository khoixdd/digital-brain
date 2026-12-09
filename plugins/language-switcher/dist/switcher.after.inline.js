// Runs after the DOM is ready and on every SPA navigation ("nav" event).
// Persists the reader's language, redirects to the preferred translation when one
// exists, reveals the English-fallback notice, and localizes interface labels.
;(() => {
  const state = window.digitalBrainLang || { key: "digital-brain:lang", mode: "en", saved: null }
  const KEY = state.key

  const save = (lang) => {
    try {
      localStorage.setItem(KEY, lang)
    } catch {}
  }

  // Interface strings for Vietnamese mode, taken from Quartz's own vi-VN locale.
  const VI_TEXT = [
    [".search > .search-button > p, .search .search-button span", "Tìm"],
    [".backlinks > h3", "Liên kết ngược"],
    [".graph > h3", "Sơ đồ"],
    [".toc-header > h3, .toc > button > h3", "Mục lục"],
    [".explorer .explorer-toggle .folder-title, .explorer > button.title-button h2", "Nội dung"],
    ["footer > p", null], // handled below
  ]
  const VI_ATTR = [
    [".search .search-bar", "placeholder", "Tìm kiếm thông tin"],
    [".search-button", "aria-label", "Tìm"],
    [".darkmode", "aria-label", "Chế độ tối"],
    [".readermode", "aria-label", "Chế độ đọc"],
  ]

  function localizeInterface(mode) {
    document.documentElement.setAttribute("data-lang-mode", mode)
    if (mode !== "vi") return
    for (const [selector, text] of VI_TEXT) {
      if (!text) continue
      for (const el of document.querySelectorAll(selector)) el.textContent = text
    }
    for (const [selector, attr, value] of VI_ATTR) {
      for (const el of document.querySelectorAll(selector)) el.setAttribute(attr, value)
    }
    for (const el of document.querySelectorAll(".content-meta, p.content-meta")) {
      el.innerHTML = el.innerHTML.replace(/(\d+)\s+min read/g, "$1 phút đọc")
    }
    for (const el of document.querySelectorAll("footer p")) {
      el.innerHTML = el.innerHTML.replace("Created with", "Được tạo bằng")
    }
    const noBacklinks = document.querySelector(".backlinks ul > li")
    if (noBacklinks && noBacklinks.textContent.trim() === "No backlinks found") {
      noBacklinks.textContent = "Không có liên kết ngược nào"
    }
  }

  // On Vietnamese pages, make the breadcrumb root point to the Vietnamese home
  // and hide the technical "vi" path segment.
  function localizeBreadcrumbs(pageLang) {
    if (pageLang !== "vi") return
    const crumbs = document.querySelectorAll(".breadcrumb-container .breadcrumb-element")
    if (crumbs.length < 2) return
    const root = crumbs[0].querySelector("a")
    const second = crumbs[1].querySelector("a")
    if (root && second && /(^|\/)vi\/?$/.test(new URL(second.href).pathname)) {
      root.href = second.href
      root.textContent = "Trang chủ"
      crumbs[1].style.display = "none"
    }
  }

  // Tag pages list both languages; keep one entry per logical page.
  function dedupeListings(mode) {
    const base = (document.body.dataset.basepath || "").replace(/\/$/, "")
    const items = document.querySelectorAll(".page-listing li, ul.section-ul > li")
    const entries = []
    for (const li of items) {
      const a = li.querySelector("a.internal")
      if (!a) continue
      let path = new URL(a.href, location.href).pathname
      if (base && path.startsWith(base)) path = path.slice(base.length)
      path = path.replace(/^\//, "").replace(/\/$/, "/index").replace(/\.html$/, "") || "index"
      entries.push({ li, path })
    }
    const paths = new Set(entries.map((e) => e.path))
    for (const { li, path } of entries) {
      const isVi = path.startsWith("vi/")
      const other = isVi ? path.slice(3) : "vi/" + path
      const hide = mode === "vi" ? !isVi && paths.has(other) : isVi
      li.style.display = hide ? "none" : ""
    }
  }

  function onNav() {
    const bar = document.querySelector(".language-bar")
    if (!bar) return
    const pageLang = bar.dataset.pageLang === "vi" ? "vi" : "en"
    const mode = state.mode

    // Redirect to the preferred language if that translation exists.
    if (state.saved && state.saved !== pageLang) {
      const target = bar.querySelector(`a.lang-pill[data-lang="${state.saved}"]`)
      if (target && target.dataset.exists === "true") {
        location.replace(target.href)
        return
      }
    }

    for (const pill of bar.querySelectorAll("a.lang-pill")) {
      const active = pill.dataset.lang === mode
      pill.classList.toggle("active", active)
      if (active) pill.setAttribute("aria-current", "true")
      else pill.removeAttribute("aria-current")
      const choose = () => save(pill.dataset.lang)
      pill.addEventListener("click", choose)
      window.addCleanup?.(() => pill.removeEventListener("click", choose))
    }

    const fallback = bar.querySelector(".lang-fallback")
    if (fallback) fallback.hidden = !(mode === "vi" && pageLang === "en")

    localizeInterface(mode)
    localizeBreadcrumbs(pageLang)
    dedupeListings(mode)
  }

  document.addEventListener("nav", onNav)
})()
