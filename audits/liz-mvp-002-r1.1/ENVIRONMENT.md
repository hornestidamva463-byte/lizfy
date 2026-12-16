# LIZ-MVP-002-R1.1 执行环境

## 1. 本机环境

| 项目 | 值 |
|---|---|
| 操作系统 | Microsoft Windows 10 家庭中文版，Version 10.0.19045，Build 19045 |
| Shell | PowerShell 7.6.4（pwsh） |
| Node.js | v22.23.2 |
| npm | 10.9.8 |
| Git | 2.56.0.windows.4 |
| Google Chrome | 158.0.8127.109 |
| Microsoft Edge | 159.0.4402.55 |
| 主 clone | `D:\Desktop\lizify\lizfy` |
| R1.1 独立 Worktree | `D:\Desktop\lizify\worktrees\liz-mvp-002-r1.1` |
| R1 Worktree（历史，未修改） | `D:\Desktop\lizify\worktrees\liz-mvp-002-r1` |
| 原 LIZ-MVP-002 Worktree（历史，未修改） | `D:\Desktop\lizify\worktrees\liz-mvp-002` |
| 时区 | Asia/Shanghai（UTC+8），审计日期 2026-12-16 |

## 2. 仓库与分支

| 项目 | 值 |
|---|---|
| 仓库 | `https://github.com/hornestidamva463-byte/lizfy.git` |
| 固定父提交 | `f90cac097dbeb10da2606297290433820a3b10ac`（LIZ-MVP-002-R1 最终 HEAD） |
| 新分支 | `fix/liz-mvp-002-r1.1-gate-hardening-20261216` |
| R1 分支（未修改） | `fix/liz-mvp-002-contract-alignment-20261216`（仍为 `f90cac097dbeb10da2606297290433820a3b10ac`） |
| 原实施分支（未修改） | `feat/liz-mvp-002-content-model-20261216`（仍为 `6045ddf3e570598dc67e5eab5f776a0f94f1db3a`） |
| `main`（未修改） | `a9abdc7e5d48984b3a2434b4e2d8d9530a746719` |
| Commit 1（实现） | `bde9215957484991af82f5031ad3acffef214733` |
| Commit 2（审计证据） | `09d65a73c535deee9492fdbfa611b2bdd86e6538`；直接父提交 `bde9215957484991af82f5031ad3acffef214733` |
| 最终分支 HEAD（Commit 3） | 以最终交付回复与远端分支为准；直接父提交为 `09d65a73c535deee9492fdbfa611b2bdd86e6538` |
| Commit 2 全新克隆目录 | `D:\Desktop\lizify\fresh-clone-liz-mvp-002-r1.1-09d65a7` |
| 最终 Commit 3 外部复验日志目录 | `D:\Desktop\lizify\final-verification-liz-mvp-002-r1.1-<最终短SHA>` |

## 3. 依赖与网络

- 依赖未新增或升级：`package.json` 与 `package-lock.json` 均未修改；继续使用既有 `zod@4.6.7`。
- 本机默认 npm registry 配置为 `https://registry.npmjs.org/` 或镜像；`npm ci` 显式设置 `npm_config_registry=https://registry.npmjs.org/`，共安装 233 个包。
- 直连 github.com:443 在本机环境常超时，Git 与 npm 使用本地代理 `http://127.0.0.1:7897`。全新克隆命令通过 `-c core.autocrlf=false -c http.proxy=... -c https.proxy=...` 传入，以便按工作区原始字节复核 SHA-256。
- 以上代理配置仅用于安装依赖与访问 GitHub；应用运行时不发起网络请求。
- 未在仓库、日志或本文件中保存任何访问令牌、Git 凭据或敏感环境变量值。

## 4. 工具链版本（来自 package.json / lockfile）

- React 19.3.1、React Router DOM 7.18.7、Vite 8.4.4、TypeScript 6.0.3、ESLint 10.17.0、Prettier 3.10.3、Vitest 5.1.2、@testing-library/react 16.3.3、@playwright/test 1.66.0、Zod 4.6.7。

## 5. 门禁运行环境变量

- `npm_config_registry=https://registry.npmjs.org/`
- `HTTP_PROXY=http://127.0.0.1:7897`、`HTTPS_PROXY=http://127.0.0.1:7897`
- `npm_config_proxy=http://127.0.0.1:7897`、`npm_config_https_proxy=http://127.0.0.1:7897`
- 单元测试 JSON：`VITEST_JSON_OUTPUT` 指向审计证据目录的 `unit-test.json`
- Playwright JSON：`PLAYWRIGHT_JSON_OUTPUT` 指向审计证据目录的 `playwright-chromium.json` / `playwright-browsers.json`
- 全新克隆使用 `git -c core.autocrlf=false`，避免 Windows 自动换行转换影响 SHA256 原始字节复核。

## 6. 未修改的受保护文件

- `.github/workflows/**`、`docs/PROJECT-CHARTER.md`、`docs/TECHNICAL-ARCHITECTURE.md`、`README.md`、其他业务页面/导航、`tasks/LIZ-MVP-002-data-model-and-course-skeleton.md`、原始资源候选登记文件、`package.json`、`package-lock.json`、`src/domain/content/repository.ts`、`audits/liz-mvp-002-r1/**` 均未修改。
