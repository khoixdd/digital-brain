import fs from "node:fs/promises"
import path from "node:path"
import { h } from "preact"
import { canPublish, robotsFor, feedDocuments } from "../../shared/publication.js"
import { governanceFindings } from "../../../scripts/lib/governance.mjs"
import { scan } from "../../../scripts/lib/privacy.mjs"
import { publicationConfig } from "../../../scripts/lib/publication.mjs"

// Fail closed even when Quartz is invoked directly, without npm's validation hooks.
export const PublicationGate = () => ({
  name: "PublicationGate",
  shouldPublish(_ctx, [_tree, file]) {
    if (
      String(file.data?.relativePath ?? "")
        .toLowerCase()
        .endsWith(".md")
    ) {
      if (file.data?.frontmatter?.publish !== true) return false
      if (!canPublish(file.data.frontmatter))
        throw new Error(
          `Invalid publication metadata in ${file.data.relativePath}; correct it rather than silently hiding an owner-published note.`,
        )
      const text =
        String(file.data.relativePath) +
        "\n" +
        JSON.stringify(file.data.frontmatter) +
        "\n" +
        String(file.value ?? "")
      if (scan(text).length)
        throw new Error(
          `Privacy validation failed for ${file.data.relativePath}; inspect locally (values redacted).`,
        )
      const identity = {
        path: file.data.relativePath,
        title: file.data.frontmatter.title,
        note_id: file.data.frontmatter.note_id,
        subject: file.data.frontmatter.subject,
        tags: file.data.frontmatter.tags,
      }
      if (governanceFindings(JSON.stringify(identity)).length)
        throw new Error(
          `Public identity metadata needs correction in ${file.data.relativePath}; no notes were automatically hidden.`,
        )
      return true
    }
    return publicationConfig().approved_assets.includes(file.data?.relativePath)
  },
})

// The head hook also runs in preview; policy does not depend on npm postbuild.
export const IndexingPolicy = () => ({
  name: "IndexingPolicy",
  htmlPlugins: () => [],
  externalResources() {
    const { mode } = publicationConfig()
    return {
      additionalHead: [
        (file) => h("meta", { name: "robots", content: robotsFor(file.frontmatter, mode) }),
      ],
    }
  },
})

export const PublicationFeeds = () => {
  const emit = async (ctx, content) => {
    const { mode } = publicationConfig()
    const pages = content
      .filter(([, file]) => canPublish(file.data.frontmatter))
      .map(([, file]) => ({ slug: file.data.slug, data: file.data.frontmatter }))
    const docs = feedDocuments(pages, ctx.cfg.configuration.baseUrl, mode)
    const outputs = []
    for (const [name, value] of [
      ["sitemap.xml", docs.sitemap],
      ["index.xml", docs.rss],
    ]) {
      const output = path.join(ctx.argv.output, name)
      await fs.mkdir(path.dirname(output), { recursive: true })
      await fs.writeFile(output, value)
      outputs.push(output)
    }
    return outputs
  }
  return { name: "PublicationFeeds", emit, partialEmit: (ctx, content) => emit(ctx, content) }
}
