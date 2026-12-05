import type { WorkDetail } from '#shared/types/work'
import { work as w0 } from './lantern-type'
import { work as w1 } from './tide-clock'
import { work as w2 } from './quiet-interface'
import { work as w3 } from './paper-atlas'
import { work as w4 } from './signal-garden'
import { work as w5 } from './slow-tools'
import { work as w6 } from './shift-calendar'
import { work as w7 } from './markdown-playground'

/** 全部作品：一个作品一个目录，基础信息在 `<id>/index.ts`，正文在 `<id>/tabs/*.md`。 */
export const works: WorkDetail[] = [w0, w1, w2, w3, w4, w5, w6, w7]
