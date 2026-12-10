# Changesets

发布流程基于 [changesets](https://github.com/changesets/changesets)。

## 日常用法

```bash
pnpm changeset
```

选择要发布的包（当前只有 `10coding-works`）、版本类型（patch/minor/major）并写说明。提交生成的 `.changeset/*.md`。

合并到 master 后，Release workflow 会：

1. 开一个 **Version Packages** PR，更新 `packages/cli/package.json` 与 CHANGELOG；
2. 合并该 PR 后，构建并以 npm Trusted Publishing 发布；
3. 自动打 tag、创建 GitHub Release。

## 只发布 CLI

`.changeset/config.json` 的 `ignore` 已包含：

- `@collected-works/web`
- `@collected-works/mdit-render`
- `@collected-works/mdit-remote`

这些私有包不会参与版本与发布。

## 首次发布

npm Trusted Publishing 只能给**已存在**的包配置。首次发布 `0.1.0` 需要手动执行一次：

```bash
cd packages/cli
pnpm build
npm publish --access public
```

然后到 npm 包设置 → Trusted Publisher 填写：

- Owner: `ALiuYiLin`
- Repository: `collected-works`
- Workflow: `release.yml`
- Environment: 留空

之后 `release.yml` 的 publish job 使用 OIDC，不再需要 `NPM_TOKEN`。

## 本地发布（可选）

本地跑 `pnpm release` 需要 npm 登录或 token；CI 不需要。
