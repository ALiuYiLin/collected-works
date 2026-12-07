import { remoteManifest } from '@/utils/remote-manifest'

const VIRTUAL_ENTRY = 'virtual:md-component'

/**
 * 把 compiler-sfc 的产物过一遍 Rollup：
 *
 * - 虚拟入口：编译结果当模块内容喂进去
 * - `external`：`vue` + `remote.config.json` 里的远程模块，产物保留裸 import 交给 import map
 * - 其它 import 一律构建失败（比正则校验可靠，跨行 import 也能覆盖）
 * - 额外导出 `__cwVue`，宿主用它创建同实例的岛屿
 */
export async function bundleComponent(compiledCode: string): Promise<string> {
  const { rollup } = await import('@rollup/browser')
  const external = ['vue', ...Object.keys(remoteManifest)]

  const bundle = await rollup({
    input: VIRTUAL_ENTRY,
    external,
    plugins: [
      {
        name: 'md-virtual',
        resolveId(id) {
          if (id === VIRTUAL_ENTRY) return VIRTUAL_ENTRY
          throw new Error(
            `不允许的 import：${id}（只允许 vue 与 remote.config.json 里的远程模块）`,
          )
        },
        load(id) {
          if (id !== VIRTUAL_ENTRY) return null
          return [
            "import * as __cw_vue__ from 'vue'",
            compiledCode,
            'export { __cw_vue__ as __cwVue }',
          ].join('\n')
        },
      },
    ],
  })

  try {
    const { output } = await bundle.generate({ format: 'es' })
    const chunk = output.find((item) => item.type === 'chunk')
    if (!chunk) throw new Error('打包失败：Rollup 没有产出 chunk')
    return chunk.code
  } finally {
    await bundle.close()
  }
}
