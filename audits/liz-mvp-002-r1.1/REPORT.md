# LIZ-MVP-002-R1.1 实施报告：数据契约与资源门控加固

**任务：** LIZ-MVP-002-R1.1 — 数据契约与资源门控加固
**仓库：** `hornestidamva463-byte/lizfy`
**固定父提交：** `f90cac097dbeb10da2606297290433820a3b10ac`（LIZ-MVP-002-R1 最终 HEAD）
**独立分支：** `fix/liz-mvp-002-r1.1-gate-hardening-20261216`
**Commit 1（实现、测试与文档）：** `bde9215957484991af82f5031ad3acffef214733`，直接父提交 `f90cac097dbeb10da2606297290433820a3b10ac`
**Commit 2（本地审计证据）：** `09d65a73c535deee9492fdbfa611b2bdd86e6538`，仅新增 `audits/liz-mvp-002-r1.1/**`，直接父提交 `bde9215957484991af82f5031ad3acffef214733`
**最终分支 HEAD：** Commit 3（加入 Commit 2 的 GitHub 全新克隆复验日志并更新本报告/SHA256 清单；SHA 见最终交付回复与远端分支，避免提交自引用），直接父提交 `09d65a73c535deee9492fdbfa611b2bdd86e6538`
**最终状态：** READY FOR INDEPENDENT REVIEW（等待 ChatGPT 独立审核，不自行宣布 PASS 或 ACCEPTED）

## 1. 任务结论

已在固定父提交 `f90cac097dbeb10da2606297290433820a3b10ac` 上创建独立分支 `fix/liz-mvp-002-r1.1-gate-hardening-20261216` 与独立 Worktree `D:\Desktop\lizify\worktrees\liz-mvp-002-r1.1`，完成 LIZ-MVP-002-R1.1 的三项整改，保留 LIZ-MVP-002-R1 的 P1-02 Repository 深层不可变成果；未修改原实施分支、R1 分支、`main`，未合并、未部署、未创建正式发布、未启动 LIZ-MVP-003。

主要成果：

- **许可证状态一致性**：许可证为“未明确”或 `unknown`（忽略大小写与首尾空白）时，`rightsStatus` 必须严格为 `RIGHTS_PENDING`；`APPROVED`/`REJECTED`/`UNVERIFIED` 均报 `RESOURCE_LICENSE_RIGHTS_STATUS_MISMATCH`，其中与 `APPROVED` 组合仍同时报既有 `RESOURCE_LICENSE_UNCLEAR_FOR_RIGHTS_APPROVAL` 与 `RESOURCE_RIGHTS_DATA_INCOMPLETE`。门控新增 `licenseStatusConsistent` 与 `licenseStatus:INCONSISTENT` 失败门；不一致资源的正式使用权限与来源参考链接均被拒绝。
- **资源使用权限与正式学习路径资格一致**：`evaluateResourceGates()` 的 `intendedUsePermissionAllowed` 纳入 `eligibleForFormalPath`；只有在五项审核门控、许可证状态一致、权利数据完整且声明用途许可成立时才具备正式学习路径资格。`allowExternalLink`、`allowEmbed`、`allowDownload`、`allowAdapt`、`allowHost`、`allowCommercialUse` 六项正式使用权限均以 `eligibleForFormalPath` 为前提，资格不通过时全部为 `false`。新增独立 `allowSourceLink` 表达技术架构允许的来源参考链接，不属于正式使用权限。正式学习活动校验与 Repository `listEligibleFormalPathResources()` 同步采用新资格定义。
- **旁观离子计量及两侧一致性**：`ReactionCase.spectatorIons` 由纯文本数组升级为 `SpectatorIon` 对象数组，必填 `formula`、正整数 `reactantSideCoefficient` 与 `productSideCoefficient`；校验器新增重复声明（`REACTION_SPECTATOR_ION_DUPLICATE`）、两侧系数不一致（`REACTION_SPECTATOR_ION_COEFFICIENT_MISMATCH`）、完整离子方程式缺一侧（`REACTION_SPECTATOR_ION_BOTH_SIDES_MISSING`）检查，并保留缺失旁观离子、净离子方程式含旁观离子、完整/净方程式相同的检查。
- **Schema 版本**：因 `ReactionCase.spectatorIons` 契约类型变更不兼容，`CONTENT_SCHEMA_VERSION` 从 `2.0.0` 按 SemVer 主版本升级为 `3.0.0`，课程数据 `schemaVersion` 同步为 `3.0.0`；课程内容文本未改变，`contentVersion` 保持 `0.1.1`。
- **P1-02 保留**：`repository.ts` 未修改；R1 的 13 个测试与 R1.1 新增回归测试继续验证深层冻结、返回只读、输入不被冻结；R1.1 测试额外验证新增 `spectatorIons` 嵌套对象同样被冻结。
- **测试**：新增 `src/domain/content/r1.1-gate-hardening.test.ts`，含 5 组测试、22 行权限矩阵，覆盖许可证负向组合、权限矩阵与负向用例、正式路径/Repository 一致性、旁观离子计量与两侧一致性、版本升级与 P1-02 回归。
- 本地 Worktree 八项门禁退出码全部为 0：6 个测试文件 / 69 个测试通过，Chromium 12/12，Chrome 12/12 + Edge 12/12（24/24）。
- 不新增依赖、题库、教材页码、未经核验的化学反应案例或第三方资源；不修改冻结基线文档、其他业务页面、导航、GitHub Actions；不把未经测试的推断写成已验证事实。

