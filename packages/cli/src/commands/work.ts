import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { assertId } from '../lib/markdown'
import { emit } from '../output/logger'
import type { ParsedArgs } from '../lib/args'

function workTemplate(id: string): string {
  return `---
id: ${id}
title: 新作品
summary: 一句话介绍这个作品。
category: 设计
catalog: work
order: 100
accent: mint
platforms:
  - Web
tags:
  - 标签
featured: 1
tabs:
  - 概览
  - 使用
---

概览正文（tabs 之外的内容，可留空）

::::tabs
:::tab
## 概览

这里写作品的整体介绍。
:::
:::tab
## 使用

这里写使用方式、细节或截图说明。
:::
::::
`
}

export function workCommand(positional: string[], flags: ParsedArgs['flags'], json: boolean): void {
  const action = positional[0]

  if (action !== 'init') {
    throw new Error('用法：10coding-works work init [name] [--out file] [--stdout] [--force]')
  }

  const fallbackId = 'new-work'
  const raw = positional[1] ?? fallbackId
  const id = assertId(raw.replace(/\.md$/i, ''))
  const markdown = workTemplate(id)

  if (flags.stdout === true) {
    process.stdout.write(markdown)
    return
  }

  const target = typeof flags.out === 'string'
    ? resolve(flags.out)
    : join(process.cwd(), `${id}.md`)

  if (existsSync(target) && flags.force !== true) {
    throw new Error(`文件已存在：${target}（覆盖请加 --force）`)
  }

  mkdirSync(join(target, '..'), { recursive: true })
  writeFileSync(target, markdown, 'utf8')
  emit({ ok: true, id, file: target, next: `编辑后执行 10coding-works add ${target}` }, json)
}
