# LIZ-DOC-001 执行命令日志

记录日期：2026-12-16（Asia/Shanghai，UTC+8）。本任务仅文档同步，以下记录实际执行的检查、失败修复、提交与全新克隆复验。

## 1. 基线与分支

| 阶段 | 命令/操作 | 结果 | 说明 |
|---|---|---|---|
| 本地分支检查 | `git branch --list docs/liz-doc-001-status-sync-20261216` | 空 | 本地不存在同名分支 |
| 远端分支检查 | `git -c http.proxy=http://127.0.0.1:7897 -c https.proxy=http://127.0.0.1:7897 ls-remote --heads origin "refs/heads/docs/liz-doc-001-status-sync-20261216" "refs/heads/fix/liz-mvp-001-r1-skip-focus-20261216" "refs/heads/main"` | exit 0 | 远端不存在同名分支；`fix/liz-mvp-001-r1-skip-focus-20261216`=`6d7a616ace31b10defef516c4fece0fee4d83291`；`main`=`a9abdc7e5d48984b3a2434b4e2d8d9530a746719` |
| 固定父提交检查 | `git cat-file -t 6d7a616ace31b10defef516c4fece0fee4d83291`、`git log -1` | commit | 固定父提交存在，标题 `docs: add LIZ-MVP-001-R1 audit evidence` |
| 创建独立 worktree | `git worktree add -b docs/liz-doc-001-status-sync-20261216 D:\Desktop\lizify\worktrees\liz-doc-001 6d7a616ace31b10defef516c4fece0fee4d83291` | exit 0 | HEAD=`6d7a616...`，分支正确，初始工作区干净 |

## 2. 文档修改

| 文件 | 操作 | 摘要 |
|---|---|---|
| `docs/PROJECT-CHARTER.md` | 修改 | 更新已确认产品约束：产品、教材、首发内容、桌面网页平台、第一版不含生成式 AI/账号/云同步/教师后台、本地优先 IndexedDB 学习记录；保留课堂使用场景、实证评价方案、公开发布/商业化等待确认事项 |
| `docs/TECHNICAL-ARCHITECTURE.md` | 修改 | 状态更新为 `APPROVED BASELINE`，新增冻结决策，明确 React + TypeScript + Vite、SPA、本地优先、IndexedDB、React Router、Vitest + Playwright、桌面 Chrome/Edge，未经授权不得改变冻结决策 |
| `docs/MVP-ROADMAP.md` | 修改 | 更新为已批准分阶段路线，标注 LIZ-MVP-001 ACCEPTED、LIZ-MVP-002 下一阶段、LIZ-MVP-003 至 008 后续计划且均尚未实施 |
| `tasks/README.md` | 修改 | 同步 LIZ-001/002/003/004、LIZ-MVP-001、LIZ-DOC-001、LIZ-MVP-002 状态；记录 MVP-001 最终验收提交 `6d7a616...` |

## 3. 提交前检查与失败修复

| 顺序 | 命令 | 结果 | 说明 |
|---|---|---|---|
| 1 | `git diff --check` | 失败（exit 2） | 首次发现 `docs/MVP-ROADMAP.md` 新增的 8 处阶段状态行使用 Markdown 行尾两个空格，被 Git 判为 trailing whitespace。 |
| 修复 | 移除阶段状态行行尾两个空格，改为空行分隔段落 | 通过 | 未改变文档状态语义或内容范围。 |
| 2 | `git diff --check` | exit 0 | 空白检查通过；日志 `test-results/diff-check.log` |
| 3 | `git diff --name-only`（范围检查） | 4 个文件，全部允许 | 首次捕获命令将 Git 的 LF/CRLF 警告一并纳入输出导致计数多 1；随后按提交范围重新生成干净日志 `test-results/scope-check.log`，记录 changed_count=4、outside_allowlist_count=0 |
| 4 | `npm ci --no-fund --no-audit`（worktree，环境变量 `npm_config_registry=https://registry.npmjs.org/` + 本地代理） | exit 0，20.52s | 日志 `test-results/npm-ci.log` |
| 5 | `npm run format:check` | exit 0，3.43s | 输出 `All matched files use Prettier code style!`；日志 `test-results/format-check.log` |

## 4. Commit 1 文档同步提交与推送

| 操作 | 命令 | 结果 |
|---|---|---|
| 暂存文档 | `git add docs/PROJECT-CHARTER.md docs/TECHNICAL-ARCHITECTURE.md docs/MVP-ROADMAP.md tasks/README.md` | 仅 4 个文件 |
| 提交 | `git commit -m "docs: sync project status and approved MVP baseline"` | exit 0；SHA `a872a9cfa1b35fdd6f46c6f76d1a517fbb4dac0a`；父 `6d7a616ace31b10defef516c4fece0fee4d83291`；4 files changed, +93 / -37 |
| 推送 | `git push -u origin HEAD:docs/liz-doc-001-status-sync-20261216` | exit 0，创建远端新分支，无 force-push |