## 2. 已实现、已测试、未测试、推断与尚未解决的问题

### 2.1 已实现

- `src/domain/content/schemas.ts`：
  - `CONTENT_SCHEMA_VERSION = '3.0.0'`；
  - 新增 `SpectatorIonSchema`：`formula`、`reactantSideCoefficient`（正整数）、`productSideCoefficient`（正整数），严格对象模式；
  - `ReactionCaseSchema.spectatorIons` 改为 `z.array(SpectatorIonSchema)`；其余字段保持不变。
- `src/domain/content/types.ts`：
  - 导出 `SpectatorIon` 类型；
  - `ResourceGateEvaluation` 新增 `licenseStatusConsistent`、`intendedUsePermissionAllowed`；
  - `ResourceAccessPolicy` 新增 `allowSourceLink`。
- `src/domain/content/validate.ts`：
  - 新增 `isLicenseStatusConsistent()`、`isIntendedUsePermissionAllowed()` 与 `countOccurrences()` 辅助函数；
  - `evaluateResourceGates(resource, embedDomainAllowlist = EMBED_DOMAIN_ALLOWLIST)` 计算许可证状态一致性、声明用途许可与正式资格；失败门控记录 `licenseStatus:INCONSISTENT`、`usePermission:<intendedUse>:DENIED`；
  - `getResourceAccessPolicy()` 的六项正式使用权限均要求 `eligibleForFormalPath`，并新增 `allowSourceLink` 作为独立来源参考链接能力；
  - `validateCourseBundle()` 新增 `RESOURCE_LICENSE_RIGHTS_STATUS_MISMATCH`、`REACTION_SPECTATOR_ION_DUPLICATE`、`REACTION_SPECTATOR_ION_COEFFICIENT_MISMATCH`、`REACTION_SPECTATOR_ION_BOTH_SIDES_MISSING`；正式活动不使用资格时提示“资源准入与使用权限门控”；
  - 保留原有来源状态一致性、Rejected/Pending、日期逆序、题目选项/答案、SemVer、真实日期等校验。
- `src/content/courses/ionic-reaction/v1/course.ts`：`schemaVersion` 更新为 `3.0.0`，`contentVersion` 保持 `0.1.1`。
- `src/domain/content/r1-contract.test.ts`：同步 R1 夹具 `spectatorIons` 为结构化对象；更新 RIGHTS_PENDING 测试为正式权限全部拒绝、`allowSourceLink=true`；更新外部嵌入资格断言（默认白名单空白时 `eligibleForFormalPath=false`，显式白名单匹配时资格与嵌入均允许）。
- `src/domain/content/r1.1-gate-hardening.test.ts`：新增 5 组自动化测试（详见第 4 节与 `ACCEPTANCE-MATRIX.md`）。
- `docs/LIZ-MVP-002-DATA-ARCHITECTURE.md`、`docs/LIZ-MVP-002-SCHEMA-CONTRACTS.md`、`docs/LIZ-MVP-002-CHEMISTRY-CONTENT-RULES.md`：同步 R1.1 契约、版本升级策略、错误码、权限语义、旁观离子结构化计量与测试映射。
- `repository.ts`、`schemas.ts` 之外页面/导航、`.github/workflows/**`、冻结文档、`package.json`/`package-lock.json` 未修改。

