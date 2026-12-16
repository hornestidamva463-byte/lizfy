# LIZ-MVP-001 — 工程脚手架与桌面应用框架

**状态：READY FOR DOUBAO EXECUTION**  
**任务类型：独立前端工程实施**  
**产品：lizfy — 高中化学必修一《离子反应》多模态互动学习系统**

## 0. 执行摘要

本任务只建立可运行、可测试、可构建的桌面网页工程底座，包括应用外壳、路由、桌面导航、占位页面、代码质量工具、自动化测试和 CI。

**本任务不开发真实课程、题库、知识诊断、化学公式解析、化学实验模拟、学习报告、IndexedDB 持久化、账号、后端或 AI 功能。** 这些属于后续独立任务。

完成后必须停止，提交独立分支和证据，等待 ChatGPT 独立审核。不得合并或部署。

## 1. 固定 Git 基线与分支

| 项目 | 固定值 |
|---|---|
| 仓库 | `hornestidamva463-byte/lizfy` |
| 架构批准基线分支 | `docs/liz-004-desktop-mvp-architecture-20261216` |
| 固定父提交（实施基线） | `1467131f0e7f2d9ced116c846a5711feb6209e36` |
| 实施分支 | `feat/liz-mvp-001-desktop-shell-20261216` |
| 任务书分支 | `docs/liz-mvp-001-task-brief-20261216` |
| 任务书路径 | `tasks/LIZ-MVP-001-DESKTOP-SHELL.md` |

执行要求：
1. 从固定父提交 `1467131f0e7f2d9ced116c846a5711feb6209e36` 创建或检出实施分支。
2. 开始修改前记录 `git rev-parse HEAD`、分支名、工作区状态、Node/npm/OS/浏览器版本。
3. 开始修改时 HEAD 必须与固定父提交完全一致；如不一致，立即停止并报告，不得自行 rebase/reset 到其他提交。
4. 使用独立 worktree；不得在其他 Agent 的工作区实施。
5. 首个实施提交必须以固定父提交为直接父提交。
6. 禁止 force-push、改写历史或复用其他任务分支。
7. 完成后推送该独立分支，等待审核。

## 2. 冻结的架构决策

以下决策已经由项目所有者批准，本任务不得自行替换：

- React + TypeScript + Vite，前端 SPA。
- 桌面浏览器优先，仅支持电脑端。
- 目标浏览器：桌面 Chrome、Edge。
- Node.js：执行时使用受支持的 LTS 版本，并记录实际版本。
- 包管理器：npm；必须提交 `package-lock.json`。
- 路由：React Router。
- 样式：CSS Modules + CSS Variables；不使用 Tailwind。
- 应用状态：本任务不引入全局状态库；后续复杂学习状态优先评估 React Context + reducer。
- 本任务不引入 Zustand、Redux、后端、数据库、IndexedDB、云服务、AI SDK 或付费 API。
- 本地开发/构建/测试，不配置部署流程。
- 不引入外部字体、第三方媒体、远程图片或不必要的 UI 组件库。

## 3. 允许修改的文件范围（严格 Allowlist）

只允许新增或修改下列路径：

### 工程与配置
- `package.json`
- `package-lock.json`
- `index.html`
- `vite.config.ts`
- `tsconfig.json`
- `tsconfig.app.json`
- `tsconfig.node.json`
- `eslint.config.js` 或 `eslint.config.mjs`
- `vitest.config.ts`
- `playwright.config.ts`
- `.prettierrc.json`
- `.prettierignore`
- `.gitignore`（仅允许追加必要忽略规则；不得删除或弱化现有规则）

### 应用源码与测试
- `src/**`
- `public/**`（仅允许项目自有、体积小的静态文件，例如 favicon；不得加入第三方媒体）
- `e2e/**`
- `tests/**`

### CI 与开发说明
- `.github/workflows/liz-mvp-001-ci.yml`
- `README.md`（仅可在现有内容后增加“本地开发与测试”说明，不得重写或删除已有项目定位、架构和治理内容）

### 本任务证据
- `audits/liz-mvp-001/**`

任何超出 Allowlist 的修改必须暂停并向 ChatGPT/项目所有者说明原因，未获批准不得继续。

## 4. 禁止修改的内容

