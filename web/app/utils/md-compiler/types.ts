import type { Component } from 'vue'

/** 编译产物（主线程拿到的东西） */
export interface CompileResult {
  component: Component
  hash: string
  /** 已注入的样式（scoped CSS 文本） */
  styles: string[]
}

export interface CompileRequest {
  id: number
  sfc: string
  scopeId: string
}

export interface CompileResponse {
  id: number
  code?: string
  styles: string[]
  errors: string[]
}

/** 编译失败时抛出，带原始错误信息 */
export class MdCompileError extends Error {
  constructor(readonly messages: string[]) {
    super(messages.join('\n'))
    this.name = 'MdCompileError'
  }
}
