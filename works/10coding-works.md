---
id: 10coding-works
title: 10coding works
summary: 一个用 Markdown 维护、纯前端直读对象存储的个人作品集。
category: 网站
catalog: work
order: 1
featured: 1
recommend: true
accent: mint
icon: 作
cover: https://static.10coding.com/works/assets/cover-10coding-works.jpg
platforms:
  - Web
tags:
  - 作品集
  - Markdown
  - Vue
  - OSS
date: 2026-12-10
lang: 中文
version: 0.1.0
tabs:
  - 概览
  - 技术栈
  - 使用
actions:
  - label: 访问站点
    icon: link
    href: https://works.10coding.com
  - label: GitHub
    icon: github
    href: https://github.com/ALiuYiLin/collected-works
---

一个把作品写成 Markdown、把列表交给一份 JSON 的个人作品集。

页面本身是纯静态的：浏览器直接读取对象存储里的索引与 Markdown，再在本地渲染成页面。没有账号、没有数据库，也没有需要常驻的服务端。

::::tabs
:::tab
## 概览

这个站点用来收集平时做过的产品、设计、写作和实验。

- **首页**：作品简介、精选卡片与整页视觉
- **目录**：按分类、标签和关键词筛选
- **详情**：作品介绍、平台、标签与多段正文
- **深色模式**：跟随手动切换，刷新后保持

内容随时可以更新，不需要重新构建前端。
:::
:::tab
## 技术栈

- **前端**：Vue 3 + TypeScript + Vite + Pinia
- **内容**：Markdown + frontmatter，内容寻址存储
- **渲染**：Markdown 在浏览器端渲染，支持 tabs、提示块、代码块等扩展
- **存储**：对象存储（S3 兼容）+ ESA/CDN
- **维护**：一个 Node CLI 负责上传内容、生成索引与资源
- **部署**：纯静态文件，无需服务端

页面与内容分离：改文案、换图片、加作品都只动数据。
:::
:::tab
## 使用

- 直接访问 [works.10coding.com](https://works.10coding.com)
- 在首页点卡片进入详情，或在「全部作品」里按分类、标签筛选
- 详情页顶部可切换多个 tab，查看不同部分的内容
- 右上角可以切换深浅色主题
- 每一件作品都带有访问入口或仓库链接

如果想基于同样的方式搭建自己的作品集，仓库里包含完整的前端、内容结构和 CLI。
:::
::::
