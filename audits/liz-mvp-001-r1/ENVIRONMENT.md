# LIZ-MVP-001-R1 执行环境

## 主机与系统

- 平台：Windows 10 家庭中文版，版本 10.0.19045，64 位
- Shell：PowerShell 7.6.4
- 仓库主目录：`D:\Desktop\lizify\lizfy`
- 本轮独立 Worktree：`D:\Desktop\lizify\worktrees\liz-mvp-001-r1`
- 代码提交全新克隆复验目录：`D:\Desktop\lizify\fresh-clone-r1-8dfff87`
- 网络：本机直连 github.com:443 超时，使用本地代理 `http://127.0.0.1:7897` 访问 GitHub 与 npmjs；未在交付物中保存任何凭据或 token
- npm 默认 registry：`https://registry.npmmirror.com/`；因 npmmirror 与 lockfile 中 npmjs resolved URL 在个别包返回 E404，本轮本地与全新克隆 `npm ci` 使用 `npm_config_registry=https://registry.npmjs.org/` 覆盖

## 运行时与工具

| 工具 | 版本 |
|---|---|
| Node.js | v22.23.2 |
| npm | 10.9.8 |
| git | 2.56.0.windows.4 |
| PowerShell | 7.6.4 |

## 项目依赖

本轮未修改 `package.json` 与 `package-lock.json`，依赖与固定父提交 `2d7a170be0eabf409aec1c03c17a317ed89c8143` 完全一致：

- 运行依赖：react 19.3.1、react-dom 19.3.1、react-router-dom 7.18.7
- 开发依赖：vite 8.4.4、@vitejs/plugin-react 6.3.1、typescript 6.0.3、eslint 10.17.0、@eslint/js 10.0.1、typescript-eslint 8.76.0、eslint-plugin-react-hooks 7.1.1、eslint-plugin-react-refresh 0.5.8、globals 17.15.0、prettier 3.10.3、vitest 5.1.2、jsdom 31.3.0、@testing-library/react 16.3.3、@testing-library/dom 10.4.2、@testing-library/jest-dom 8.0.0、@testing-library/user-event 14.6.15、@playwright/test 1.66.0、@types/node 22.20.8、@types/react 19.3.4、@types/react-dom 19.3.0
- `npm ci --no-fund --no-audit` 安装 233 packages（worktree 与全新克隆一致）

## 浏览器与视口

| 浏览器 | 版本/来源 | 本轮用途 |
|---|---|---|
| Playwright Chromium（bundled） | Chrome for Testing 160.0.8195.19，Playwright chromium build v1259，缓存于 `%LOCALAPPDATA%\ms-playwright` | `npm run test:e2e`：12 个 E2E 用例通过 |
| 桌面 Google Chrome（channel `chrome`） | 158.0.8127.109，`C:\Program Files\Google\Chrome\Application\chrome.exe` | `npm run test:e2e:browsers`：12 个用例通过 |
| 桌面 Microsoft Edge（channel `msedge`） | 159.0.4402.55，`C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe` | `npm run test:e2e:browsers`：12 个用例通过 |

- Playwright preview webServer：`npx vite preview --host 127.0.0.1 --port 4173 --strictPort`，`baseURL=http://127.0.0.1:4173`
- 原有桌面视口测试用例覆盖：1440×900、1280×800、1024×768；`<1024px`（1023、900）提示测试保留并通过
- 本轮新增测试不新增视口，使用默认 Playwright 桌面视口验证跳过链接焦点计算样式

## 换行与 SHA256

- Windows 环境 Git 可能在检出时将文本 LF 转为 CRLF；为兼容该环境且保证可跨平台复核，`SHA256SUMS.txt` 对文本文件按 Git blob 的 LF 规范内容计算 SHA-256；无二进制图片证据。
- 全新克隆复验使用 `git -c core.autocrlf=false clone ...`，工作区文本保持 LF，可直接原始字节复核清单；报告中同时说明 Windows 默认 CRLF 克隆可按 Git blob 复核。
- 所有复验日志按命令开始时间、耗时、退出码与完整输出写入对应 `test-results/` 日志文件。