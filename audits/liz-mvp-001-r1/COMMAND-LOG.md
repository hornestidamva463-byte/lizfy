# LIZ-MVP-001-R1 执行命令日志

记录日期：2026-12-16（Asia/Shanghai，UTC+8）。以下记录包含实际失败、修复和最终通过的原始日志位置；所有最终门禁均在本轮修改后实际执行，未使用旧日志冒充本轮结果。

## 1. 基线与分支检查

| 阶段 | 命令/操作 | 结果 | 说明 |
|---|---|---|---|
| 检查本地分支 | `git branch --list fix/liz-mvp-001-r1-skip-focus-20261216` | 空 | 本地不存在同名分支 |
| 检查远端分支 | `git -c http.proxy=http://127.0.0.1:7897 -c https.proxy=http://127.0.0.1:7897 ls-remote --heads origin "refs/heads/fix/liz-mvp-001-r1-skip-focus-20261216" "refs/heads/feat/liz-mvp-001-desktop-shell-20261216" "refs/heads/main"` | exit 0 | 远端不存在同名分支；`main`=`a9abdc7e5d48984b3a2434b4e2d8d9530a746719`；`feat/liz-mvp-001-desktop-shell-20261216`=`2d7a170be0eabf409aec1c03c17a317ed89c8143` |
| 确认固定父提交 | `git cat-file -t 2d7a170be0eabf409aec1c03c17a317ed89c8143`、`git log -1` | commit | 固定父提交存在，标题 `docs: normalize LIZ-MVP-001 SHA256 evidence manifest` |
| 创建独立 worktree | `git worktree add -b fix/liz-mvp-001-r1-skip-focus-20261216 D:\Desktop\lizify\worktrees\liz-mvp-001-r1 2d7a170be0eabf409aec1c03c17a317ed89c8143` | exit 0 | HEAD=`2d7a170...`，分支正确，初始工作区干净 |

## 2. 代码整改与测试补充

| 步骤 | 操作 | 结果 |
|---|---|---|
| CSS 修复 | 修改 `src/app/AppShell.module.css`：`.main:focus` 的 `outline: none;` 替换为 `outline: 3px solid var(--color-focus); outline-offset: -3px;` | 仅 1 处样式修改，使用现有 Token `--color-focus` |
| E2E 补充 | 在 `e2e/desktop-shell.spec.ts` 新增测试“跳过链接激活后主要内容区域获得焦点且焦点轮廓可见” | 原 11 个测试未改动；新增 1 个测试，测试文件共 12 个 E2E 用例 |
| 依赖安装（worktree） | `npm ci --no-fund --no-audit`（环境变量 `npm_config_registry=https://registry.npmjs.org/`、本地代理） | exit 0，233 packages；本机 registry 环境限制处理同前 |
| 首次格式检查 | `npm run format:check` | 失败：`e2e/desktop-shell.spec.ts` 不符合 Prettier 换行 |
| 格式化修复 | `npx prettier --write e2e/desktop-shell.spec.ts` | exit 0，修复后可进入最终门禁 |

## 3. 本地最终门禁（worktree）

原始日志均位于 `test-results/`，日志头包含 `command=`、`started=`、`duration_seconds=`、`exit_code=`。

| 命令 | 开始时间 | 耗时 | 退出码 | 结果 | 日志 |
|---|---|---|---|---|---|
| `npm run lint` | 18:50:28 | 17.30s | 0 | 通过（max-warnings 0） | `test-results/lint.log` |
| `npm run typecheck` | 18:50:45 | 7.39s | 0 | 通过 | `test-results/typecheck.log` |
| `npm run test` | 18:50:53 | 23.76s | 0 | 2 files / 29 tests passed | `test-results/unit-test.log` |
| `npm run build` | 18:51:16 | 11.32s | 0 | 通过 | `test-results/build.log` |
| `npm run format:check` | 18:51:28 | 3.16s | 0 | 通过 | `test-results/format-check.log` |
| `npm run test:e2e` | 18:51:31 | 38.22s | 0 | Chromium 12 passed（原 11 + 新增 1） | `test-results/playwright-chromium.log` |
| `npm run test:e2e:browsers` | 18:52:09 | 48.37s | 0 | Chrome 12 + Edge 12 = 24 passed | `test-results/playwright-browsers.log` |
| `npm ci --no-fund --no-audit` | 18:56:43 | 151.75s | 0 | 补记本地安装门禁日志（代理网络慢但成功） | `test-results/npm-ci.log` |

新增测试执行结果摘要（Chromium 日志）：

- `ok 11 [chromium] › e2e\desktop-shell.spec.ts:426:1 › 跳过链接激活后主要内容区域获得焦点且焦点轮廓可见`
- `12 passed (35.0s)`
- Chrome/Edge 日志中该新增用例同样通过，`24 passed (44.9s)`。

## 4. Commit 1 代码整改提交与推送

