# LIZ-MVP-001 执行环境

## 主机与系统

- 平台：Windows 10 家庭中文版，版本 10.0.19045，64 位
- 显示设备标识：`\\.\DISPLAY5`，当前分辨率 2048×1152
- Shell：PowerShell 7.6.4
- 本地工作区：`D:\Desktop\lizify`（主克隆 `lizfy`、实施 worktree `worktrees\liz-mvp-001`、全新克隆验证目录 `fresh-clone-verify-*`，均位于本机磁盘）
- 网络：本机直连 github.com:443 超时，使用本机 HTTP(S) 代理 `http://127.0.0.1:7897` 访问 GitHub 与 npmjs；未在交付物中记录任何凭据或 token

## 运行时与工具

| 工具 | 版本 | 备注 |
|---|---|---|
| Node.js | v22.23.2 | 满足 `engines.node >=22.22.2`；GitHub Actions 使用 Node 22 LTS |
| npm | 10.9.8 | 本机默认 registry 为 `https://registry.npmmirror.com/`；全新克隆复验使用 `npm_config_registry=https://registry.npmjs.org/` 覆盖 |
| git | 2.56.0.windows.4 | 普通 push，未 force-push；Windows `core.autocrlf` 行为已通过 Prettier `endOfLine: "auto"` 兼容 |
| GitHub Actions runner | ubuntu-latest | 默认 npmjs registry；run `49759982314` 成功 |

## 应用依赖（实际安装版本，与 package.json / package-lock.json 一致）

- react 19.3.1
- react-dom 19.3.1
- react-router-dom 7.18.7

开发依赖：

- vite 8.4.4
- @vitejs/plugin-react 6.3.1
- typescript 6.0.3（`typescript-eslint` 8.76.0 peer 范围为 `<6.1.0`，因此采用 6.0.x 而非 7.x）
- eslint 10.17.0、@eslint/js 10.0.1、typescript-eslint 8.76.0、eslint-plugin-react-hooks 7.1.1、eslint-plugin-react-refresh 0.5.8、globals 17.15.0
- prettier 3.10.3
- vitest 5.1.2、jsdom 31.3.0
- @testing-library/react 16.3.3、@testing-library/dom 10.4.2、@testing-library/jest-dom 8.0.0、@testing-library/user-event 14.6.15
- @playwright/test 1.66.0
- @types/node 22.20.8、@types/react 19.3.4、@types/react-dom 19.3.0

npm 安装记录：`npm install` 共安装 233 packages；`package-lock.json` 重新生成后包含 259 条 resolved/integrity 记录，resolved 全部为 `https://registry.npmjs.org/`（npmjs=259，npmmirror=0）。

## 浏览器与 Playwright

| 浏览器 | 版本/来源 | 证据 |
|---|---|---|
| Playwright Chromium（bundled） | Chrome for Testing 160.0.8195.19，Playwright chromium build v1259；含 Headless Shell 160.0.8195.19，安装于 `%LOCALAPPDATA%\ms-playwright` | `npm run test:e2e` 11/11 通过；截图由该浏览器生成 |
| 桌面 Google Chrome（channel `chrome`） | 158.0.8127.109，`C:\Program Files\Google\Chrome\Application\chrome.exe` | `fresh-clone-74a3c03/test-e2e-browsers.log` 中 11/11 通过 |
| 桌面 Microsoft Edge（channel `msedge`） | 159.0.4402.55，`C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe` | `fresh-clone-74a3c03/test-e2e-browsers.log` 中 11/11 通过 |

Playwright 配置：

- E2E 工作目录 `e2e/`，`testMatch` 仅匹配 `*.spec.ts`。
- `baseURL`：`http://127.0.0.1:4173`。
- `webServer`：`npx vite preview --host 127.0.0.1 --port 4173 --strictPort`，`reuseExistingServer: false`。
- projects：`chromium`（默认 `test:e2e`）、`chrome`、`msedge`（`test:e2e:browsers`）。
- CI 下 `retries: 1`、`workers: 1`、`forbidOnly: true`。

## 测试视口

- 设计基准与主测视口：1440×900
- 附加桌面视口：1280×800、1024×768
- 小于桌面阈值提示验证：900×800（`<1024px` 显示电脑端访问提示；`1024px` 恢复桌面应用）

## 审计工具与证据生成

- 截图脚本：`npm run evidence:screenshots`（`node e2e/capture-screenshots.mjs`），基于已构建 `dist/` 启动 preview，使用 Playwright Chromium 输出 5 张 PNG。
- Vitest JSON 报告：通过环境变量 `VITEST_JSON_OUTPUT` 启用，最终写入 `test-results/vitest-results.json`。
- Playwright JSON 报告：通过环境变量 `PLAYWRIGHT_JSON_OUTPUT` 启用，最终写入 `test-results/playwright-results-chromium.json`。
- 全新克隆复验目录：`D:\Desktop\lizify\fresh-clone-verify-74a3c03`，其 `audits\liz-mvp-001\test-results\fresh-clone-74a3c03\*.log` 已复制到本证据目录。
- CI 元数据：通过 GitHub REST API（使用 git credential 临时读取的凭据，未输出、未保存、用后清除）查询并汇总到 `test-results/ci-runs.json`。