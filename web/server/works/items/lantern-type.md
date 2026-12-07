---
title: Lantern Type
summary: 一套为夜间阅读设计的可变字体，字重与光学尺寸联动。
catalog: work
category: 设计
recommend: true
platforms:
  - Web
  - macOS
accent: mint
icon: 字
tags:
  - 字体
  - 可变字体
  - 排版
featured: 1
date: 2026-03-18
order: 1
version: 1.4.0
updated: 2026-02-11
lang: 中文 / Latin
actions:
  - label: 访问站点
    icon: link
    href: https://example.com/lantern-type
  - label: GitHub
    icon: github
    href: https://github.com/ATQQ/vibe-works
id: lantern-type
url: /works/lantern-type
tabs:
  - 概览
  - 使用
  - 场景
---

::::tabs
:::tab
**Lantern Type** 把字重与光学尺寸做成两个联动轴：字号越大，笔画越细，暗底下的光晕越均匀。

- 正文档位对齐中文字体的 12 / 14 / 16 三档
- 光学尺寸轴负责小字加粗、大字减细
- 同时提供等宽数字，便于表格与代码
:::
:::tab
在 CSS 里直接按可变字体调用（第 2–4 行高亮）：

```css{2-4}
@font-face {
  font-family: 'Lantern Type';
  src: url('/fonts/lantern.woff2') format('woff2-variations');
  font-weight: 200 800;
}
```

正文默认用 14 档，标题自动切到 20 以上：

| 场景 | 字号 | 字重 |
| --- | --- | --- |
| 正文 | 14 | 420 |
| 小标题 | 18 | 560 |
| 大标题 | 32 | 680 |
:::
:::tab
夜间阅读、深色编辑器、投影演示。所有字形都做了 *hinting* 与 hint 关闭两组测试，小字号下优先保证字腔清晰。
:::
::::