### 2.2 已测试

- 本地 Worktree（`D:\Desktop\lizify\worktrees\liz-mvp-002-r1.1`）八项门禁全部退出码 0，原始日志在 `audits/liz-mvp-002-r1.1/test-results/`：
  - `npm ci --no-fund --no-audit`：通过；
  - `npm run lint`：0 warnings；
  - `npm run typecheck`：通过；
  - `npm run test`：6 个测试文件 / 69 个测试通过（`content.test.ts` 13、`r1-contract.test.ts` 13、`r1.1-gate-hardening.test.ts` 5、`TopicPage.test.tsx` 9、`App.test.tsx` 26、`TopBar.test.tsx` 3）；
  - `npm run build`：通过；
  - `npm run format:check`：通过；
  - `npm run test:e2e`：Chromium 12/12 通过；
  - `npm run test:e2e:browsers`：Chrome 12/12 + Edge 12/12，共 24/24 通过。
- 权限矩阵测试覆盖 22 行组合：link 有/无 sourceUrl；download 的 yes/no/conditional/unknown；adapt 的 yes/no；host 的 local+yes / local+no / third-party-host；embed 的本地、远程白名单内/外、默认空白名单、third-party-host、external-link 托管模式；commercial yes/no 与 rights pending；source rejected；rights rejected。断言 `eligibleForFormalPath`、六项正式权限、商业使用、来源参考链接与失败门控一致。
- 许可证负向测试覆盖 `未明确`、`unknown`、带空格大写 ` UNKNOWN ` 与 `APPROVED`/`REJECTED`/`UNVERIFIED` 全部组合，以及 `RIGHTS_PENDING` 正常组合与“许可证明确但权利待核”组合。
- 旁观离子测试覆盖 Schema 负向类型/非正整数/旧字符串数组、等系数 2 合法、系数 1 vs 2 不一致、仅出现一侧、完全缺失、净离子方程式含旁观离子、完整/净相同、重复声明、无旁观离子允许完整=净。
- 本地范围检查：Commit 1 相对固定父提交 `f90cac0` 共 10 个文件，均在允许范围；`git diff --check` 退出码 0。
- GitHub 全新克隆 Commit 2（`09d65a73c535deee9492fdbfa611b2bdd86e6538`，包含实现、测试、文档与本地审计证据）到 `D:\Desktop\lizify\fresh-clone-liz-mvp-002-r1.1-09d65a7` 独立执行：八项门禁全部退出码 0（`npm ci`、`lint`、`typecheck`、`test` 6 文件/69 测试、`build`、`format:check`、`test:e2e` Chromium 12/12、`test:e2e:browsers` Chrome+Edge 24/24）；HEAD/父提交核对正确、初始与最终工作区干净、`git diff --check` 退出码 0、SHA256 清单 19/19 匹配；原始日志见 `test-results/fresh-clone/`。
- 最终 Commit 3 将从 GitHub 再次全新克隆并独立执行完整八项门禁与 HEAD/父链/SHA256/工作区复核，结果与外部日志位置在最终交付回复中说明；提交自身 SHA 无法写入自身文件，因此不在本文件中循环自引。

### 2.3 未测试

- 未核验真实教材页面、教材正文、例题、课后习题与纸本页码；未新增真实题库、资源、学习活动或反应案例数据（课程集合仍为空，避免编造内容）；
- 未实现或测试完整诊断算法、真实互动实验、学习活动执行引擎、化学方程式自动配平/求解器、IndexedDB 学习记录、用户账号、云同步、后端、生成式 AI、生产迁移；
- 化学科学正确性尚未由 ChatGPT 独立审核；自动化测试只验证数据结构、业务门控和契约语义，不替代科学审核；
- 未在真实第三方资源上验证许可条款适用性；`EMBED_DOMAIN_ALLOWLIST` 默认为空，尚未批准任何外部嵌入域名；
- 未执行 GitHub Actions（现有 workflow 未配置本分支 push 触发，且任务禁止修改 workflow），未伪造 CI 链接；
- 校验器未实现完整化学方程式解析器，旁观离子文本出现次数与结构化两侧系数检查不等同于完整原子/电荷守恒证明。

