// 扫描 server/works/items/*.md 的 frontmatter，生成列表用的总表 index.json
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parse } from 'yaml'

const webRoot = dirname(dirname(fileURLToPath(import.meta.url)))
const worksRoot = join(webRoot, 'server', 'works')
const itemsRoot = join(worksRoot, 'items')
const outFile = join(worksRoot, 'index.json')

/** frontmatter → 列表项（与 server/utils/work-md.ts 的 toWorkItem 保持一致） */
function toItem(frontmatter, fallbackId) {
  return {
    id: String(frontmatter.id ?? fallbackId),
    url: String(frontmatter.url ?? `/works/${frontmatter.id ?? fallbackId}`),
    title: String(frontmatter.title ?? ''),
    summary: String(frontmatter.summary ?? ''),
    catalog: frontmatter.catalog ?? 'work',
    category: String(frontmatter.category ?? ''),
    recommend: frontmatter.recommend === true,
    platforms: Array.isArray(frontmatter.platforms) ? frontmatter.platforms : [],
    accent: frontmatter.accent ?? 'mint',
    icon: frontmatter.icon ?? undefined,
    cover: frontmatter.cover ?? undefined,
    tags: Array.isArray(frontmatter.tags) ? frontmatter.tags : [],
    featured: typeof frontmatter.featured === 'number' ? frontmatter.featured : undefined,
    date: frontmatter.date ?? undefined,
    order: typeof frontmatter.order === 'number' ? frontmatter.order : 999,
  }
}

const files = readdirSync(itemsRoot).filter((file) => file.endsWith('.md'))
const items = []

for (const file of files) {
  const source = readFileSync(join(itemsRoot, file), 'utf8')
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---/)
  if (!match) {
    throw new Error(`${file}: 缺少 frontmatter`)
  }
  const frontmatter = parse(match[1]) ?? {}
  items.push(toItem(frontmatter, file.replace(/\.md$/, '')))
}

items.sort((a, b) => a.order - b.order)

writeFileSync(
  outFile,
  JSON.stringify({ schema: 1, updatedAt: new Date().toISOString(), items }, null, 2) + '\n',
)
console.log(`[works] index.json: ${items.length} 件作品（来自 ${files.length} 个 md）`)
