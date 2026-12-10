# 10coding-works

把 markdown 作品、站点配置和图片上传到对象存储（S3 兼容，含阿里云 OSS）的命令行工具，并自动维护一份 `works.json` 列表索引。

适合「作品集 / 博客 / 目录站」这类纯静态站点：内容放对象存储，前端只读 JSON 和 markdown，改内容不用重新构建。

- Node.js >= 20
- 支持任意 S3 兼容存储（OSS、MinIO、R2 等）
- 没有项目概念、没有 profile，配置只有一份

## 安装

```bash
npm i -g 10coding-works
10coding-works --help
```

不安装也可以直接运行：

```bash
npx 10coding-works --help
```

## 快速开始

```bash
# 1. 生成配置文件
10coding-works config init

# 2. 填写存储信息
10coding-works config set \
  --endpoint https://s3.oss-cn-beijing.aliyuncs.com \
  --region cn-beijing \
  --bucket my-bucket \
  --access-key-id xxx \
  --secret-access-key xxx \
  --prefix my-works \
  --public-base https://cdn.example.com/my-works

# 3. 生成一个作品模板
10coding-works work init my-work

# 4. 编辑 my-work.md 后上传
10coding-works add my-work.md

# 5. 需要时重建列表索引
10coding-works index
```

`--public-base` 是数据根的公开访问地址，用于把 md 里的本地图片替换成可访问的 URL。

## 配置

```bash
10coding-works config                 # 查看当前配置（secret 打码）
10coding-works config path            # 配置文件位置（默认 ./config.env）
10coding-works config init --force    # 重新生成模板
10coding-works config set --bucket other-bucket
10coding-works config unset           # 清空
```

配置文件是 dotenv 格式，可以直接编辑：

```bash
WORKS_ENDPOINT=https://s3.oss-cn-beijing.aliyuncs.com
WORKS_REGION=cn-beijing
WORKS_BUCKET=my-bucket
WORKS_ACCESS_KEY_ID=xxx
WORKS_SECRET_ACCESS_KEY=xxx
WORKS_PREFIX=my-works
WORKS_PUBLIC_BASE=https://cdn.example.com/my-works
```

优先级：环境变量 > `config.env` > 默认值。配置文件写入后会尽量设置为 `0600`。

也可以用 `WORKS_CONFIG=/path/to/config.env` 指定配置文件，或：

```bash
10coding-works config set ./team.env --bucket my-bucket
```

## 存储结构

```
<prefix>/
├─ works.json      # 列表索引（由 CLI 生成/维护）
├─ site.json       # 站点配置（可选）
├─ md/<hash>.md    # 作品 markdown，按内容 hash 命名
└─ assets/         # 图片、二维码等资源
```

- `works.json` 的 `items[]` 记录 `id`、列表字段和 `md` 相对路径（如 `md/7c62d7c902596209.md`）。
- 本地保留可读文件名（`my-work.md`）；上传时按内容 hash 命名，内容变则 URL 变，适合长缓存。
- `pull` 会按 `id` 还原成 `<id>.md`。
- `assets/` 不参与列表索引，也不会被 `pull` / `sync` 下载。

## 作品 markdown

```md
---
id: my-work
title: 我的作品
summary: 一句话介绍。
category: 设计
catalog: work
order: 1
accent: mint
platforms:
  - Web
tags:
  - 标签
tabs:
  - 概览
  - 使用
---

概览正文（可留空）

::::tabs
:::tab
## 概览

正文。
:::
:::tab
## 使用

更多内容。
:::
::::
```

- `frontmatter` 是作品信息，会被写进 `works.json`。
- `frontmatter.tabs` 的标题数量必须和正文 `:::tab` 数量一致。
- `add` / `set` / `publish` / `sync` 会做基础校验；`index` 会跳过没有 frontmatter 的 md。

## 命令

| 命令 | 说明 |
|---|---|
| `list [--json]` | 列出 `<prefix>/md/` 下的 md |
| `get <id\|key>` | 输出 md 原文 |
| `work init [name]` | 生成作品 md 模板（默认当前目录 `<name>.md`） |
| `add <file.md>` | 上传新 md，并写入索引（已存在会拒绝） |
| `set <file.md>` | 覆盖已有 md，并更新索引 |
| `rm <id\|key> --force` | 删除 md 和索引条目 |
| `index` | 扫描远端 `md/`，重建 `works.json` |
| `check [--json]` | 比较本地 md 与远端索引/内容是否一致（不一致退出码 1） |
| `pull [--out <dir>]` | 下载 md + `works.json` + `site.json` |
| `sync [--from <dir>] [--prune]` | 只上传有变化的 md；`--prune` 删除远端多余 md |
| `publish [--from <dir>]` | 全量上传 md + `site.json`，并重建 `works.json` |
| `site upload [file.json]` | 上传站点配置 |
| `site get [--out file]` | 下载站点配置 |
| `image upload <file.md...>` | 把 md 里的本地图片转存到 `assets/` 并替换链接 |
| `asset upload <file\|dir>` | 上传图片/二维码等资源 |
| `asset list` | 列出 `assets/` |
| `asset rm <name> --force` | 删除资源 |

通用参数：`--dry-run`（只打印不写入）、`--json`（机器可读输出）。

## 图片处理

### md 图片转存（图床）

```bash
10coding-works image upload ./my-work.md
10coding-works image upload ./a.md ./b.md --dry-run
```

- 只处理 `![](...)` 和 `<img src="...">` 里的**本地相对路径**，跳过 http(s)、`data:`、站内绝对路径。
- 按文件内容 sha256 前 16 位命名，上传到 `<prefix>/assets/<hash>.<ext>`。
- 替换为 `<WORKS_PUBLIC_BASE>/assets/<hash>.<ext>`。
- 同内容只上传一次，可重复执行。

### 单独上传资源

```bash
10coding-works asset upload ./logo.png
10coding-works asset upload ./qr.png --as wechat-qr-v2.png
10coding-works asset upload ./images --recursive
10coding-works asset list
10coding-works asset rm logo.png --force
```

资源会以长缓存（`immutable`）上传，**换图请换文件名**（例如 `logo-v2.png`），避免 CDN 返回旧图。

在 `site.json` 里直接引用完整地址：

```json
{
  "logo": "https://cdn.example.com/my-works/assets/logo.png",
  "footerChannels": [
    {
      "icon": "wechat",
      "label": "公众号",
      "qrImage": "https://cdn.example.com/my-works/assets/wechat-qr.png"
    }
  ]
}
```

`site.json` 与 `assets/` 都不会触发前端重新构建，改完上传即可生效（必要时刷新 CDN 缓存）。

## 与本地目录同步

```bash
10coding-works pull --out ./content      # 拉取远端内容
10coding-works check --from ./content    # 检查本地与远端是否一致
10coding-works sync --from ./content     # 只传变化的 md
10coding-works publish --from ./content  # 全量上传
```

`check` 适合放在提交前或 CI 中，确保本地内容已经发布：

```bash
10coding-works check || echo "内容还没同步到远端"
```

## 常见问题

**Q: `site.json` 上传了但页面没变？**
CDN 可能缓存了旧文件。刷新 `/site.json` 的缓存，或把该路径设成短缓存/不缓存。

**Q: 图片直链 403？**
如果对象存储开了防盗链，直接打开资源 URL 会没有 Referer 而被拒绝；站点内引用通常正常。按需允许空 Referer 或把站点域名加入白名单。

**Q: `assets/` 会被 `pull` 下来吗？**
不会。`pull` / `sync` / `check` 只处理 md、`works.json`、`site.json`。

## License

MIT