### 2.4 推断与假设

- 仓库当前及全部 Git 历史中不存在独立历史数据架构 v1.0 冻结文件；本次以仓库现有基线文档与任务书为依据，不把未证实字段清单声称为历史冻结契约，未加入 `scopeLevel`、`mappingStatus`、`responseSpec`、`answerSpec`、`componentKey`、`entityVersion` 等无现有文件支持的字段。
- `docs/TECHNICAL-ARCHITECTURE.md` 仅规定外部 iframe 需要 HTTPS 域名白名单，未列出具体允许域名；默认白名单保持为空，仅允许调用方传入经审核的显式 HTTPS origin 列表；因此外部嵌入资源默认不具备正式学习路径资格。
- 对 `conditional`/`unknown` 许可保持保守策略，不自动允许；需人工核验条款后更新为 `yes` 并留下证据。
- 许可证“未明确”识别规则沿用 R1（`未明确` 或 `unknown`，忽略大小写和首尾空白）；许可证不明确时严格映射到 `RIGHTS_PENDING`，符合原始 `RESOURCE-CATALOG-SCHEMA.md` 约束。
- 正式使用权限与正式学习路径资格的一致性按“声明用途许可成立才算正式可准入；未准入则六项正式使用权限全部 false”解释；来源参考链接单独通过 `allowSourceLink` 保留，以兼容技术架构对版权未确认资源保留来源链接的要求。
- 旁观离子计量通过结构化 `reactantSideCoefficient`/`productSideCoefficient` 显式表达并要求两侧相等；完整离子方程式文本存在性检查用于防止遗漏或单侧缺失，不将其宣称为完整化学计量解析。

### 2.5 尚未解决的问题

- 外部“历史冻结数据架构 v1.0”文件不存在，需审核者确认当前契约与预期一致；
- 教材映射仍为初稿，`SRC-TEXTBOOK-BASELINE`、`SRC-INTERNAL-TEXTBOOK-MAPPING`、`SRC-CURRICULUM-STANDARD` 保持 `PENDING`，校验器以 `SOURCE_UNVERIFIED` 告警提示；
- Resource/Question/LearningActivity/ReactionCase 课程业务数据为空，仅通过占位测试夹具验证 Schema 与校验规则；完整题库与真实反应案例属于后续任务；
- 非选择题型的结构化答案契约与复杂评分规则仍待后续任务定义；未擅自新增 `answerSpec`、`responseSpec` 等字段；
- 外部嵌入域名白名单尚未配置任何实际域名，需后续审核并显式登记；
- 最终验收权归 ChatGPT；未自行宣布 PASS 或 ACCEPTED。

## 3. 修改文件清单与修改理由

### 3.1 Commit 1（实现、测试与文档）相对固定父提交：10 个文件

| 路径 | 操作 | 修改理由 |
|---|---|---|
| `docs/LIZ-MVP-002-DATA-ARCHITECTURE.md` | 修改 | 更新 R1.1 架构状态、固定父提交/分支、Schema 3.0.0、许可证一致性、权限资格一致性、旁观离子结构与版本策略 |
| `docs/LIZ-MVP-002-SCHEMA-CONTRACTS.md` | 修改 | 更新 Schema 3.0.0 契约、Resource 负向规则/权限矩阵、SpectatorIon、错误码、版本升级策略与测试映射 |
| `docs/LIZ-MVP-002-CHEMISTRY-CONTENT-RULES.md` | 修改 | 更新资源许可一致性/正式权限边界、旁观离子两侧计量一致性与验证边界 |
| `src/content/courses/ionic-reaction/v1/course.ts` | 修改 | 同步 `schemaVersion=3.0.0`，保持 `contentVersion=0.1.1` |
| `src/domain/content/schemas.ts` | 修改 | Schema 版本升级至 3.0.0；新增 `SpectatorIonSchema`；`spectatorIons` 改为结构化对象数组 |
| `src/domain/content/types.ts` | 修改 | 导出 `SpectatorIon`；扩展门控与访问策略类型 |
| `src/domain/content/validate.ts` | 修改 | 实现许可证状态一致性、正式资格与权限一致、`allowSourceLink`、旁观离子计量/两侧校验与新增错误码 |
| `src/domain/content/content.test.ts` | 修改 | 更新既有版本断言至 `3.0.0` |
| `src/domain/content/r1-contract.test.ts` | 修改 | 同步 R1 夹具与新权限/旁观离子语义，保留 13 个回归测试 |
| `src/domain/content/r1.1-gate-hardening.test.ts` | 新增 | 新增 5 组 R1.1 自动化测试（含 22 行权限矩阵与完整负向测试） |