| 操作 | 命令 | 结果 |
|---|---|---|
| 仅暂存代码整改文件 | `git add src/app/AppShell.module.css e2e/desktop-shell.spec.ts` | 仅 2 个文件 |
| 提交 | `git commit -m "fix: restore visible focus outline on main content"` | exit 0；SHA `8dfff87cbe3cdca2b5c8b9a6f22769a1491df0ca`；父 `2d7a170be0eabf409aec1c03c17a317ed89c8143` |
| 推送新分支 | `git push -u origin HEAD:fix/liz-mvp-001-r1-skip-focus-20261216` | exit 0，创建远端新分支，未 force-push |

## 5. GitHub 全新克隆复验（代码提交 8dfff87）

目录：`D:\Desktop\lizify\fresh-clone-r1-8dfff87`  
克隆命令：`git -c core.autocrlf=false -c http.proxy=http://127.0.0.1:7897 -c https.proxy=http://127.0.0.1:7897 clone --branch fix/liz-mvp-001-r1-skip-focus-20261216 --single-branch https://github.com/hornestidamva463-byte/lizfy.git D:\Desktop\lizify\fresh-clone-r1-8dfff87` → exit 0。  
克隆后 `git rev-parse HEAD`=`8dfff87cbe3cdca2b5c8b9a6f22769a1491df0ca`；`git status --porcelain=v1` 为空。  
设置 `npm_config_registry=https://registry.npmjs.org/` 与本地代理；在克隆目录独立执行 `npm ci`，未复用 Worktree 的 `node_modules`。原始日志位于该克隆的 `audits/liz-mvp-001-r1/test-results/fresh-clone/`，并已复制到本目录 `test-results/fresh-clone/`。

| 命令 | 开始时间 | 耗时 | 退出码 | 结果 | 日志 |
|---|---|---|---|---|---|
| `npm ci --no-fund --no-audit` | 18:53:48 | 20.88s | 0 | 通过 | `test-results/fresh-clone/npm-ci.log` |
| `npm run lint` | 18:54:09 | 12.46s | 0 | 通过 | `test-results/fresh-clone/lint.log` |
| `npm run typecheck` | 18:54:21 | 6.27s | 0 | 通过 | `test-results/fresh-clone/typecheck.log` |
| `npm run test` | 18:54:27 | 20.42s | 0 | 29/29 通过 | `test-results/fresh-clone/unit-test.log` |
| `npm run build` | 18:54:48 | 7.49s | 0 | 通过 | `test-results/fresh-clone/build.log` |
| `npm run format:check` | 18:54:55 | 2.93s | 0 | 通过 | `test-results/fresh-clone/format-check.log` |
| `npm run test:e2e` | 18:54:58 | 28.96s | 0 | Chromium 12 passed（26.1s） | `test-results/fresh-clone/playwright-chromium.log` |
| `npm run test:e2e:browsers` | 18:55:27 | 45.35s | 0 | Chrome 12 + Edge 12 = 24 passed（42.5s） | `test-results/fresh-clone/playwright-browsers.log` |

复验后 `git status --short` 为空。

## 6. CI 触发与结果

- 既有 `.github/workflows/liz-mvp-001-ci.yml` 的 push 触发分支为 `feat/liz-mvp-001-desktop-shell-20261216` 与 `main`；任务禁止修改 `.github/workflows/**`，因此使用既有 `workflow_dispatch` 触发修复分支。
- 触发调用：`POST https://api.github.com/repos/hornestidamva463-byte/lizfy/actions/workflows/liz-mvp-001-ci.yml/dispatches`，JSON `{"ref":"fix/liz-mvp-001-r1-skip-focus-20261216"}` → HTTP 204。
- 代码提交 `8dfff87...` 的 run：ID `49779754792`，event `workflow_dispatch`，status `completed`，conclusion `success`；job “Lint, typecheck, unit test, build, E2E” completed/success，开始 2026-12-16 10:53:39 UTC，完成 10:54:49 UTC；链接：https://github.com/hornestidamva463-byte/lizfy/actions/runs/49779754792

## 7. 审计证据提交、SHA256 与最终 tip 复核

1. 将 `audits/liz-mvp-001-r1/` 写入 REPORT.md、COMMAND-LOG.md、ENVIRONMENT.md 与完整原始日志（`test-results/` 与 `test-results/fresh-clone/`）。
2. 按文本文件 LF 规范内容（Git blob 规范内容）生成 `audits/liz-mvp-001-r1/SHA256SUMS.txt`（不包含清单自身），并本地逐项复核。
3. `git add -f audits/liz-mvp-001-r1`，确认暂存文件全部位于 `audits/liz-mvp-001-r1/**` 且不含代码文件，提交 Commit 2（审计证据），普通 push 到远端分支；未 force-push。
4. 推送后核对：远端分支 HEAD、Commit 2 与 Commit 1 的父子关系、Commit 1 的直接父为固定父提交、修改文件范围（继续仅 2 个代码文件 + audits 目录）、工作区干净；再次通过 `workflow_dispatch` 触发最终 tip CI 并等待完成。
5. 最终分支 tip 从 GitHub 全新克隆到独立目录（`D:\Desktop\lizify\fresh-clone-r1-final` 或最终 tip 对应目录），检查 HEAD 与工作区，按 `-c core.autocrlf=false` 逐文件复核 SHA256，并再次执行全部门禁；日志保存在独立目录，不修改已提交分支。最终 SHA、CI run 链接与复验原始结果在最终交付回复中给出。