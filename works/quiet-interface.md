---
title: Quiet Interface
summary: 一篇关于「减少提示、保留反馈」的界面设计笔记。
catalog: work
category: 写作
platforms:
  - Web
accent: ink
icon: 静
tags:
  - 交互设计
  - 长文
featured: 3
date: 2025-08-12
order: 3
lang: 中文
actions:
  - label: 阅读全文
    icon: doc
    href: https://example.com/quiet-interface
id: quiet-interface
url: /works/quiet-interface
tabs:
  - 概览
  - 使用
  - 场景
---

::::tabs
:::tab
把「提示」和「反馈」分开：提示可以省，反馈不能少。文中给了三个改版前后的对照：

1. 表单校验：错误提示从顶部横幅改成字段内联
2. 批量操作：去掉二次确认，改为可撤销
3. 加载状态：用骨架屏代替转圈

::: tip 判断标准
用户视线是否已经停在反馈出现的位置——停了就是反馈，没停就只是提示。
:::

> [!NOTE]
> 这三个例子都可以直接套到现有产品上，不需要改交互框架。
:::
:::tab
文中所有例子都可以直接套到现有产品上，判断标准只有一条：**用户视线是否已经停在反馈出现的位置**。
:::
:::tab
适合表单密集、操作可逆的后台产品；不适合不可逆的破坏性操作。
:::
::::