### 3.2 审计证据文件（独立提交）

`audits/liz-mvp-002-r1.1/**` 包含 `REPORT.md`、`COMMAND-LOG.md`、`ENVIRONMENT.md`、`ACCEPTANCE-MATRIX.md`、`CHANGED-FILES.md`、`SHA256SUMS.txt`、`test-results/**` 与 `test-results/fresh-clone/**`；仅审计证据文件，不修改业务实现。未修改任何禁止修改文件。

## 4. 实际测试结果、原始日志与 SHA-256

### 4.1 本地 Worktree（Commit 1 后执行）

命令与退出码详见 `COMMAND-LOG.md` 与 `test-results/local-gates-1.json`、`local-gates-2.json`。本地原始日志位于 `test-results/`：

- `npm-ci.log`、`lint.log`、`typecheck.log`、`test.log`、`unit-test.json`、`build.log`、`format-check.log`、`e2e-chromium.log`、`playwright-chromium.json`、`e2e-browsers.log`、`playwright-browsers.json`。
- 单元测试：6 文件 / 69 测试全部通过；E2E：Chromium 12/12、Chrome 12/12 + Edge 12/12。
- `git diff --check` 与范围检查日志：`test-results/repo-checks-commit1.log`。

### 4.2 GitHub 全新克隆 Commit 2

Commit 2 `09d65a73c535deee9492fdbfa611b2bdd86e6538` 已推送至 GitHub 独立分支，并全新克隆到 `D:\Desktop\lizify\fresh-clone-liz-mvp-002-r1.1-09d65a7`。复验结果：

- HEAD=`09d65a73c535deee9492fdbfa611b2bdd86e6538`，父提交=`bde9215957484991af82f5031ad3acffef214733`，分支=`fix/liz-mvp-002-r1.1-gate-hardening-20261216`；
- 初始与最终工作区干净；`git diff --check` 退出码 0；
- SHA256 清单 19/19 逐项匹配（`test-results/fresh-clone/sha256-check.log`）；
- 八项门禁全部退出码 0：`npm ci`、`lint`、`typecheck`、`test`（6 文件 / 69 测试）、`build`、`format:check`、`test:e2e`（Chromium 12/12）、`test:e2e:browsers`（Chrome 12/12 + Edge 12/12）；
- 原始日志与 JSON 结果位于 `test-results/fresh-clone/`（`clone.log`、`initial-state.log`、`final-state.log`、`sha256-check.log`、各门禁日志与 JSON）。

### 4.3 最终 Commit 3 全新克隆

最终 Commit 3 将从 GitHub 再次全新克隆，独立执行八项门禁、HEAD/父链、工作区干净、`git diff --check` 与 SHA256 清单逐项核对。因提交无法包含自身 SHA 的日志，最终 Commit 3 的外部复验原始日志保存于独立目录 `D:\Desktop\lizify\final-verification-liz-mvp-002-r1.1-<最终短 SHA>`，并在最终交付回复中说明；Commit 3 树内保留 Commit 2 的完整全新克隆日志。

## 5. 停止条件

本任务完成后状态为 **READY FOR INDEPENDENT REVIEW**，立即停止，等待 ChatGPT 独立审核。未经项目所有者另行授权，未合并、未创建正式发布、未部署、未生产迁移、未启动 LIZ-MVP-003。最终验收权归 ChatGPT，Doubao 不自行宣布 PASS 或 ACCEPTED。
