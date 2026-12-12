// Shared publication rules. No dependency on Quartz or the filesystem.
export const MODES = ["A", "B", "C"]
export const SOURCE_TYPES = ["independent", "referenced", "lecture-derived"]
export const COPYRIGHT_REVIEWS = ["pending", "cleared", "restricted"]
export const VISIBILITIES = ["default", "unlisted", "indexable"]

export function canPublish(data) {
  return (
    data?.publish === true &&
    typeof data.title === "string" &&
    data.title.trim().length > 0 &&
    typeof data.note_id === "string" &&
    data.note_id.trim().length > 0 &&
    ["en", "vi"].includes(data.lang) &&
    ["home", "index", "page", "subject", "article", "post"].includes(data.type) &&
    ["complete", "draft", "stub"].includes(data.content_status) &&
    COPYRIGHT_REVIEWS.includes(data.copyright_review) &&
    SOURCE_TYPES.includes(data.source_type) &&
    (data.copyright_review !== "cleared" ||
      (typeof data.rights_basis === "string" && data.rights_basis.trim().length >= 20)) &&
    ["unreviewed", "reviewed"].includes(data.review_status) &&
    VISIBILITIES.includes(data.visibility)
  )
}

export function isIndexable(data, mode) {
  if (!MODES.includes(mode)) throw new Error(`Invalid publication mode: ${mode}`)
  if (!canPublish(data) || mode === "B" || data.visibility === "unlisted") return false
  if (mode === "A") return true
  return (
    ["home", "post"].includes(data.type) ||
    ["about", "blog"].includes(data.note_id) ||
    (data.source_type === "independent" &&
      data.review_status === "reviewed" &&
      data.type === "article")
  )
}

export const robotsFor = (data, mode) =>
  isIndexable(data, mode) ? "index, follow" : "noindex, follow"

export function publicSlug(rel) {
  return rel.replace(/\\/g, "/").replace(/\.md$/i, "").toLowerCase().replace(/ /g, "-")
}
export const pagePath = (slug) => (slug === "index" ? "" : slug.replace(/\/index$/, "/"))
export const xmlEscape = (value) =>
  String(value).replace(
    /[<>&"']/g,
    (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" })[c],
  )

export function feedDocuments(pages, baseUrl, mode) {
  const base = `https://${baseUrl}`.replace(/\/$/, "")
  const visible = pages.filter((p) => isIndexable(p.data, mode))
  const url = (p) => `${base}/${pagePath(p.slug)}`
  const sitemap =
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    visible.map((p) => `<url><loc>${xmlEscape(url(p))}</loc></url>`).join("") +
    "</urlset>\n"
  const articles = visible
    .filter((p) => ["post", "article"].includes(p.data.type))
    .sort((a, b) => String(b.data.created ?? "").localeCompare(String(a.data.created ?? "")))
    .slice(0, 20)
  const rss =
    '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>Digital Brain</title>' +
    `<link>${xmlEscape(base)}/</link><description>Independent learning notes by kyoobsidian</description>` +
    articles
      .map(
        (p) =>
          `<item><title>${xmlEscape(p.data.title)}</title><link>${xmlEscape(url(p))}</link><guid>${xmlEscape(url(p))}</guid><description>${xmlEscape(p.data.description ?? "")}</description></item>`,
      )
      .join("") +
    "</channel></rss>\n"
  return { sitemap, rss }
}
