# LIZ-MVP-002 执行命令日志

记录日期：2026-12-16（Asia/Shanghai，UTC+8）。以下为实际执行的基线检查、实现、门禁、提交、全新克隆复验与审计证据操作。

## 1. 基线、分支与 Worktree

| 阶段 | 命令/操作 | 结果 | 说明 |
|---|---|---|---|
| 环境记录 | `node -v`、`npm -v`、`git --version` | v22.23.2 / 10.9.8 / 2.56.0.windows.4 | 详见 `ENVIRONMENT.md` |
| 本地分支检查 | `git branch --all --list "*feat/liz-mvp-002-content-model-20261216*"` | 空 | 本地不存在同名分支 |
| 远端分支与 main | `git ls-remote --heads origin` | 目标分支不存在；`main=a9abdc7e5d48984b3a2434b4e2d8d9530a746719` | 未修改 main |
| 固定父提交检查 | `git cat-file -t 75b236ce8bd2711e27ecf81946a5d322aa83628d`、`git log -1` | commit，父 `acf7b1a29f647f3c8013283d3e52575019c1e732`，标题 `docs: clean LIZ-DOC-001 audit evidence whitespace` | 基线正确 |
| 创建独立 Worktree | `git worktree add -b feat/liz-mvp-002-content-model-20261216 D:\Desktop\lizify\worktrees\liz-mvp-002 75b236ce8bd2711e27ecf81946a5d322aa83628d` | exit 0 | HEAD=`75b236ce...`，分支正确，初始工作区干净 |
| 设计基线检索 | 工作区全文搜索与 `git log --all --name-only` 搜索 `LIZ-MVP-002` / `DATA-ARCHITECTURE` / `SCHEMA-CONTRACTS` | 未发现独立设计基线文件 | 记录为假设与待审核事项，不编造基线文件 |

## 2. 依赖与实现

| 顺序 | 操作 | 结果 |
|---|---|---|
| 1 | `npm install zod@4.6.7 --save-exact --no-fund --no-audit`（npmjs registry + 本地代理） | exit 0；`package.json` 与 `package-lock.json` 仅新增/激活 Zod 直接依赖 |
| 2 | 新增 `src/domain/content/schemas.ts`、`types.ts`、`validate.ts`、`repository.ts` 与 `content.test.ts` | 实现全部实体 Schema、类型推导、语义校验、资源五项门控、来源与版本校验、统一 Repository |
| 3 | 新增 `src/content/courses/ionic-reaction/v1/**` | Course、K1—K6、Misconception、SourceReference 与四类空集合导出 |
| 4 | 修改 `src/features/lessons/TopicPage.tsx`，新增 `TopicPage.test.tsx` | 数据驱动模板、K1—K6 展示、无效 topicId 安全错误状态、HTML/脚本安全渲染 |
| 5 | 新增 4 份设计/任务文档 | `docs/LIZ-MVP-002-DATA-ARCHITECTURE.md`、`docs/LIZ-MVP-002-SCHEMA-CONTRACTS.md`、`docs/LIZ-MVP-002-CHEMISTRY-CONTENT-RULES.md`、`tasks/LIZ-MVP-002-data-model-and-course-skeleton.md` |
| 6 | `npx prettier --write` 仅作用于允许修改的源码/测试文件 | exit 0；随后 `npm run format:check` exit 0 |

实现过程中曾出现的自测失败与修正（不隐藏）：

- 初次 `npm run typecheck` 因测试中使用 `node:fs` 扫描源码、项目 tsconfig 未暴露 Node 类型而失败；改用 Vite `import.meta.glob(..., { query: '?raw' })` 读取生产源码文本，不修改 tsconfig。
- 初次 `npm run test` 因测试断言路径使用来源 ID、而校验告警路径为 `sourceReferences[index]` 失败；修正为告警消息包含来源 ID 并断言消息内容；TopicPage 中“内容状态：建设中”在 eyebrow 与 notice 重复导致精确查询多元素，改为 eyebrow 使用“课程骨架 · 内容建设中”，页面保留唯一“内容状态：建设中”。
- 修正后 `npm run typecheck`、`npm run test`、`npm run lint`、`npm run build` 全部 exit 0；最终门禁日志均为修正后重新实际执行的原始日志。

## 3. 本地门禁命令与退出码

目录：`D:\Desktop\lizify\worktrees\liz-mvp-002`。日志均在 `audits/liz-mvp-002/test-results/`。

| 命令 | 退出码 | 结果 | 日志 |
|---|---:|---|---|
| `npm ci --no-fund --no-audit`（环境变量：`npm_config_registry=https://registry.npmjs.org/`、`HTTP_PROXY/HTTPS_PROXY=http://127.0.0.1:7897`） | 0 | 233 packages | `test-results/npm-ci.log` |
| `npm run lint` | 0 | 无警告 | `test-results/lint.log` |
| `npm run typecheck` | 0 | 通过 | `test-results/typecheck.log` |
| `npm run test`（`VITEST_JSON_OUTPUT=.../unit-test.json`） | 0 | 4 files / 51 tests passed | `test-results/unit-test.log`、`unit-test.json` |
| `npm run build` | 0 | build 成功 | `test-results/build.log` |
| `npm run format:check` | 0 | All matched files use Prettier code style | `test-results/format-check.log` |
| `npm run test:e2e`（`PLAYWRIGHT_JSON_OUTPUT=.../playwright-chromium.json`） | 0 | Chromium 12 passed | `test-results/playwright-chromium.log`、`.json` |
| `npm run test:e2e:browsers`（`PLAYWRIGHT_JSON_OUTPUT=.../playwright-browsers.json`） | 0 | Chrome+Edge 24 passed | `test-results/playwright-browsers.log`、`.json` |

