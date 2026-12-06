import type { App, Component } from 'vue'
import { buildSfc } from './build-sfc'
import { hashSource } from './hash'
import { transformCompiled } from './transform'
import { MdCompileError, type CompileResponse, type CompileResult } from './types'

const cache = new Map<string, CompileResult>()
const inflight = new Map<string, Promise<CompileResult>>()
const injectedStyles = new Set<string>()

let workerPromise: Promise<Worker> | null = null
let requestId = 0

function getWorker(): Promise<Worker> {
  workerPromise ??= Promise.resolve(
    new Worker(new URL('./compile.worker.ts', import.meta.url), { type: 'module' }),
  )
  return workerPromise
}

function compileInWorker(sfc: string, scopeId: string): Promise<CompileResponse> {
  return getWorker().then(
    (worker) =>
      new Promise<CompileResponse>((resolve, reject) => {
        const id = ++requestId
        const timer = setTimeout(() => {
          worker.removeEventListener('message', onMessage)
          reject(new Error('编译超时（15s）'))
        }, 15_000)

        function onMessage(event: MessageEvent<CompileResponse>) {
          if (event.data?.id !== id) return
          clearTimeout(timer)
          worker.removeEventListener('message', onMessage)
          resolve(event.data)
        }

        worker.addEventListener('message', onMessage)
        worker.postMessage({ id, sfc, scopeId })
      }),
  )
}

function injectStyles(hash: string, styles: string[]) {
  if (!styles.length || injectedStyles.has(hash)) return

  const element = document.createElement('style')
  element.dataset.mdHash = hash
  element.textContent = styles.join('\n')
  document.head.appendChild(element)
  injectedStyles.add(hash)
}

async function run(markdown: string, hash: string): Promise<CompileResult> {
  const { sfc } = buildSfc(markdown)
  const response = await compileInWorker(sfc, hash)

  if (response.errors.length || !response.code) {
    throw new MdCompileError(response.errors.length ? response.errors : ['编译没有产出代码'])
  }

  const { code } = transformCompiled(response.code)
  const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }))

  try {
    const mod = (await import(/* @vite-ignore */ url)) as {
      default?: Component
      __cwVue?: typeof import('vue')
    }

    const component = mod.default
    const runtime = mod.__cwVue

    if (!component || !runtime) {
      throw new MdCompileError(['编译产物缺少组件或 Vue 运行时导出'])
    }

    // 有 scoped 样式时，把编译用的 id 挂到组件上，运行时会给子元素加 data-v-*
    if (response.styles.length) {
      ;(component as { __scopeId?: string }).__scopeId = `data-v-${hash}`
    }

    injectStyles(hash, response.styles)

    return {
      component,
      hash,
      styles: response.styles,
      createApp: (root: Component) => runtime.createApp(root),
    }
  } finally {
    URL.revokeObjectURL(url)
  }
}

export interface IslandApp {
  mount: (host: Element) => void
  unmount: () => void
}

/**
 * 用「组件自身的 vue 命名空间」创建岛屿：
 * 运行时与组件里的 ref/render 一定来自同一个 Vue 实例。
 */
export function createIsland(result: CompileResult): IslandApp {
  const app: App = result.createApp(result.component)

  return {
    mount: (host: Element) => app.mount(host),
    unmount: () => app.unmount(),
  }
}

/**
 * 把 markdown 编译成 Vue 组件（浏览器端，Worker + blob ESM + import map）。
 *
 * - 同一段内容只编译一次（hash 缓存 + 并发合并）
 * - 产物保留 `import … from 'vue'` / 远程模块，交给 import map 解析
 * - 同时导出 `__cwVue`，宿主据此创建同实例的岛屿
 */
export function compileMarkdown(markdown: string): Promise<CompileResult> {
  return hashSource(markdown).then((hash) => {
    const cached = cache.get(hash)
    if (cached) return cached

    const running = inflight.get(hash)
    if (running) return running

    const task = run(markdown, hash)
      .then((result) => {
        cache.set(hash, result)
        return result
      })
      .finally(() => {
        inflight.delete(hash)
      })

    inflight.set(hash, task)
    return task
  })
}
