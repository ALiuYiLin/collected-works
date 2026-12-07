// 一次性迁移：把旧的 server/works/<id>/index.ts + tabs/*.md 转成 items/<id>.md
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build } from 'esbuild'
import { stringify } from 'yaml'

const webRoot = dirname(dirname(fileURLToPath(import.meta.url)))
const worksRoot = join(webRoot, 'server', 'works')
const itemsRoot = join(worksRoot, 'items')

const outfile = join(webRoot, 'node_modules', '.cache', 'legacy-works.mjs')
mkdirSync(dirname(outfile), { recursive: true })
await build({
  entryPoints: [join(worksRoot, 'index.ts')],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile,
})

const { works } = await import(pathToFileURL(outfile).href)
mkdirSync(itemsRoot, { recursive: true })

for (const work of works) {
  const { tabs, ...rest } = work
  const frontmatter = {
    ...rest,
    tabs: (tabs ?? []).map((tab) => tab.title),
  }

  for (const key of Object.keys(frontmatter)) {
    if (frontmatter[key] === undefined) delete frontmatter[key]
  }

  const bodies = (tabs ?? []).map((tab) => {
    const file = join(worksRoot, work.id, 'tabs', tab.file)
    if (!existsSync(file)) throw new Error(`缺少 tab 文件：${file}`)
    return readFileSync(file, 'utf8').trim()
  })

  const sections = bodies.flatMap((body) => [':::tab', body, ':::'])
  const body = sections.length ? ['::::tabs', ...sections, '::::'].join('\n') : ''

  const markdown = `---\n${stringify(frontmatter).trimEnd()}\n---\n\n${body}\n`
  writeFileSync(join(itemsRoot, `${work.id}.md`), markdown)
  console.log(`migrated ${work.id} (${bodies.length} tabs)`)
}

console.log(`\n完成：${works.length} 个作品 → ${itemsRoot}`)
