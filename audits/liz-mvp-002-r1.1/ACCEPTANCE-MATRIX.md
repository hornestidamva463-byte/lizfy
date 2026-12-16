# LIZ-MVP-002-R1.1 验收矩阵

**固定父提交：** `f90cac097dbeb10da2606297290433820a3b10ac`
**Commit 1：** `bde9215957484991af82f5031ad3acffef214733`
**最终验收状态：** READY FOR INDEPENDENT REVIEW（待 ChatGPT 独立审核，不自行宣布 PASS/ACCEPTED）

## 1. 任务要求与实现/测试映射

| 编号 | 任务要求 | 实现证据 | 自动化测试证据 | 状态 |
|---|---|---|---|---|
| G-01 | 固定父提交 `f90cac0` | 分支 `fix/liz-mvp-002-r1.1-gate-hardening-20261216`；Commit 1 父提交为 `f90cac097dbeb10da2606297290433820a3b10ac` | `repo-checks-commit1.log`、`git rev-parse HEAD^` | 已实现/已核对 |
| G-02 | 独立分支与独立 Worktree | `D:\Desktop\lizify\worktrees\liz-mvp-002-r1.1` | `ENVIRONMENT.md`、最终克隆日志 | 已实现/已核对 |
| G-03 | 许可证状态一致性 | `isLicenseStatusConsistent()`；`validateCourseBundle` 报 `RESOURCE_LICENSE_RIGHTS_STATUS_MISMATCH`；门控报 `licenseStatus:INCONSISTENT`；policy 拒绝正式权限与 source link | `r1.1-gate-hardening.test.ts`：`未明确`/`unknown`/` UNKNOWN ` × `APPROVED`/`REJECTED`/`UNVERIFIED` 全负向；`RIGHTS_PENDING` 正向；`r1-contract.test.ts` 既有断言 | 已实现/已测试 |
| G-04 | 资源使用权限与正式学习路径资格一致 | `isIntendedUsePermissionAllowed()` 纳入 `eligibleForFormalPath`；六项正式权限均要求 eligible；新增 `allowSourceLink`；LearningActivity 校验与 Repository 准入清单使用同一资格函数 | `r1.1-gate-hardening.test.ts` 22 行权限矩阵；未许可下载资源拒绝正式活动并抛 `ContentValidationError`；`listEligibleFormalPathResources()` 只返回合格资源 | 已实现/已测试 |
| G-05 | 旁观离子计量及两侧一致性 | `SpectatorIonSchema`（formula、reactantSideCoefficient、productSideCoefficient 正整数）；`validate.ts` 新增重复、两侧系数、两侧出现校验 | `r1.1-gate-hardening.test.ts` Schema 负向、等系数 2 正向、系数不等、单侧缺失、完全缺失、净方程式含旁观离子、完整净相同、重复声明、无旁观离子完整=净 | 已实现/已测试 |
| G-06 | 保留 P1-02 Repository 深层不可变 | `repository.ts` 未修改；`parseCourseBundle`/Repository 深层冻结逻辑保留 | 既有 `r1-contract.test.ts` P1-02 测试继续通过；R1.1 测试额外验证 `spectatorIons` 对象冻结、输入仍可变、Repository 输出不可变 | 已保留/已测试 |
| G-07 | 完整负向测试与权限矩阵测试 | `r1.1-gate-hardening.test.ts` 共 5 组测试、22 行矩阵 | 单元测试 69/69 通过（其中 R1.1 5 项、R1 13 项、既有 13 项、UI 38 项） | 已实现/已测试 |
| G-08 | Schema 不兼容变更策略 | `CONTENT_SCHEMA_VERSION` `2.0.0`→`3.0.0`；课程 `schemaVersion` `3.0.0`；`contentVersion` 保持 `0.1.1`；文档明确拒绝旧版本 | `r1.1-gate-hardening.test.ts` 版本断言；`content.test.ts` 版本/不支持版本测试 | 已实现/已测试 |
| G-09 | 范围与受保护文件 | 仅 10 个允许范围文件被修改/新增；`repository.ts`、冻结文档、workflow、`package*`、历史 R1 审计未修改 | `repo-checks-commit1.log`、`git diff --name-status` | 已核对 |
| G-10 | 本地八项门禁 | 本地 Worktree 全部退出码 0 | `test-results/*.log`、`unit-test.json`、Playwright JSON、`local-gates-*.json` | 已执行/已记录 |
| G-11 | GitHub 推送与 Commit 2 全新克隆复验 | 独立分支推送；`09d65a73c535deee9492fdbfa611b2bdd86e6538` 从 GitHub 全新克隆到 `D:\Desktop\lizify\fresh-clone-liz-mvp-002-r1.1-09d65a7`，独立跑八项门禁、SHA256、工作区与 HEAD 检查 | `test-results/fresh-clone/**`：八项门禁退出码 0，6 文件/69 测试，Chromium 12/12，Chrome+Edge 24/24，SHA256 19/19 匹配，工作区干净，`git diff --check` 退出码 0 | 已执行/已提交 |
| G-12 | 最终 Commit 3 全新克隆复验 | 从 GitHub 全新克隆最终 Commit 3 独立跑八项门禁、SHA256、HEAD/父链、工作区检查 | 外部目录 `D:\Desktop\lizify\final-verification-liz-mvp-002-r1.1-<最终短 SHA>`；最终回复报告 SHA 与结果 | 待最终提交后执行并记录 |
| G-13 | 报告、原始日志、修改清单、SHA256SUMS | `REPORT.md`、`COMMAND-LOG.md`、`ENVIRONMENT.md`、`ACCEPTANCE-MATRIX.md`、`CHANGED-FILES.md`、`SHA256SUMS.txt`、`test-results/**` | 提交树清单、全新克隆 SHA256 逐项核对 | 已准备/Commit 3 更新 |
| G-14 | 停止条件与禁止动作 | 完成即报告 READY FOR INDEPENDENT REVIEW；未合并、未部署、未生产迁移、未启动 LIZ-MVP-003 | 最终回复与分支状态 | 已遵守 |

