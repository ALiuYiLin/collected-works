# 10coding-works

作品集 CLI：把 markdown、站点配置与静态资源上传到 OSS，并维护 works.json 索引。

## 安装

```bash
npm i -g 10coding-works
10coding-works config init
```

也可以不安装直接用：

```bash
npx 10coding-works config init
```

作品 CLI：把 md 上传到 OSS，并维护一份全局 `works/works.json`（列表数据）。**没有项目概念、没有 profile、没有按命令的项目参数**。

## 配置（一次）

```bash
10coding-works config init                 # 生成 config.env（dotenv 格式，带注释与示例）
10coding-works config set \
  --endpoint https://s3.oss-cn-beijing.aliyuncs.com \
  --region cn-beijing \
  --bucket my-bucket \
  --access-key-id xxx \
  --secret-access-key xxx \
  --prefix collected-works \
  --public-base https://static.10coding.com/works

10coding-works config                      # 查看当前配置（secret 打码）与配置文件路径
10coding-works config path                 # 配置文件位置（默认当前目录 ./config.env）
10coding-works config init --force         # 覆盖重建
10coding-works config set config.env       # 切换/创建配置文件（记住位置）
10coding-works config set config.env --bucket xxx   # 指定文件并写入
10coding-works config unset                # 清空配置项
```

配置文件是 dotenv 格式，默认生成在当前目录 `./config.env`（已 gitignore），可直接编辑：

```bash
WORKS_ENDPOINT=https://s3.oss-cn-beijing.aliyuncs.com
WORKS_REGION=cn-beijing
WORKS_BUCKET=my-bucket
WORKS_ACCESS_KEY_ID=xxx
WORKS_SECRET_ACCESS_KEY=xxx
WORKS_PREFIX=collected-works
WORKS_PUBLIC_BASE=https://static.10coding.com/works
```

优先级：环境变量（`WORKS_*`，兼容 `NUXT_S3_*`）> config.env > 默认值。配置文件写入后权限 0600。

## 存储约定

```
<prefix>/
├─ works.json          # 索引：items[].md 指向同目录 md
├─ site.json           # 站点配置
├─ assets/             # 图片、二维码等静态资源（不参与 check/pull/sync）
└─ <id>.md             # 作品 md（平铺）
```

- md 上传到 `<prefix>/<文件名>`。
- `works.json` 里每条记录 `md`（相对数据根，如 `xxx.md`）和列表字段，由 CLI 生成/更新。
- 没有每个项目自己的索引文件。

## 命令

```bash
10coding-works list [--json]                 # 原样列出 <prefix>/ 下的 md key
10coding-works get <key|文件名>               # 打印 md
10coding-works work init [name]             # 生成作品 md 模板（默认当前目录 ./<name>.md）
10coding-works add <file.md>                 # 上传 + upsert index（已存在会拒绝）
10coding-works set <file.md>                 # 覆盖已存在的 md + upsert index
10coding-works rm <key|文件名> --force        # 删 md + 删 index 条目
10coding-works index                         # 扫描远端所有 md，重建 works.json
10coding-works check [--json]                # 比较本地 works/ 与远程（不一致时退出码 1）
10coding-works pull [--out <dir>]            # 下载 md + works.json + site.json（默认 ./works）
10coding-works sync [--from <dir>] [--prune] # 对比 ETag，只传改动；--prune 删除远端多余 md
10coding-works publish [--from <dir>]        # 全量上传 md + site.json + 重建 works.json
10coding-works image upload <file.md...>     # 把 md 里的本地图片转存到 <prefix>/assets/<hash>
10coding-works asset upload <file|dir>       # 上传到 <prefix>/assets/（目录需 --recursive）
10coding-works asset list                    # 列出 assets/
10coding-works asset rm <name> --force       # 删除资源
10coding-works site upload [file.json]       # 上传站点配置到 <prefix>/site.json（默认 ./site.json）
10coding-works site get [--out file]         # 下载站点配置
```

通用参数：`--dry-run`、`--json`。

## md 图片转存（图床）

```bash
10coding-works image upload ./works/lantern-type.md
10coding-works image upload ./a.md ./b.md --dry-run
```

- 扫描 `![](...)` 与 `<img src="...">` 里的**本地相对路径**（跳过 http(s)、data、站内绝对路径）
- 按文件内容 sha256 前 16 位命名，上传到 `<prefix>/assets/<hash>.<ext>`
- 把 md 里的路径替换成 `<WORKS_PUBLIC_BASE>/assets/<hash>.<ext>`
- 已上传过的 hash 会跳过（幂等）
- `WORKS_PUBLIC_BASE` 没配时可用 `--base https://static.10coding.com/works`

## 资源文件（assets）

```bash
10coding-works asset upload ./wechat-10coding.jpg          # → <prefix>/assets/wechat-10coding.jpg
10coding-works asset upload ./qr.png --as wechat-qr-v2.png
10coding-works asset upload ./images --recursive
10coding-works asset list
10coding-works asset rm wechat-10coding.jpg --force
```

- 资源以 `Cache-Control: public, max-age=31536000, immutable` 上传，**换图请改文件名**（如 `-v2`），否则 CDN 可能一直用旧缓存。
- `check` / `pull` / `sync` / `publish` 都会忽略 `assets/`，不会把资源拉到本地，也不会因资源差异阻止 push。
- 在 `site.json` 里直接引用绝对地址：
  ```json
  "logo": "https://static.10coding.com/works/assets/logo.png",
  "qrImage": "https://static.10coding.com/works/assets/wechat-10coding.jpg"
  ```

## git pre-push 检查

仓库内置 `.githooks/pre-push`：推送前执行 `10coding-works check`，本地 `works/` 与远程不一致时阻止推送。

```bash
pnpm hooks:install   # 设置 core.hooksPath=.githooks（每个 clone 执行一次）
WORKS_SKIP_HOOK=1 git push   # 临时跳过
```

## 校验

`add/set/publish/sync` 会检查：

- `frontmatter.title / summary / category` 必填
- `frontmatter.tabs` 数量与正文 `:::tab` 数量一致

缺 frontmatter 的 md 在 `index` 时会被跳过并打印 `[skip]`。

## 开发

```bash
pnpm -C packages/cli build       # Rollup → dist/index.js（bin: 10coding-works）
pnpm -C packages/cli typecheck
```

在仓库根用 `pnpm works ...`（会先构建再运行）。
