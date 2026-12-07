import type { CompileRequest, CompileResponse } from './types'
import { bundleComponent } from './bundle'

async function handle(request: CompileRequest): Promise<CompileResponse> {
  const { id, sfc, scopeId } = request

  try {
    const { parse, compileScript, compileTemplate, compileStyle } = await import('@vue/compiler-sfc')
    const { descriptor, errors } = parse(sfc, { filename: `${scopeId}.md` })

    if (errors.length) {
      return { id, styles: [], errors: errors.map((error) => String(error)) }
    }

    if (descriptor.script && !descriptor.scriptSetup) {
      return { id, styles: [], errors: ['目前只支持 <script setup>（或纯模板）'] }
    }

    // 有 <script setup> 走 compileScript；纯模板则单独编译模板并包成组件
    let code: string

    if (descriptor.scriptSetup) {
      code = compileScript(descriptor, { id: scopeId, inlineTemplate: true }).content
    } else {
      const compiled = compileTemplate({
        source: descriptor.template?.content ?? '',
        filename: `${scopeId}.md`,
        id: scopeId,
      })
      if (compiled.errors.length) {
        return { id, styles: [], errors: compiled.errors.map((error) => String(error)) }
      }
      code = `${compiled.code}\nexport default { render }`
    }

    const bundled = await bundleComponent(code)

    const styles: string[] = []
    for (const style of descriptor.styles) {
      const result = compileStyle({
        source: style.content,
        filename: `${scopeId}.md`,
        id: scopeId,
        scoped: style.scoped,
      })
      if (result.errors.length) {
        return { id, styles: [], errors: result.errors.map((error) => String(error)) }
      }
      styles.push(result.code)
    }

    return { id, code: bundled, styles, errors: [] }
  } catch (error) {
    return { id, styles: [], errors: [error instanceof Error ? error.message : String(error)] }
  }
}

self.addEventListener('message', (event: MessageEvent<CompileRequest>) => {
  void handle(event.data).then((response) => {
    ;(self.postMessage as (message: CompileResponse) => void)(response)
  })
})