## 2. 权限矩阵测试摘要（22 行）

| 声明用途 / 场景 | 关键条件 | 正式资格 | 允许的正式权限 | 来源参考链接 |
|---|---|---|---|---|
| link | sourceUrl 存在 | true | allowExternalLink | true |
| link | 缺少 sourceUrl | false | 无 | false |
| download | redistribution=yes | true | allowDownload | true |
| download | redistribution=no | false | 无 | true |
| download | redistribution=conditional | false | 无 | true |
| download | redistribution=unknown | false | 无 | false（声称 APPROVED 但权利数据不完整） |
| adapt | adaptation=yes | true | allowAdapt | true |
| adapt | adaptation=no | false | 无 | true |
| host | local + redistribution=yes | true | allowHost | true |
| host | local + redistribution=no | false | 无 | true |
| host | third-party-host | false | 无 | true |
| embed | local | true | allowEmbed | true |
| embed | 远程 + 白名单内域名 | true | allowEmbed | true |
| embed | 远程 + 默认空白名单 | false | 无 | true |
| embed | 远程 + 白名单外域名 | false | 无 | true |
| embed | hostingMode=external-link | false | 无 | true |
| embed | third-party-host + 白名单内域名 | true | allowEmbed | true |
| link + commercial yes | 资格通过 | true | allowExternalLink + allowCommercialUse | true |
| link + commercial no | 资格通过 | true | allowExternalLink，商业使用 false | true |
| download + commercial yes + rights pending | 权利待核 | false | 无（含商业使用） | true |
| link/download + source rejected | 来源拒绝 | false | 无 | false |
| link + rights rejected | 权利拒绝 | false | 无 | false |

说明：矩阵同时断言 `getResourceAccessPolicy()`、`evaluateResourceGates()`、`isResourceEligibleForFormalPath()` 的 `eligibleForFormalPath` 一致；当资格为 false 时六项正式权限全部为 false；`allowCommercialUse` 仅在资格通过且 `commercialUseAllowed=yes` 时为 true。

## 3. 专项负向测试摘要

