import MarkdownIt from 'markdown-it'
import { installFenceRenderer } from './fence'
import { vitepressPlugins } from './plugins'
import type { MarkdownEnv, MarkdownRenderer, RenderOptions, RenderResult } from './types'

export type {
  HighlightCode,
  MarkdownEnv,
  MarkdownHeading,
  MarkdownImage,
  MarkdownItPlugin,
  MarkdownLink,
  MarkdownRenderer,
  RenderOptions,
  RenderResult,
  SfcBlock,
  SfcBlocks,
  SfcPluginOptions,
} from './types'
export { vitepressPlugins }

const DEFAULTS = {
  html: true,
  linkify: true,
  preset: 'vitepress' as const,
}

function emptyResult(env: MarkdownEnv = {}): RenderResult {
  return {
    html: '',
    headings: [],
    links: [],
    images: [],
    env,
  }
}

/**
 * 创建一个 markdown 渲染器：`render(markdown) → { html, frontmatter, headings, links, images, sfcBlocks }`。
 *
 * 默认带 `vitepress` 预设（frontmatter、锚点、`[[TOC]]`、容器、警报、emoji、外链、
 * 图片懒加载、SFC 块提取、Vue 组件标签），可用 `preset: 'basic'` 关掉，
 * 或用 `plugins` 追加自定义插件。
 */
export function createMarkdownRenderer(options: RenderOptions = {}): MarkdownRenderer {
  const md = new MarkdownIt({
    html: options.html ?? DEFAULTS.html,
    linkify: options.linkify ?? DEFAULTS.linkify,
    highlight: (code, lang, meta) => {
      const output = options.highlight?.(code, lang, meta)
      return typeof output === 'string' ? output : ''
    },
  })

  if ((options.preset ?? DEFAULTS.preset) === 'vitepress') {
    for (const plugin of vitepressPlugins({ components: options.components, sfc: options.sfc })) {
      md.use(plugin)
    }
  }
  for (const plugin of options.plugins ?? []) md.use(plugin)

  installFenceRenderer(md)

  return {
    render(source) {
      const env: MarkdownEnv = {}
      if (!source?.trim()) return emptyResult(env)

      const html = md.render(source, env).trim()

      return {
        html,
        ...(env.frontmatterRaw !== undefined ? { frontmatterRaw: env.frontmatterRaw } : {}),
        ...(env.frontmatter !== undefined ? { frontmatter: env.frontmatter } : {}),
        headings: env.headings ?? [],
        links: env.links ?? [],
        images: env.images ?? [],
        ...(env.sfcBlocks !== undefined ? { sfcBlocks: env.sfcBlocks } : {}),
        env,
      }
    },
  }
}

const sharedRenderer = createMarkdownRenderer()

/** 便捷函数：用默认配置渲染（内部复用同一个实例）。 */
export function renderMarkdown(source: string | undefined | null): RenderResult {
  return sharedRenderer.render(source)
}