- 不得修改 `AGENTS.md`、`docs/**`、`tasks/**)、`resources/**)。
- 不得改写项目章程、教材映射、知识点范围、资源准入或质量门禁。
- 不得修改默认分支、保护规则、仓库可见性或 GitHub 权限。
- 不得创建、修改或删除 GitHub Secrets。
- 不得新增部署 workflow、Pages 发布、CD、release 或自动合并配置。
- 不得合并到 `main`，不得向 `main` 推送，不得部署。
- 不得下载、镜像、打包或上传第三方教学资源。
- 不得加入真实学生个人信息或分析追踪 SDK。
- 不得为了“演示效果”添加虚假的学习成绩、掌握率、答题记录或模拟完成数据。

## 5. 工程实现要求

### 5.1 最小技术栈

必须具备：
- React；
- TypeScript strict；
- Vite；
- React Router；
- CSS Modules + CSS Variables；
- ESLint；
- Prettier；
- Vitest；
- React Testing Library；
- Playwright；
- GitHub Actions CI。

允许选择兼容的稳定版本，但必须在交付报告记录实际安装版本和 Node/npm 版本。不得无理由引入额外依赖。

### 5.2 页面外壳

建立桌面端统一布局：
- 左侧固定导航栏，建议宽度约 224–248 px；
- 顶部栏显示 lizfy 产品名、当前页面标题和简洁帮助入口；
- 中央主内容区，建议最大宽度约 1280 px；
- 视觉风格清晰、克制、适合高中化学学习；
- 主要操作有清楚的 hover、focus、active 状态；
- 不使用大量装饰卡片，不使用无意义的进度条或虚构数据；
- 导航使用语义化链接，支持键盘访问，当前路由有明确 active 状态。

### 5.3 页面路由骨架

以下路由必须可访问，页面可以是明确标注“后续任务实现”的占位页：

| 路由 | 页面名称 |
|---|---|
| `/` | 首页 |
| `/start` | 学习入口 |
| `/diagnostic` | 知识诊断 |
| `/path` | 学习路径 |
| `/learn/:topicId` | 知识课堂 |
| `/lab/conductivity` | 导电性实验室 |
| `/lab/ionic-reaction` | 离子反应实验室 |
| `/practice/equation-builder` | 离子方程式构建器 |
| `/assessment/final` | 章节测试 |
| `/report` | 学习报告 |
| `/settings/data` | 本地数据管理 |
| `*` | 404 页面 |

首页需要简短介绍 lizfy 和“开始学习”入口，但不得展示虚构学习统计。侧边栏至少提供：首页、开始学习、学习路径、知识课堂、互动实验室、题目练习、学习报告的可用入口；其他页面可由页面内链接到达。

### 5.4 占位内容规则

- 占位页必须清楚写明“当前为页面框架，具体学习功能将在后续阶段实现”或等价说明。
- 不得让学生误以为诊断、实验、评分、报告已经可用。
- 首页不显示假成绩、假掌握率、假错题数量。
- 不加入未经审核的化学知识讲解、化学反应结论或第三方资源。
- 未知路由显示友好 404，并提供返回首页链接。

### 5.5 桌面端约束

- 设计基准：1440×900。
- 必测视口：1440×900、1280×800、1024×768。
- 1024 px 及以上显示桌面应用。
- 视口宽度小于 1024 px 时显示明确的“请使用电脑端访问 lizfy”提示，不尝试构建手机布局。
- 在三个桌面视口下不得出现意外横向滚动条、内容遮挡或导航重叠。
- 核心导航和按钮支持键盘操作；焦点样式可见。
- 不依赖 hover 才能发现关键功能。

### 5.6 工程质量

- TypeScript strict，不得用大量 `any` 绕过类型检查。
- React 组件保持合理拆分，不把整个应用写在单一超大文件。
- CSS 不得引入全局选择器污染组件；全局 token 统一管理。
- 不得提交 build 产物、node_modules、浏览器缓存或本地环境文件。
- 不得硬编码密钥、token 或个人路径。
- 不得存在未解释的 console error、React key warning 或测试失败。
- 依赖必须通过 npm lockfile 固定。

## 6. 必须提供的 npm scripts

至少提供并确保实际可运行：
- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run lint`
- `npm run typecheck`
- `npm run test`（Vitest）
- `npm run test:e2e`（Playwright）
- `npm run format:check`

脚本名称可以在必要时调整，但 README、CI 和报告必须一致，不得留下无效脚本。

## 7. 自动化测试与验收门禁

### G0 — Git 与范围门禁
- [ ] 实施分支名正确。
- [ ] 实施分支从固定父提交创建。
- [ ] 首个实施提交的直接父提交为固定父提交。
- [ ] 工作区干净；无无关文件修改。
- [ ] 所有变更均在 Allowlist 内。
- [ ] 无 force-push、合并、部署或 main 分支改动。

### G1 — 工程门禁
在全新克隆环境执行：
- [ ] `npm ci` 成功。
- [ ] `npm run lint` 退出码 0。
- [ ] `npm run typecheck` 退出码 0。
- [ ] `npm run test` 退出码 0。
- [ ] `npm run build` 退出码 0。
- [ ] `npm run format:check` 退出码 0。
- [ ] `npm run test:e2e` 退出码 0。

### G2 — 页面与交互门禁
- [ ] 所有规定路由均能正常加载。
- [ ] 侧边栏导航可以点击，active 状态正确。
- [ ] 浏览器刷新后，深层路由仍能正常加载。
- [ ] 未知路由显示 404。
- [ ] 小于 1024 px 显示电脑端提示。
- [ ] 1440×900、1280×800、1024×768 无横向溢出或关键控件遮挡。
- [ ] 键盘 Tab 可访问主要导航和按钮，focus 可见。
- [ ] 无虚构学习数据或“功能已完成”的误导性表述。

### G3 — 浏览器与运行门禁
- [ ] Playwright Chromium E2E 通过。
- [ ] 在可用环境中实际检查桌面 Chrome。
- [ ] 在可用环境中实际检查桌面 Edge。
- [ ] 如某一浏览器不可用，必须报告为 NOT RUN，不得写 PASS。
- [ ] 浏览器控制台无未解释的错误。
- [ ] 开发服务器和 production preview 均可启动。

### G4 — CI 门禁
- [ ] 新增 GitHub Actions workflow 仅执行 lint、typecheck、unit test、build 和 E2E。
- [ ] CI 不包含 deploy、release、publish、merge 或环境写入操作。
- [ ] workflow 使用最小必要权限。
- [ ] workflow 在实施分支上成功运行，保存 run URL 和结论。

## 8. 证据交付要求

在 `audits/liz-mvp-001/` 下交付：

- `REPORT.md`：任务范围、结论、文件清单、未解决问题。
- `ENVIRONMENT.md`：OS、Node/npm、依赖版本、浏览器版本、屏幕/视口。
- `COMMAND-LOG.md`：实际执行命令、退出码、时间和结果；不得只贴汇总数字。
- `test-results/`：Vitest / Playwright 原始摘要或报告。
- `screenshots/`：1440×900、1280×800、1024×768 桌面截图，以及 900 px 电脑端提示截图。
- `SHA256SUMS.txt`：对交付证据文件生成 SHA-256 清单；清单自身不纳入自身哈希。

重要交付必须从 GitHub 实施分支全新克隆，在新目录执行 `npm ci` 和全部门禁。报告记录：
- 固定父提交；
- 实施分支；
- 最终 HEAD；
- 最终提交的父提交；
- 全新克隆目录和执行环境；
- 所有命令及退出码；
- CI run URL；
- SHA256 复核结果。

不得将“本地工作区测试”冒充“全新克隆复验”。

## 9. 完成后停止条件

完成实施、推送和证据整理后：
1. 停止继续开发后续功能。
2. 不创建 PR，除非项目所有者另行要求。
3. 不合并到 main。
4. 不部署，不发布，不启用 GitHub Pages。
5. 不修改任务书、架构文档或知识范围。
6. 向 ChatGPT 提交 GitHub 分支、commit SHA、父提交、文件差异、CI URL、测试报告和 SHA256 清单。
7. 等待 ChatGPT 独立审核与项目所有者下一步授权。

## 10. Doubao 交付报告格式

最终回复必须逐项给出：

1. **实施状态**：READY FOR INDEPENDENT REVIEW / BLOCKED / INCONCLUSIVE。
2. **Git**：分支、固定父提交、最终 HEAD、提交父 SHA、工作区状态。
3. **修改文件**：逐项列出路径和用途。
4. **环境**：OS、Node、npm、Chrome、Edge、Playwright 版本。
5. **门禁结果**：逐条列出命令、退出码、通过/失败/未运行。
6. **UI 证据**：四种视口截图路径。
7. **CI**：GitHub Actions run URL 和实际结果。
8. **SHA256**：清单路径及复核方式。
9. **全新克隆复验**：执行步骤和原始结果。
10. **未验证事项/风险**：明确列出，不得隐瞒或推断为通过。

Doubao 不得宣布 ChatGPT 最终验收通过。