| 场景 | 期望错误码 / 行为 | 测试 |
|---|---|---|
| 许可证未明确 + rights APPROVED | `RESOURCE_LICENSE_RIGHTS_STATUS_MISMATCH`、`RESOURCE_LICENSE_UNCLEAR_FOR_RIGHTS_APPROVAL`、`RESOURCE_RIGHTS_DATA_INCOMPLETE`；资格 false；正式权限/source link false | R1.1 测试 1 |
| 许可证未明确 + rights REJECTED/UNVERIFIED | `RESOURCE_LICENSE_RIGHTS_STATUS_MISMATCH`；`licenseStatus:INCONSISTENT`；资格/正式权限/source link false | R1.1 测试 1 |
| 许可证不明确 + RIGHTS_PENDING | 无许可证状态错误；资格 false；六项正式权限 false；`allowSourceLink=true` | R1.1 测试 1 |
| 资源声明用途未获许可 | `usePermission:<intendedUse>:DENIED`；正式活动报 `RESOURCE_NOT_ELIGIBLE_FOR_FORMAL_PATH`；Repository 抛 `ContentValidationError`；`assertResourceEligibleForFormalPath` 抛 `ResourceGateError` | R1.1 测试 3 |
| 旁观离子 schema 缺字段/0/负数/小数/字符串/旧字符串数组 | Schema 解析失败 | R1.1 测试 4 |
| 旁观离子两侧系数 1 vs 2 | `REACTION_SPECTATOR_ION_COEFFICIENT_MISMATCH` | R1.1 测试 4 |
| 旁观离子仅出现在完整离子方程式一侧 | `REACTION_SPECTATOR_ION_BOTH_SIDES_MISSING` | R1.1 测试 4 |
| 完整离子方程式缺失旁观离子 | `REACTION_SPECTATOR_ION_MISMATCH` | R1.1 测试 4（及 R1 测试） |
| 净离子方程式包含旁观离子 | `REACTION_NET_IONIC_CONTAINS_SPECTATOR` | R1.1 测试 4（及 R1 测试） |
| 存在旁观离子但完整=净离子方程式 | `REACTION_EQUATIONS_NOT_DISTINGUISHED` | R1.1 测试 4（及 R1 测试） |
| 重复声明同一旁观离子 | `REACTION_SPECTATOR_ION_DUPLICATE` | R1.1 测试 4 |
| 无旁观离子且完整=净离子方程式 | 允许（reactionCases 无错误） | R1.1 测试 4 |

## 4. 门禁与复验结果

### 4.1 本地 Worktree（Commit 1 内容，八项门禁）

| 门禁 | 退出码 | 结果摘要 | 日志 |
|---|---|---|---|
| `npm ci --no-fund --no-audit` | 0 | 233 packages | `test-results/npm-ci.log` |
| `npm run lint` | 0 | 0 warnings | `test-results/lint.log` |
| `npm run typecheck` | 0 | 通过 | `test-results/typecheck.log` |
| `npm run test` | 0 | 6 文件 / 69 测试通过 | `test-results/test.log`、`unit-test.json` |
| `npm run build` | 0 | 通过 | `test-results/build.log` |
| `npm run format:check` | 0 | 通过 | `test-results/format-check.log` |
| `npm run test:e2e` | 0 | Chromium 12/12 | `test-results/e2e-chromium.log`、`playwright-chromium.json` |
| `npm run test:e2e:browsers` | 0 | Chrome 12/12 + Edge 12/12（24/24） | `test-results/e2e-browsers.log`、`playwright-browsers.json` |

### 4.2 GitHub 全新克隆 Commit 2（`09d65a7`）

- 克隆目录：`D:\Desktop\lizify\fresh-clone-liz-mvp-002-r1.1-09d65a7`；
- HEAD=`09d65a73c535deee9492fdbfa611b2bdd86e6538`，父提交=`bde9215957484991af82f5031ad3acffef214733`；
- 八项门禁全部退出码 0（6 文件 / 69 测试、Chromium 12/12、Chrome+Edge 24/24）；
- 初始/最终工作区干净，`git diff --check` 退出码 0；
- SHA256 清单 19/19 逐项匹配；
- 原始日志：`test-results/fresh-clone/**`。

### 4.3 最终 Commit 3 全新克隆

待 Commit 3 提交并推送后执行；结果记录于外部目录 `D:\Desktop\lizify\final-verification-liz-mvp-002-r1.1-<最终短 SHA>` 并在最终交付回复中报告。
