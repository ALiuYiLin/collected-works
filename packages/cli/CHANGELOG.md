# 10coding-works

## 0.1.2

### Patch Changes

- 6b076fe: 修复全局安装后启动报 `Cannot find package 'cac'`：把 `cac` 从 devDependencies 移到 dependencies。

## 0.1.1

### Patch Changes

- d75cb2d: 重构 CLI 内部结构，改用 cac 解析参数，命令与行为保持不变。
  
  - 拆分 `commands` / `services` / `lib` / `output` 分层
  - 用 `cac` 替换手写参数解析，补齐 `--help` 与未知参数校验
  - 修复本地目录同步、资源与站点命令的路径处理
