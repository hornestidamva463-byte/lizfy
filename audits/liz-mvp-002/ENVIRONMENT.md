# LIZ-MVP-002 执行环境

## 1. 本机环境

| 项目 | 值 |
|---|---|
| 操作系统 | Microsoft Windows 10 家庭中文版，Version 10.0.19045，Build 19045 |
| Shell | PowerShell 7.6.4（pwsh） |
| Node.js | v22.23.2 |
| npm | 10.9.8 |
| Git | 2.56.0.windows.4 |
| Google Chrome | 158.0.8127.109（`C:\Program Files\Google\Chrome\Application\chrome.exe`） |
| Microsoft Edge | 159.0.4402.55（`C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`） |
| 工作目录（Worktree） | `D:\Desktop\lizify\worktrees\liz-mvp-002` |
| 主 clone | `D:\Desktop\lizify\lizfy` |
| 全新克隆目录 | `D:\Desktop\lizify\fresh-clone-liz-mvp-002-1d30d61` |
| 时区 | Asia/Shanghai（UTC+8），审计日期 2026-12-16 |

## 2. 仓库与分支

| 项目 | 值 |
|---|---|
| 仓库 | `https://github.com/hornestidamva463-byte/lizfy.git` |
| 固定父提交 | `75b236ce8bd2711e27ecf81946a5d322aa83628d` |
| 实施分支 | `feat/liz-mvp-002-content-model-20261216` |
| 实施 Commit 1 | `1d30d6132fc335d8fbf0106aa86735fbe76fbc07` |
| 远端 main（未修改） | `a9abdc7e5d48984b3a2434b4e2d8d9530a746719` |

## 3. 依赖与网络

- 包管理器：npm；lockfile 为 `package-lock.json`。
- 本机默认 npm registry 配置为 `https://registry.npmmirror.com/`，而 lockfile resolved 为 `https://registry.npmjs.org/`；个别包在 npmmirror 返回 E404，因此 `npm ci` 与 `npm install zod` 使用环境变量 `npm_config_registry=https://registry.npmjs.org/`。
- 直连 github.com:443 在本机环境常超时，Git 操作使用本地 HTTP(S) 代理 `http://127.0.0.1:7897`（Worktree 已设置 repo-local `http.proxy` / `https.proxy`，克隆命令通过 `-c http.proxy=... -c https.proxy=...` 传入）。
- npm 下载同时使用 `HTTP_PROXY=http://127.0.0.1:7897`、`HTTPS_PROXY=http://127.0.0.1:7897`、`npm_config_proxy`、`npm_config_https_proxy`。
- 以上代理配置仅用于安装依赖与访问 GitHub；应用运行时不发起网络请求，不包含后端、账号、云同步或生成式 AI。
- 未在仓库、日志或本文件中保存任何访问令牌、Git 凭据或敏感环境变量值。

## 4. 工具链版本

- React 19.3.1、React Router DOM 7.18.7、Vite 8.4.4、TypeScript 6.0.3、ESLint 10.17.0、Prettier 3.10.3、Vitest 5.1.2、@testing-library/react 16.3.3、@playwright/test 1.66.0。
- 本任务仅新增运行时依赖 `zod@4.6.7`；未升级其他依赖。

## 5. 门禁运行环境变量

- `npm_config_registry=https://registry.npmjs.org/`
- `HTTP_PROXY=http://127.0.0.1:7897`、`HTTPS_PROXY=http://127.0.0.1:7897`
- `npm_config_proxy=http://127.0.0.1:7897`、`npm_config_https_proxy=http://127.0.0.1:7897`
- 单元测试 JSON：`VITEST_JSON_OUTPUT` 指向审计证据目录的 `unit-test.json`
- Playwright JSON：`PLAYWRIGHT_JSON_OUTPUT` 指向审计证据目录的 `playwright-chromium.json` / `playwright-browsers.json`
- 全新克隆使用 `git -c core.autocrlf=false`，避免 Windows 自动换行转换影响 SHA256 原始字节复核。