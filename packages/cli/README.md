# @collected-works/cli

作品数据 CLI：直接读写 OSS 上的 `works/index.json` 与 `works/items/*.md`。

```bash
pnpm works list [--json]
pnpm works get <id>
pnpm works add --file draft.md [--id <id>]   # 或 --stdin
pnpm works set <id> --file draft.md
pnpm works rm <id> --force
pnpm works index
pnpm works pull [--out <dir>]
pnpm works publish [--from <dir>]
```

- 需要 `web/.env` 里的 `NUXT_S3_*`（私有 bucket）；CLI 启动时会自动读取。
- 通用参数：`--dry-run`、`--json`。
- 构建：`pnpm -C packages/cli build`（Rollup + `@rollup/plugin-typescript`，输出 `dist/index.js`）。
- 类型检查：`pnpm -C packages/cli typecheck`。
