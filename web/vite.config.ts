import { existsSync, readFileSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize, resolve } from 'node:path'
import { fileURLToPath, URL } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { importMapJson } from './src/constants/remote'

/** 把远程模块的 import map 注入 index.html（md 岛屿用） */
function importmapPlugin(): Plugin {
  return {
    name: 'works-importmap',
    transformIndexHtml(html) {
      return html.replace('<!--works-importmap-->', `<script type="importmap">${importMapJson}</script>`)
    },
  }
}

/**
 * 开发时的数据层：
 * - 配了 VITE_WORKS_BASE_URL（绝对地址）→ 代理 /site.json、/works.json、/*.md 到远端
 * - 没配 → 直接读仓库根的 works/
 * 只处理数据路径，不会拦截 /works/:id 这类前端路由。
 */
function dataDevPlugin(remoteBase: string, worksDir?: string): Plugin {
  const worksRoot = worksDir ? resolve(worksDir) : ''
  const types: Record<string, string> = {
    '.json': 'application/json; charset=utf-8',
    '.md': 'text/markdown; charset=utf-8',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
  }

  const isDataPath = (pathname: string) =>
    pathname === '/site.json' || pathname === '/works.json' || pathname.endsWith('.md')

  const isAssetProxy = (pathname: string) => pathname.startsWith('/__works_proxy/')

  return {
    name: 'works-data-dev',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const pathname = decodeURIComponent((req.url ?? '/').split('?')[0] ?? '/')
        const assetPath = isAssetProxy(pathname) ? pathname.slice('/__works_proxy'.length) : pathname

        if (!isDataPath(pathname) && !isAssetProxy(pathname)) return next()

        if (remoteBase) {
          // 防盗链允许空 Referer，Node 侧 fetch 不带 Referer 即可
          fetch(`${remoteBase}${assetPath}`)
            .then(async (upstream) => {
              if (!upstream.ok) {
                res.statusCode = upstream.status
                res.end(`upstream ${upstream.status}`)
                return
              }
              res.setHeader('x-works-source', 'remote')
              res.setHeader('content-type', types[extname(assetPath)] ?? 'text/plain; charset=utf-8')
              res.setHeader('cache-control', 'no-store')
              res.end(Buffer.from(await upstream.arrayBuffer()))
            })
            .catch(() => next())
          return
        }

        if (!worksRoot) return next()

        const name = assetPath.replace(/^\/+/, '')
        let file = normalize(join(worksRoot, name))

        // 本地按 <id>.md 存，远端是 md/<hash>.md，用 works.json 做映射
        if (!existsSync(file) && name.startsWith('md/')) {
          try {
            const index = JSON.parse(readFileSync(join(worksRoot, 'works.json'), 'utf8')) as {
              items?: { id?: string; md?: string }[]
            }
            const item = index.items?.find((entry) => entry.md === name)
            if (item?.id) file = normalize(join(worksRoot, `${item.id}.md`))
          } catch {
            // 忽略，走 404
          }
        }

        if (!file.startsWith(worksRoot)) return next()

        readFile(file)
          .then((body) => {
            res.setHeader('x-works-source', 'local')
            res.setHeader('content-type', types[extname(file)] ?? 'text/plain; charset=utf-8')
            res.setHeader('cache-control', 'no-store')
            res.end(body)
          })
          .catch(() => next())
      })
    },
  }
}

export default defineConfig(({ command, mode }) => {
  const repoRoot = fileURLToPath(new URL('..', import.meta.url))
  const env = loadEnv(mode, repoRoot, '')
  const worksDirValue = process.env.WORKS_DIR
  const useLocal = mode === 'dev-local'
  const remoteBase = useLocal ? '' : (env.VITE_WORKS_BASE_URL ?? '').replace(/\/+$/, '')

  // 只有本地 dev 需要数据目录；build 用内联的 works/site.json 兜底
  if (command === 'serve' && !remoteBase && !worksDirValue) {
    throw new Error('未指定本地数据目录：pnpm dev:local --worksDir <dir>')
  }

  return {
    plugins: [vue(), importmapPlugin(), dataDevPlugin(remoteBase, worksDirValue)],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    envDir: repoRoot,
    server: {
      port: 3100,
      fs: { allow: [fileURLToPath(new URL('..', import.meta.url))] },
    },
  }
})
