# LIZ-MVP-001-R1 审计报告

**任务：** LIZ-MVP-001-R1 — 键盘跳过链接后的焦点可见性修复（P2-01）  
**仓库：** `hornestidamva463-byte/lizfy`  
**实施分支：** `fix/liz-mvp-001-r1-skip-focus-20261216`  
**固定父提交：** `2d7a170be0eabf409aec1c03c17a317ed89c8143`  
**代码整改提交（Commit 1）：** `8dfff87cbe3cdca2b5c8b9a6f22769a1491df0ca`  
**审计证据提交（Commit 2）：** 本报告所在提交，直接父提交为 `8dfff87cbe3cdca2b5c8b9a6f22769a1491df0ca`，仅包含 `audits/liz-mvp-001-r1/**`；其 SHA 与最终分支 HEAD 以 `git rev-parse HEAD` 为准，并在最终交付回复中给出（提交哈希无法自引用写入自身）  
**最终状态：** READY FOR INDEPENDENT REVIEW（等待 ChatGPT 独立审核，不宣布 ACCEPTED）

## 1. 整改范围与结论

仅针对第一轮独立审核提出的 P2-01：跳过链接激活后 `#main-content` 虽获得键盘焦点，但 `.main:focus { outline: none; }` 主动移除了焦点轮廓。本轮仅修改 `src/app/AppShell.module.css` 与 `e2e/desktop-shell.spec.ts`，新增 `audits/liz-mvp-001-r1/**` 审计证据目录，未改动任何其他文件、依赖、配置、工作流或受保护文档。

- CSS 修复：移除 `outline: none`，改为 `outline: 3px solid var(--color-focus); outline-offset: -3px;`，使用项目已有 Token `--color-focus`（`#b45309`），轮廓宽度 3px（≥2px），`outline-offset: -3px` 使轮廓绘制在 main 元素内，不改变页面尺寸、侧边栏/顶部栏布局与内容排版，不依赖 hover。
- 自动化测试：在 `e2e/desktop-shell.spec.ts` 新增独立 Playwright 用例，执行“打开首页 → Tab 首个焦点为「跳到主要内容」→ Enter → 确认 `#main-content` 获得焦点 → 读取 `getComputedStyle` 计算样式 → 断言 outline-style 不为 none、outline-width ≥ 2px、outline-color 非透明 → 确认侧边栏导航、主内容标题与跳过链接仍存在”。原帮助面板键盘操作测试完整保留未修改。
- 本地与 GitHub 全新克隆八项门禁全部实际执行，退出码均为 0；Chrome/Edge 通道实际运行通过。

## 2. Git 基线与分支

- 实施分支：`fix/liz-mvp-001-r1-skip-focus-20261216`
- 开始前检查：本地与远端均不存在同名分支，未复用任何已有分支。
- 从固定父提交 `2d7a170be0eabf409aec1c03c17a317ed89c8143` 创建独立 Worktree：`D:\Desktop\lizify\worktrees\liz-mvp-001-r1`。
- Commit 1（代码整改）：`8dfff87cbe3cdca2b5c8b9a6f22769a1491df0ca`，父提交 `2d7a170be0eabf409aec1c03c17a317ed89c8143`，修改 2 个文件（`src/app/AppShell.module.css`、`e2e/desktop-shell.spec.ts`），+45 / -1 行。
- Commit 2（审计证据）：本报告所在提交，父提交 `8dfff87cbe3cdca2b5c8b9a6f22769a1491df0ca`，仅新增 `audits/liz-mvp-001-r1/**`。
- 未修改 `main`（保持 `a9abdc7e5d48984b3a2434b4e2d8d9530a746719`），未修改原实施分支 `feat/liz-mvp-001-desktop-shell-20261216`（保持 `2d7a170be0eabf409aec1c03c17a317ed89c8143`），未创建 PR，未合并，未部署，未 force-push。

## 3. 修改文件与理由

| 路径 | 修改内容 | 理由 |
|---|---|---|
| `src/app/AppShell.module.css` | `.main:focus` 由 `outline: none;` 改为 `outline: 3px solid var(--color-focus); outline-offset: -3px;` | 修复 P2-01：保证跳过链接后主要内容区域焦点轮廓真实可见，使用现有设计 Token，不改变布局 |
| `e2e/desktop-shell.spec.ts` | 新增 1 个 Playwright 测试，43 行；原 11 个测试保持不动 | 用浏览器计算样式自动验证焦点轮廓可见性及原有导航/内容/跳过链接未受影响 |
| `audits/liz-mvp-001-r1/**` | 新增报告、环境、命令日志、原始门禁日志与 SHA256 清单 | 任务要求的审计证据 |

