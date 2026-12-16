# LIZ-MVP-002-R1.1 Follow-up 实施与验收报告

**任务：** LIZ-MVP-002-R1.1 Follow-up — 本地嵌入再分发门控与旁观离子结构化核验
**仓库：** `hornestidamva463-byte/lizfy`
**固定父提交：** `bd905db1c3459031c4dd81adf44c075bcbc8058e`（`fix/liz-mvp-002-r1.1-gate-hardening-20261216` 远端 HEAD）
**独立分支：** `fix/liz-mvp-002-r1.1-followup-20261216`
**Commit 1（实现、测试与契约文档）：** `761c052a93a87a72359a7be874adcc8965619aed`，直接父提交 `bd905db1c3459031c4dd81adf44c075bcbc8058e`
**Schema 版本：** `3.0.0`（保持不变）
**内容版本：** `0.1.1`（保持不变）
**实施与验收负责人：** Gemini（按项目全面移交授权执行）

## 1. 任务结论

在保留原 Doubao 实施分支 `fix/liz-mvp-002-r1.1-gate-hardening-20261216`（HEAD `bd905db1c3459031c4dd81adf44c075bcbc8058e`）全部提交历史不动的前提下，于独立分支 `fix/liz-mvp-002-r1.1-followup-20261216` 与独立 Worktree 中完成两项残留 P1 问题的定向整改：

1. **P1-01-B 本地嵌入再分发门控**：明确 `intendedUse='embed'` 且 `hostingMode='local'` 涉及将资源复制到项目内本地托管分发，强制要求 `redistributionAllowed==='yes'`；统一 `evaluateResourceGates()`、`isResourceEligibleForFormalPath()`、`getResourceAccessPolicy()`、`validateCourseBundle()` 与 `repository.listEligibleFormalPathResources()` 共用单一判定源（`isIntendedUsePermissionAllowed`），消除重复逻辑漂移风险；默认外部嵌入白名单仍保持为空。
2. **P1-03-A 结构化离子方程式与旁观离子核验**：新增 `src/domain/content/equationParser.ts`，将完整离子方程式与净离子方程式按反应连接符拆分为反应物侧与生成物侧，保护离子电荷符号 `+`，提取各化学物种与正整数计量系数并累加同侧重复物种；彻底移除 `validate.ts` 中基于 `indexOf` 的 `countOccurrences()` 与基于 `includes()` 的净离子方程式子串判断，改为精确物种全等与两侧实际计量系数核验。
3. **回归保护**：保留全部既有 R1 与 R1.1 成果（P1-02 深层不可变保护、不冻结调用方输入、许可证状态一致性、SemVer 2.0.0、真实日期、题目选项唯一性与答案引用、Schema `3.0.0` 策略）。

## 2. 源码事实、实际测试结果、推断与未验证事项

### 2.1 已实现（源码事实）

- `src/domain/content/equationParser.ts`（新增）：提供 `normalizeSpeciesFormula()` 与 `parseIonicEquation()`，支持 `=`、`==`、`→`、`->`、`⇌`、`↔`、`⇄` 反应连接符、离子电荷 `+` 保护、前导正整数系数解析（含空格与紧凑写法）、末尾状态/沉淀/气体标注规范化与同侧重复物种系数累加。
- `src/domain/content/validate.ts`（修改）：
  - `isIntendedUsePermissionAllowed()` 的 `embed` 分支新增 `resource.hostingMode === 'local' && resource.redistributionAllowed === 'yes'` 约束；
  - `getResourceAccessPolicy()` 正式权限位直接复用 `eligible && resource.intendedUse === <mode>`，与 `evaluateResourceGates()` 保持单一判定源；
  - 删除 `countOccurrences()`，在 `validateCourseBundle()` 中调用 `parseIonicEquation()` 结构化核验完整离子方程式与净离子方程式，新增 `REACTION_EQUATION_FORMAT_INVALID` 错误码，并核对实际反应物/生成物计量系数与声明系数一致及净离子方程式两侧精确消失。
- `src/domain/content/r1.1-followup.test.ts`（新增）：6 组独立自动化测试，覆盖本地嵌入 `yes/no/conditional/unknown`、`Repository`/`validateCourseBundle`/`getResourceAccessPolicy` 一致性、远程白名单嵌入、方程式解析器边界、单侧重复欺骗、实际系数与声明系数不符、多旁观离子不同系数与 `Cl-` vs `ClO3-` 子串边界。
- `docs/LIZ-MVP-002-DATA-ARCHITECTURE.md`、`docs/LIZ-MVP-002-SCHEMA-CONTRACTS.md`、`docs/LIZ-MVP-002-CHEMISTRY-CONTENT-RULES.md`（修改）：同步上述门控规则、错误码与测试映射。

### 2.2 已实际执行并通过的门禁（本机 Linux 沙盒，退出码均为 0）

- `npm ci --no-fund --no-audit`：通过（exit 0）
- `npm run lint`：通过，0 warnings（exit 0）
- `npm run typecheck`：通过（exit 0）
- `npm run test`：通过，**7 个测试文件 / 75 个测试全部通过**（既有 69 + 新增 6，exit 0）
- `npm run build`：通过（exit 0）
- `npm run format:check`：通过（exit 0）
- `npm run test:e2e`（Playwright Chromium）：通过，**12/12 通过**（exit 0）
- `git diff --check bd905db1c3459031c4dd81adf44c075bcbc8058e..HEAD`：通过（exit 0）

### 2.3 未在当前 Linux 沙盒执行/待 Windows 桌面端补跑的事项

- `npm run test:e2e:browsers`（Playwright `--project=chrome --project=msedge`）：当前 Linux 沙盒未预装 `/opt/google/chrome/chrome` 与 Microsoft Edge，**未执行通过**（不得冒充通过）。需在用户 Windows 桌面端由豆包导入本分支并推送 GitHub 时补跑 `npm run test:e2e:browsers` 及 GitHub 全新克隆复验。
- GitHub 远端推送与远端全新克隆复验：当前环境无 GitHub 写权限，已生成完整 Git Bundle 交由用户侧豆包直接推送至新分支 `fix/liz-mvp-002-r1.1-followup-20261216` 后执行远端全新克隆复验。
- 本阶段未修改 `AGENTS.md`（将在后续文档同步任务中正式更新角色分工），未合并至 `main`，未部署，未启动 `LIZ-MVP-003`。