范围确认命令与结果：

- `git diff --numstat 6d7a616ace31b10defef516c4fece0fee4d83291..a872a9cfa1b35fdd6f46c6f76d1a517fbb4dac0a`：`docs/MVP-ROADMAP.md` +20/-2、`docs/PROJECT-CHARTER.md` +15/-9、`docs/TECHNICAL-ARCHITECTURE.md` +27/-9、`tasks/README.md` +31/-17。
- `git diff --name-only 6d7a616...a872a9c -- src package.json package-lock.json .github README.md docs/TEXTBOOK-MAPPING.md docs/LEARNING-SCOPE.md`：输出为空（无越权/受禁止文件修改）。

## 5. GitHub 全新克隆复验（文档提交 a872a9c）

目录：`D:\Desktop\lizify\fresh-clone-doc-001-a872a9c`
克隆命令：`git -c core.autocrlf=false -c http.proxy=http://127.0.0.1:7897 -c https.proxy=http://127.0.0.1:7897 clone --branch docs/liz-doc-001-status-sync-20261216 --single-branch https://github.com/hornestidamva463-byte/lizfy.git D:\Desktop\lizify\fresh-clone-doc-001-a872a9c` → exit 0。
克隆后 `git rev-parse HEAD`=`a872a9cfa1b35fdd6f46c6f76d1a517fbb4dac0a`；`git status --porcelain=v1` 为空。

| 命令 | 开始时间/耗时 | 退出码 | 结果 | 日志 |
|---|---|---|---|---|
| `git diff --name-only 6d7a616ace31b10defef516c4fece0fee4d83291..HEAD` | 克隆后 | 0 | 4 个文件，全部允许 | `test-results/fresh-clone/scope-check.log` |
| `git diff --check 6d7a616ace31b10defef516c4fece0fee4d83291..HEAD` | 克隆后 | 0 | 通过 | `test-results/fresh-clone/diff-check.log` |
| `npm ci --no-fund --no-audit` | 19:20:00，22.02s | 0 | 通过 | `test-results/fresh-clone/npm-ci.log` |
| `npm run format:check` | 19:20:22，3.25s | 0 | 通过 | `test-results/fresh-clone/format-check.log` |

复验后 `git status --short` 为空；日志已从克隆目录复制到本审计目录 `test-results/fresh-clone/`。

## 6. 审计证据与最终 tip 复核

1. 写入 `audits/liz-doc-001/REPORT.md`、`COMMAND-LOG.md`、`ENVIRONMENT.md` 与 `test-results/`、`test-results/fresh-clone/` 原始日志。
2. 按文本 LF 规范内容生成 `audits/liz-doc-001/SHA256SUMS.txt`（不包含清单自身），本地逐项复核。
3. `git add -f audits/liz-doc-001`，确认暂存文件均在 `audits/liz-doc-001/**` 且无源码/依赖/CI 文件，提交 Commit 2（审计证据，`acf7b1a29f647f3c8013283d3e52575019c1e732`），普通 push。
4. 推送后从 GitHub 全新克隆最终分支 tip 到 `D:\Desktop\lizify\fresh-clone-doc-001-acf7b1a` 复核，发现审计 Markdown 中存在行尾两空格、且 `test-results/fresh-clone/diff-check.log` 末尾有空行，导致 `git diff --check 6d7a616..HEAD` 退出码 2。该问题仅涉及审计证据文本，不涉及产品文档或源码。
5. 修复：清理 `audits/liz-doc-001/**` 中文档行尾空白与日志末尾空行，更新 REPORT/COMMAND-LOG 的提交说明，重新按 LF 规范生成 `SHA256SUMS.txt`；执行 `git add -f audits/liz-doc-001`，确认仅审计证据文件暂存，提交 Commit 3（审计证据修正）并普通 push。
6. 从 GitHub 全新克隆最终分支 tip 到独立目录（`fresh-clone-doc-001-<最终短SHA>`），核对 HEAD、初始与最终工作区状态、允许范围、`git diff --check 6d7a616..HEAD`、`npm ci`、`npm run format:check` 与 `SHA256SUMS.txt` 原始字节复核（`-c core.autocrlf=false`）；最终复验日志保存在独立目录，不修改已提交分支。最终 SHA 与复核结果在最终交付回复中给出。