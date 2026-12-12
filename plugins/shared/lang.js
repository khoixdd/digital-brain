// Shared, dependency-free helpers for the bilingual layout.
//
// Convention: English (canonical) notes live at the content root; the Vietnamese
// translation of `content/<path>.md` lives at `content/vi/<path>.md`.
// Both files share the same stable `note_id`.

export const DEFAULT_LANG = "en"
export const LANGS = ["en", "vi"]
export const VI_PREFIX = "vi/"

/** Language of a Quartz slug, derived only from its path. */
export function langOfSlug(slug) {
  return slug === "vi" || slug === "vi/index" || String(slug).startsWith(VI_PREFIX) ? "vi" : "en"
}

/** Slug of the same logical page in `lang`. Root index pages map to each other. */
export function counterpartSlug(slug, lang) {
  const current = langOfSlug(slug)
  if (current === lang) return slug
  if (lang === "vi") return slug === "index" ? "vi/index" : VI_PREFIX + slug
  if (slug === "vi" || slug === "vi/index") return "index"
  return slug.slice(VI_PREFIX.length)
}

/** Whether the slug names a generated or real page that exists in `allSlugs` (folder pages included). */
export function slugExists(slug, allSlugs) {
  if (allSlugs.has(slug)) return true
  const folder = slug.endsWith("/index") ? slug.slice(0, -"index".length) : slug + "/"
  for (const s of allSlugs) if (s.startsWith(folder)) return true
  return false
}

export const UI = {
  en: {
    switcherLabel: "Language",
    fallbackNotice:
      "No Vietnamese translation exists yet. You are reading the canonical English page.",
    outdatedNotice:
      "This translation may be outdated: the English source changed after it was last synchronized.",
    recentTitle: "Recently updated notes",
    noRecent: "No published notes yet.",
  },
  vi: {
    switcherLabel: "Ngôn ngữ",
    fallbackNotice:
      "Trang này chưa có bản tiếng Việt. Bạn đang đọc bản gốc tiếng Anh (canonical).",
    outdatedNotice:
      "Bản dịch này có thể đã cũ: bản gốc tiếng Anh đã thay đổi sau lần đồng bộ gần nhất.",
    recentTitle: "Ghi chú mới cập nhật",
    noRecent: "Chưa có ghi chú nào được xuất bản.",
  },
}