未修改：`package.json`、`package-lock.json`、`.github/workflows/**`、`README.md`、`docs/**`、`tasks/**`、`resources/**`、其他业务页面与组件、`src/styles/tokens.css` 等。

## 4. 测试数量

- Vitest 单元测试：2 个测试文件，29 个测试通过（未新增、未修改；29/29）。
- Playwright E2E：原 11 个测试全部保留，新增 1 个，共 12 个测试；Chromium 12/12 通过；Chrome 通道 12/12、Edge 通道 12/12，共 24/24 通过。
- 修改的测试文件：1 个（`e2e/desktop-shell.spec.ts`）；新增测试：1 个；修改现有测试：0 个。

## 5. 门禁执行结果

### 5.1 本地 Worktree（`D:\Desktop\lizify\worktrees\liz-mvp-001-r1`）

| 命令 | 开始时间（+08:00） | 耗时 | 退出码 | 结果 | 原始日志 |
|---|---|---|---|---|---|
| `npm ci --no-fund --no-audit` | 18:56:43 | 151.75s | 0 | 通过 | `test-results/npm-ci.log` |
| `npm run lint` | 18:50:28 | 17.30s | 0 | 通过 | `test-results/lint.log` |
| `npm run typecheck` | 18:50:45 | 7.39s | 0 | 通过 | `test-results/typecheck.log` |
| `npm run test` | 18:50:53 | 23.76s | 0 | 通过（29/29） | `test-results/unit-test.log` |
| `npm run build` | 18:51:16 | 11.32s | 0 | 通过 | `test-results/build.log` |
| `npm run format:check` | 18:51:28 | 3.16s | 0 | 通过 | `test-results/format-check.log` |
| `npm run test:e2e` | 18:51:31 | 38.22s | 0 | 通过（Chromium 12/12） | `test-results/playwright-chromium.log` |
| `npm run test:e2e:browsers` | 18:52:09 | 48.37s | 0 | 通过（Chrome 12 + Edge 12 = 24/24） | `test-results/playwright-browsers.log` |

说明：首次 `npm run format:check` 在格式化新测试代码前失败（`e2e/desktop-shell.spec.ts` 换行不符合 Prettier），执行 `npx prettier --write e2e/desktop-shell.spec.ts` 后重新执行全部门禁并记录上方最终日志；最终提交代码已通过格式检查。所有门禁均为本轮修改后实际执行，未使用旧日志。

### 5.2 GitHub 全新克隆（代码整改提交 `8dfff87`）

- 目录：`D:\Desktop\lizify\fresh-clone-r1-8dfff87`
- 克隆来源：`https://github.com/hornestidamva463-byte/lizfy.git`，分支 `fix/liz-mvp-001-r1-skip-focus-20261216`
- 克隆命令：`git -c core.autocrlf=false -c http.proxy=http://127.0.0.1:7897 -c https.proxy=http://127.0.0.1:7897 clone --branch fix/liz-mvp-001-r1-skip-focus-20261216 --single-branch https://github.com/hornestidamva463-byte/lizfy.git D:\Desktop\lizify\fresh-clone-r1-8dfff87`
- 克隆后 HEAD：`8dfff87cbe3cdca2b5c8b9a6f22769a1491df0ca`，与提交一致；初始 `git status --porcelain=v1` 为空。
- 依赖安装使用全新克隆目录独立 `npm ci`，未复用 Worktree 的 `node_modules`；因本机默认 npmmirror 与 lockfile 中 npmjs resolved URL 存在个别包 E404，设置 `npm_config_registry=https://registry.npmjs.org/` 与本地代理后成功。

| 命令 | 开始时间（+08:00） | 耗时 | 退出码 | 结果 | 原始日志 |
|---|---|---|---|---|---|
| `npm ci --no-fund --no-audit` | 18:53:48 | 20.88s | 0 | 通过 | `test-results/fresh-clone/npm-ci.log` |
| `npm run lint` | 18:54:09 | 12.46s | 0 | 通过 | `test-results/fresh-clone/lint.log` |
| `npm run typecheck` | 18:54:21 | 6.27s | 0 | 通过 | `test-results/fresh-clone/typecheck.log` |
| `npm run test` | 18:54:27 | 20.42s | 0 | 通过（29/29） | `test-results/fresh-clone/unit-test.log` |
| `npm run build` | 18:54:48 | 7.49s | 0 | 通过 | `test-results/fresh-clone/build.log` |
| `npm run format:check` | 18:54:55 | 2.93s | 0 | 通过 | `test-results/fresh-clone/format-check.log` |
| `npm run test:e2e` | 18:54:58 | 28.96s | 0 | 通过（Chromium 12/12） | `test-results/fresh-clone/playwright-chromium.log` |
| `npm run test:e2e:browsers` | 18:55:27 | 45.35s | 0 | 通过（Chrome 12 + Edge 12 = 24/24） | `test-results/fresh-clone/playwright-browsers.log` |