补充检查：

- 暂存实现文件后执行范围检查：22 个文件，全部在允许范围，`outside_allowlist_count=0`；日志 `test-results/scope-check.log`。
- `git diff --cached --check`：exit 0；日志 `test-results/diff-check.log`。

## 4. Commit 1 与推送

| 操作 | 结果 |
|---|---|
| `git add package.json package-lock.json docs/LIZ-MVP-002-*.md tasks/LIZ-MVP-002-*.md src/domain/content src/content/courses/ionic-reaction/v1 src/features/lessons/TopicPage.tsx src/features/lessons/TopicPage.test.tsx` | 仅 22 个实现/文档/依赖文件暂存，无 audits 文件 |
| `git commit -m "feat: add LIZ-MVP-002 content model and course skeleton"` | exit 0；Commit 1 SHA `1d30d6132fc335d8fbf0106aa86735fbe76fbc07`；父 `75b236ce8bd2711e27ecf81946a5d322aa83628d`；22 files changed, 2183 insertions(+), 16 deletions(-) |
| `git push -u origin HEAD:feat/liz-mvp-002-content-model-20261216` | exit 0；创建远端新分支，无 force-push |
| `git ls-remote --heads origin refs/heads/feat/liz-mvp-002-content-model-20261216` | `1d30d6132fc335d8fbf0106aa86735fbe76fbc07` |

## 5. GitHub 全新克隆复验

目录：`D:\Desktop\lizify\fresh-clone-liz-mvp-002-1d30d61`
克隆命令：`git -c core.autocrlf=false -c http.proxy=http://127.0.0.1:7897 -c https.proxy=http://127.0.0.1:7897 clone --branch feat/liz-mvp-002-content-model-20261216 --single-branch https://github.com/hornestidamva463-byte/lizfy.git D:\Desktop\lizify\fresh-clone-liz-mvp-002-1d30d61` → exit 0。

克隆后核对：

- `git rev-parse HEAD` = `1d30d6132fc335d8fbf0106aa86735fbe76fbc07`（与 Commit 1 一致）；
- `git branch --show-current` = `feat/liz-mvp-002-content-model-20261216`；
- 初始 `git status --porcelain=v1` 为空；日志 `test-results/fresh-clone/initial-state.log`。

全新克隆独立执行（未复用 Worktree `node_modules`；日志全部在 `test-results/fresh-clone/`）：

| 命令 | 退出码 | 结果 | 日志 |
|---|---:|---|---|
| `npm ci --no-fund --no-audit` | 0 | 独立安装 233 packages，24s | `fresh-clone/npm-ci.log` |
| `npm run lint` | 0 | 通过 | `fresh-clone/lint.log` |
| `npm run typecheck` | 0 | 通过 | `fresh-clone/typecheck.log` |
| `npm run test` | 0 | 4 files / 51 tests passed | `fresh-clone/unit-test.log`、`.json` |
| `npm run build` | 0 | 构建成功 | `fresh-clone/build.log` |
| `npm run format:check` | 0 | 通过 | `fresh-clone/format-check.log` |
| `npm run test:e2e` | 0 | Chromium 12 passed | `fresh-clone/playwright-chromium.log`、`.json` |
| `npm run test:e2e:browsers` | 0 | Chrome+Edge 24 passed | `fresh-clone/playwright-browsers.log`、`.json` |
| 范围检查 `git diff --name-only 75b236c..HEAD` | 0 | 22 文件，越权 0 | `fresh-clone/scope-check.log` |
| `git diff --check 75b236c..HEAD` | 0 | 通过 | `fresh-clone/diff-check.log` |
| 最终状态检查 | 0 | `STATUS_EMPTY=True`、`HEAD_MATCHES_COMMIT1=True` | `fresh-clone/final-state.log` |

## 6. 审计证据提交与最终 tip 复核

1. 写入 `REPORT.md`、`COMMAND-LOG.md`、`ENVIRONMENT.md`、`ACCEPTANCE-MATRIX.md` 与全部原始日志。
2. 按文本 LF 规范内容生成 `SHA256SUMS.txt`（排除清单自身，33 个文件），本地逐项复核。
3. `git add -f audits/liz-mvp-002`，确认仅暂存 `audits/liz-mvp-002/**`，提交 Commit 2（审计证据，SHA `b2d4c1635cbdd5e4c7b3bd9f5c1e241db4de9c0d`，父 `1d30d6132fc335d8fbf0106aa86735fbe76fbc07`）并普通 push。
4. 记录 Commit 2 SHA 后更新 `REPORT.md`（补充 Commit 2 SHA）并重新生成 `SHA256SUMS.txt`，提交 Commit 3（仅 `audits/liz-mvp-002/**`）并普通 push。
5. 从 GitHub 全新克隆最终分支 tip 到独立目录，核对 HEAD、初始/最终工作区状态、`git diff --check 75b236c..HEAD`、修改范围与 `SHA256SUMS.txt` 复核；最终 SHA 与复核结果在最终交付回复中给出，不修改已验收的最终提交。