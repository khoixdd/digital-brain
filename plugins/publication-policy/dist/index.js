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
      const text =
        String(file.data.relativePath) +
        "\n" +
        JSON.stringify(file.data.frontmatter) +
        "\n" +
        String(file.value ?? "")
      return (
        canPublish(file.data?.frontmatter) &&
        governanceFindings(text).length === 0 &&
        scan(text).length === 0
      )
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
