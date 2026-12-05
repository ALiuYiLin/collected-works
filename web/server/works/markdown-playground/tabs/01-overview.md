这个作品没有真实的内容，它的作用是把 `@collected-works/mdit-render` 的能力跑一遍。

- **概览**：说明与目录
- **全部扩展**：一个 tab 覆盖所有 markdown 扩展语法

数据来自 `GET /api/works/markdown-playground`，每个 tab 是一个独立的 `.md` 文件，服务端渲染完成后交给 `VWTabs`。
