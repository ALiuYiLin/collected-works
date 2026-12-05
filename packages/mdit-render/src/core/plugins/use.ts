import type MarkdownIt from 'markdown-it'

/**
 * `md.use` 的类型在 markdown-it 14 与 @types/markdown-it 之间存在两套不兼容的声明，
 * 第三方插件的类型也对不齐（PluginSimple / PluginWithOptions 的 md 参数来自不同入口）。
 * 这里统一收敛成一个不检查参数类型的注册入口。
 */
export function usePlugin(md: MarkdownIt, plugin: unknown, ...params: unknown[]): void {
  const use = md.use.bind(md) as (plugin: unknown, ...params: unknown[]) => MarkdownIt
  use(plugin, ...params)
}
