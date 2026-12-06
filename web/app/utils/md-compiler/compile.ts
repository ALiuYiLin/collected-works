import * as VueNamespace from 'vue'
import type { Component } from 'vue'
import { buildSfc } from './build-sfc'
import { componentModules } from './components'
import { hashSource } from './hash'
import { remoteModules } from './remote-modules'
import { transformCompiled } from './transform'
import { MdCompileError, type CompileResponse, type CompileResult } from './types'

interface CwGlobals {
  __CW_VUE__?: typeof VueNamespace
  __CW_MODULES__?: Record<string, Record<string, unknown>>
}

const globals = globalThis as unknown as CwGlobals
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

async function loadModules(specs: string[]): Promise<Record<string, unknown>> {
  const modules: Record<string, unknown> = {}

  await Promise.all(
    specs.map(async (spec) => {
      const loader = componentModules[spec] ?? remoteModules[spec]
      if (!loader) throw new MdCompileError([`未注册的模块：${spec}`])
      modules[spec] = await loader()
    }),
  )

  return modules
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

  const { code, specs } = transformCompiled(response.code, hash)
  const modules = await loadModules(specs)

  globals.__CW_VUE__ ??= VueNamespace
  globals.__CW_MODULES__ ??= {}
  globals.__CW_MODULES__[hash] = modules

  const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }))

  try {
    const mod = (await import(/* @vite-ignore */ url)) as { default?: Component }
    const component = mod.default ?? (mod as unknown as Component)

    // 有 scoped 样式时，把编译用的 id 挂到组件上，运行时会给子元素加 data-v-*
    if (response.styles.length) {
      ;(component as { __scopeId?: string }).__scopeId = `data-v-${hash}`
    }

    injectStyles(hash, response.styles)
    return { component, hash, styles: response.styles }
  } finally {
    URL.revokeObjectURL(url)
    Reflect.deleteProperty(globals.__CW_MODULES__, hash)
  }
}

/**
 * 把 markdown 编译成 Vue 组件（浏览器端，Worker + blob ESM）。
 *
 * - 同一段内容只编译一次（hash 缓存 + 并发合并）
 * - `import … from 'vue'` 由 transform 指到页面同一个 Vue 实例
 * - `import … from '@components/*'` 走组件白名单
 * - `import … from '@collected-works/*'` 走远程模块白名单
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
