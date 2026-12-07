---
title: Tide Clock
summary: 按当地潮汐表驱动的桌面时钟，用画面代替数字。
catalog: work
category: 产品
platforms:
  - Web
  - 桌面端
accent: sea
icon: 潮
tags:
  - TypeScript
  - Canvas
  - 数据可视化
featured: 2
date: 2025-11-02
order: 2
version: 0.9.3
updated: 2026-01-20
size: 38 MB
lang: 中文 / English
actions:
  - label: 在线体验
    icon: link
    href: https://example.com/tide-clock
id: tide-clock
url: /works/tide-clock
tabs:
  - 概览
  - 使用
  - 场景
---

::::tabs
:::tab
潮位高度直接映射成画面里水面的起伏，涨落节奏跟着真实潮汐表走，没有表盘也没有数字。

> 目标：让人一眼看出「现在是在涨还是在退」。
:::
:::tab
打开即用，不需要任何配置；右上角可以切换城市，潮汐数据按小时缓存。

```ts
import { fetchTides } from './tides'

const tides = await fetchTides(city, { hours: 24 })
renderWaterline(tides)
```

- 离线时回退到最近一次缓存的曲线
- 支持把窗口缩到 240px 常驻桌面角落
- 深浅色跟随系统
:::
:::tab
写在桌面角落的「天气级」信息件：不需要盯着看，抬眼就能知道潮水的方向。
:::
::::