- 执行后 `git status --short` 为空（复验日志位于克隆目录中被忽略的本地副本目录，未污染工作区）；该克隆的日志已原样复制到 `test-results/fresh-clone/`。
- 最终分支 tip（包含证据提交）另行从 GitHub 全新克隆到独立目录复核；最终复验日志保存在独立目录，不向已提交分支追加任何文件。复核结果、最终提交 SHA、最终 tip CI run 链接在最终交付回复中给出。

## 6. CI

- 代码整改提交 `8dfff87cbe3cdca2b5c8b9a6f22769a1491df0ca`：通过 GitHub Actions `workflow_dispatch` 在实施分支触发既有 workflow `.github/workflows/liz-mvp-001-ci.yml`（未修改 workflow；该 workflow 的 push 触发仅包含 `feat/liz-mvp-001-desktop-shell-20261216` 与 `main`）。Run ID `49779754792`，conclusion `success`，job “Lint, typecheck, unit test, build, E2E” completed/success，链接：https://github.com/hornestidamva463-byte/lizfy/actions/runs/49779754792
- 最终分支 tip（Commit 2 证据提交）：因提交哈希自引用无法写入本报告，推送后同样通过 `workflow_dispatch` 触发，实际结论与 run 链接在最终交付回复中给出，不假定通过。

## 7. 全新克隆与 SHA256 复核

- SHA256 清单：`audits/liz-mvp-001-r1/SHA256SUMS.txt`，覆盖本目录除自身外全部证据文件（文件数在清单与最终回复中记录）。
- 计算规则：文本文件（`.md`、`.log`、`.json` 等）按 Git blob 的 LF 规范内容计算（消除 Windows `core.autocrlf` 检出的 CRLF 差异）；二进制文件如存在则按原始字节计算；本目录本轮无图片证据。
- Windows 换行处理：本机 Git 在 Windows 下检出文本可能转换为 CRLF，因此 `SHA256SUMS.txt` 统一基于 LF 规范内容生成；在 Linux/macOS 默认克隆中可直接 `cd audits/liz-mvp-001-r1 && sha256sum -c SHA256SUMS.txt`；在 Windows 可用 `git cat-file blob HEAD:audits/liz-mvp-001-r1/<path>` 复核，或在克隆时设置 `-c core.autocrlf=false` 后直接对工作区文件计算 SHA-256。
- 复核结果：清单不包含 `SHA256SUMS.txt` 自身；本地生成后逐项复核全部匹配；提交后 Git blob 复核与最终分支 tip 全新克隆（`-c core.autocrlf=false`）工作区逐文件复核结果在最终交付回复中给出，不伪造尚未执行的校验结果。

## 8. 未验证事项与新风险

- 未进行 ChatGPT 独立审核与最终验收；本报告不宣布 ACCEPTED。
- 浏览器覆盖：Playwright Chromium 12 个 E2E 用例通过；Chrome 与 Edge 通过本机通道各 12 个用例通过；Firefox、Safari 未测试（非目标浏览器）。
- 无障碍验证为自动化的计算样式与键盘流程检查（Tab、Enter、焦点转移、`outline-style/width/color`、原有导航/内容/跳过链接存在性）；未执行完整屏幕阅读器或 axe 自动化审计。
- 本轮未重新生成页面截图（任务未要求；改动仅作用于 `:focus` 状态，不改变静止布局与颜色体系）；三个桌面视口无溢出/无重叠的原有 Playwright 用例在 Chromium、Chrome、Edge 全部重新执行并通过。
- CI 触发方式说明：既有 workflow 的 push 分支不含本修复分支，且任务禁止修改 `.github/workflows/**`，因此使用既有 `workflow_dispatch` 在修复分支触发只读 CI；未新增或修改任何 workflow 步骤、权限或触发配置。
- 环境限制：本机默认 npm registry 为 npmmirror，与 lockfile 的 npmjs URL 在个别包存在 E404；全新克隆通过 `npm_config_registry=https://registry.npmjs.org/` 与本地代理完成，不影响 GitHub Actions Ubuntu 默认 npmjs 运行。本地一次 `npm ci` 耗时 151.75s 为代理网络波动，退出码 0。
- 新增风险：预期无新增功能性风险。`.main:focus` 使用内部 `outline-offset: -3px`，轮廓绘制在主要内容区域边缘内侧，不参与布局（outline 不占布局空间），页面尺寸与导航布局不变；鼠标正常操作不受 `:focus` 样式阻碍。未发现任务范围以外的代码问题需要修复；按任务边界未做任何顺手重构。