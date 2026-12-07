import { readFile } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath, URL } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig, type Plugin } from 'vite'
import { importMapJson } from './src/utils/remote-manifest'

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
 * 开发时直接托管仓库根的 works/ 目录：
 * 不配 VITE_WORKS_BASE_URL 也能在本地读到 /works/index.json 与 /works/items/*.md
 */
function localWorksPlugin(): Plugin {
  const worksRoot = fileURLToPath(new URL('../works', import.meta.url))
  const repoRoot = fileURLToPath(new URL('..', import.meta.url))
  const siteFile = join(repoRoot, 'site.json')
  const types: Record<string, string> = {
    '.json': 'application/json; charset=utf-8',
    '.md': 'text/markdown; charset=utf-8',
  }

  return {
    name: 'works-local-dev',
    configureServer(server) {
      // 开发时 /site.json 直接读仓库根（生产由 ESA/OSS 提供）
      server.middlewares.use((req, res, next) => {
        const pathname = decodeURIComponent((req.url ?? '/').split('?')[0] ?? '/')
        if (pathname !== '/site.json') return next()

        readFile(siteFile)
          .then((body) => {
            res.setHeader('content-type', 'application/json; charset=utf-8')
            res.setHeader('cache-control', 'no-store')
            res.end(body)
          })
          .catch(() => next())
      })

      server.middlewares.use('/works', (req, res, next) => {
        const pathname = decodeURIComponent((req.url ?? '/').split('?')[0] ?? '/')
        if (!pathname.endsWith('.json') && !pathname.endsWith('.md')) return next()

        const file = normalize(join(worksRoot, pathname))
        if (!file.startsWith(worksRoot)) return next()

        readFile(file)
          .then((body) => {
            res.setHeader('content-type', types[extname(file)] ?? 'text/plain; charset=utf-8')
            res.setHeader('cache-control', 'no-store')
            res.end(body)
          })
          .catch(() => next())
      })
    },
  }
}

export default defineConfig({
  plugins: [vue(), importmapPlugin(), localWorksPlugin()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 3100,
    fs: { allow: [fileURLToPath(new URL('..', import.meta.url))] },
  },
})
