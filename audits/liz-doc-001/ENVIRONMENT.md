# LIZ-DOC-001 执行环境

## 主机与系统

- 平台：Windows 10 家庭中文版，版本 10.0.19045，64 位
- Shell：PowerShell 7.6.4
- 仓库主目录：`D:\Desktop\lizify\lizfy`
- 本轮独立 Worktree：`D:\Desktop\lizify\worktrees\liz-doc-001`
- 文档提交全新克隆目录：`D:\Desktop\lizify\fresh-clone-doc-001-a872a9c`
- 本地网络代理：`http://127.0.0.1:7897`（用于 GitHub 访问与本机 npm registry 限制覆盖；未保存任何凭据或 token）
- npm 默认 registry：`https://registry.npmmirror.com/`；本轮 `npm ci` 使用 `npm_config_registry=https://registry.npmjs.org/` 覆盖

## 运行时与工具

| 工具 | 版本 |
|---|---|
| Node.js | v22.23.2 |
| npm | 10.9.8 |
| git | 2.56.0.windows.4 |
| PowerShell | 7.6.4 |

## 项目依赖

本任务仅修改 Markdown 文档，未修改 `package.json` 与 `package-lock.json`，依赖与固定父提交 `6d7a616ace31b10defef516c4fece0fee4d83291` 一致。为执行任务要求的 `npm run format:check`，在独立 Worktree 与全新克隆目录分别执行全新 `npm ci --no-fund --no-audit`（安装 233 packages），未将旧目录 `node_modules` 复用作为复验依据。

## 浏览器与测试范围

- 本任务为纯文档同步，不修改产品源码、依赖、配置或 CI；任务书要求的检查为 Git diff 范围检查、`git diff --check`、`npm run format:check`、允许范围确认、SHA256 清单复核与 GitHub 全新克隆复验。
- 未执行 Vitest、TypeScript、构建与 Playwright/Chrome/Edge 测试（无代码改动需要回归）；未触发 GitHub Actions（任务书未要求，且未修改 workflow）。

## 换行与 SHA256

- 本机 Windows Git 对文本文件存在 LF/CRLF 转换，`tasks/README.md` 提交时出现 LF 将被替换为 CRLF 的常规提示；未改变文件内容。
- `SHA256SUMS.txt` 对文本文件按 Git blob 的 LF 规范内容计算，无图片等二进制证据；全新克隆复验使用 `git -c core.autocrlf=false clone ...` 保持工作区 LF，可按工作区原始字节直接复核清单。
- 审计证据文件位于 `audits/liz-doc-001/`：`REPORT.md`、`COMMAND-LOG.md`、`ENVIRONMENT.md`、`SHA256SUMS.txt`、`test-results/`（scope-check、diff-check、npm-ci、format-check 原始日志）与 `test-results/fresh-clone/`（全新克隆复验日志）。