# LIZ-MVP-002-R1 验收测试矩阵

**执行方式：** Vitest（`npm run test`）在本地 Worktree 与 GitHub 全新克隆最终核验中均执行；本地日志见 `test-results/test.log`、`test-results/unit-test.json`，全新克隆日志见 `test-results/fresh-clone/`。

## 1. R1 整改验收矩阵

| 编号 | 整改要求 | 测试位置 / 用例 | 断言与实测要点 | 本地结果 |
|---|---|---|---|---|
| R1-P1-01a | `license=未明确` 时不允许 `rightsStatus=APPROVED` | `src/domain/content/r1-contract.test.ts` › `R1-P1-01 license=未明确/unknown 时禁止 rightsStatus=APPROVED` | 覆盖“未明确”与 `unknown`；门控 `rightsApproved=false`、`rightsDataComplete=false`、`eligibleForFormalPath=false`，失败门包含 `rightsStatus:APPROVED` 与 `rightsData:INCOMPLETE`；校验器报告 `RESOURCE_LICENSE_UNCLEAR_FOR_RIGHTS_APPROVAL` 与 `RESOURCE_RIGHTS_DATA_INCOMPLETE`；Repository 创建抛 `ContentValidationError` | 通过 |
| R1-P1-01b | 版权审核不能通过不完整或矛盾的数据 | `r1-contract.test.ts` › `R1-P1-01 rightsStatus=APPROVED 时署名与许可权限字段必须完整` | `attribution`、`adaptationAllowed`、`redistributionAllowed`、`commercialUseAllowed` 任一为 `unknown` 时权利门控失败并报告 `RESOURCE_RIGHTS_DATA_INCOMPLETE` | 通过 |
| R1-P1-01c | 资源引用的 `SourceReference` 状态必须与资源来源审核状态一致 | `r1-contract.test.ts` › `R1-P1-01 资源来源审核状态必须与 SourceReference 状态一致` | `APPROVED` 引用 `PENDING` 来源，或非 `APPROVED` 引用全部 `VERIFIED` 来源时报告 `RESOURCE_SOURCE_STATUS_MISMATCH`；`PENDING` 引用 `PENDING` 来源保持一致且通过校验 | 通过 |
| R1-P1-01d | `sourceStatus=REJECTED` 时禁止外链、下载、嵌入、改编与托管 | `r1-contract.test.ts` › `R1-P1-01 来源 REJECTED 时禁止外链、下载、嵌入、改编与托管` | 对 `link`/`embed`/`download`/`adapt`/`host` 五种 `intendedUse` 断言访问策略全部拒绝；正式活动引用被拒绝资源报告 `RESOURCE_NOT_ELIGIBLE_FOR_FORMAL_PATH` | 通过 |
| R1-P1-01e | `RIGHTS_PENDING` 时禁止正式路径、下载、嵌入、改编与托管 | `r1-contract.test.ts` › `R1-P1-01 RIGHTS_PENDING 时禁止正式路径、下载、嵌入、改编与托管，仅保留来源链接`；`content.test.ts` › `T07` | 门控 `rightsPending=true`、`eligibleForFormalPath=false`；下载/嵌入/改编/托管均为 false；仅 `allowExternalLink=true`；正式活动引用被拒绝 | 通过 |
| R1-P1-01f | 外链、嵌入、下载、改编与托管区分各自许可条件 | `r1-contract.test.ts` › `R1-P1-01 外链、嵌入、下载、改编与托管区分各自许可条件` | 逐一验证 link 仅允许外链、download 需 `redistributionAllowed=yes`、adapt 需 `adaptationAllowed=yes`、host 需 `hostingMode=local` 且再分发许可 `yes`、`conditional` 不自动允许、商业使用受 `commercialUseAllowed` 控制 | 通过 |
| R1-P1-01g | 外部嵌入遵守域名白名单，不得仅凭 HTTPS URL 允许 | `r1-contract.test.ts` › `R1-P1-01 外部嵌入必须匹配 HTTPS 域名白名单，不能仅凭 HTTPS URL 允许` | 默认白名单为空：已通过五项审核的 HTTPS 外部嵌入仍 `allowEmbed=false`；仅显式匹配 HTTPS origin 才允许；HTTP origin 与不匹配 origin 拒绝；本地 `hostingMode=local` 允许 | 通过 |
| R1-P1-01h | 对照 RESOURCE-CATALOG-SCHEMA 映射署名与许可字段 | `r1-contract.test.ts` › `R1-P1-01 Resource Schema 映射署名与改编/再分发/商业使用许可字段` | `ResourceSchema` 要求 `attribution`、`adaptationAllowed`、`redistributionAllowed`、`commercialUseAllowed` 等字段；非法许可枚举被拒绝；日期字段生效 | 通过 |
| R1-P1-02a | Repository 深层不可变，不冻结调用方输入 | `r1-contract.test.ts` › `R1-P1-02 Repository 深层不可变，且不冻结调用方输入` | `parseCourseBundle` 与 `createCourseRepository` 返回对象、嵌套数组、对象属性、筛选返回数组与 `ValidationResult` 均递归冻结；修改属性/数组抛 `TypeError`；调用方输入及其嵌套对象保持未冻结，输入后续修改不影响 Repository | 通过 |
| R1-P1-03a | ReactionCase 化学计量、完整/净离子方程式与旁观离子表达 | `r1-contract.test.ts` › `R1-P1-03 ReactionCase 结构化计量与完整/净离子方程式语义` | `ChemicalSpeciesSchema` 要求正整数 `stoichiometricCoefficient`；`ReactionCaseSchema` 使用 `completeIonicEquation` 与 `netIonicEquation` 并拒绝旧 `ionicEquation`；校验器检测旁观离子缺失、净离子方程式含旁观离子、完整/净相同；生产课程 `reactionCases` 仍为空数组 | 通过 |
| R1-P2-01 | 完整 SemVer 与真实日历日期校验 | `r1-contract.test.ts` › `R1-P2 SemVer 完整校验与真实日历日期校验` | 合法 prerelease/build 通过；前导零、缺段、非法后缀等拒绝；闰年 `2024-02-29` 通过，`2026-02-29`、`2026-04-31` 等不存在日期拒绝 | 通过 |
| R1-P2-02 | 题目选项 ID 唯一，选择题答案引用真实选项，未定义题型记录契约限制 | `r1-contract.test.ts` › `R1-P2 题目选项 ID 唯一且选择题答案引用真实选项` | 重复选项 ID、单选答案不存在/数组、多选答案不存在/重复、选项不足均报对应错误；合法多选通过；`SHORT_ANSWER` 仅保留通用契约，不编造复杂评分规则 | 通过 |
| R1-P2-03 | 修正 K1 表述歧义 | `r1-contract.test.ts` › `R1-P2 K1 表述消除“蒸馏水及其水溶液”歧义` | K1 目标为“通过实验比较干燥的离子化合物固体、蒸馏水、该离子化合物的水溶液等物质的导电现象。”，不再包含歧义短语 | 通过 |
| R1-P2-04 | 最终 Commit 全新克隆与 SHA256 复验 | `test-results/fresh-clone/`、`SHA256SUMS.txt` 与最终交付说明 | GitHub 全新克隆 Commit 2（含全部实现与审计证据）八项门禁全部退出码 0，SHA256 16/16 匹配，初始与最终工作区干净；最终 Commit 3 再次全新克隆独立执行八项门禁与 SHA256 复核，日志位于最终交付回复给出的独立目录；详见 `REPORT.md` 与 `test-results/fresh-clone/` | 通过（Commit 2 日志已提交；Commit 3 日志为最终交付外部证据） |

## 2. 既有 LIZ-MVP-002 回归矩阵（T01—T15）

| 编号 | 验收内容 | 测试位置 / 用例 | 结果 |
|---|---|---|---|
| T01 | Course Schema 正确验证 | `src/domain/content/content.test.ts` › `T01 Course Schema 正确验证` | 通过 |
| T02 | K1—K6 六个知识点完整 | `content.test.ts` › `T02 K1—K6 六个知识点完整` | 通过 |
| T03 | 六个知识点顺序正确 | `content.test.ts` › `T03 六个知识点顺序正确` | 通过 |
| T04 | 重复 ID 能被检测 | `content.test.ts` › `T04 重复 ID 能被检测` | 通过 |
| T05 | 无效知识点引用能被检测 | `content.test.ts` › `T05 无效知识点引用能被检测` | 通过 |
| T06 | 题目与错误标签关联正确 | `content.test.ts` › `T06 题目与错误标签关联正确` | 通过 |
| T07 | 资源 RIGHTS_PENDING 时禁止进入正式学习路径 | `content.test.ts` › `T07 资源 RIGHTS_PENDING 时禁止进入正式学习路径` | 通过 |
| T08 | 资源审核条件全部通过时才允许准入 | `content.test.ts` › `T08 资源审核条件全部通过时才允许准入` | 通过 |
| T09 | 来源缺失或未核实状态能被识别 | `content.test.ts` › `T09 来源缺失或未核实状态能被识别` | 通过 |
| T10 | 内容版本与 Schema 版本分离 | `content.test.ts` › `T10 内容版本与 Schema 版本分离`（`contentVersion=0.1.1`、`schemaVersion=2.0.0`） | 通过 |
| T11 | 六个知识点可以通过统一 Repository 查询 | `content.test.ts` › `T11 六个知识点可以通过统一 Repository 查询` | 通过 |
| T12 | TopicPage 能正确显示 K1—K6 | `src/features/lessons/TopicPage.test.tsx` › T12 参数化 6 个用例 | 通过 |
| T13 | 不存在的 topicId 显示安全错误状态 | `TopicPage.test.tsx` › T13 | 通过 |
| T14 | 未完成内容不伪装成已完成课程 | `content.test.ts` T14；`TopicPage.test.tsx` T14 | 通过 |
| T15 | 不存在任意 HTML 或动态脚本执行入口 | `content.test.ts` T15；`TopicPage.test.tsx` T15 | 通过 |

## 3. 门禁矩阵（本地 Worktree）

| 门禁 | 结果 | 退出码 | 原始日志 |
|---|---|---:|---|
| `npm ci --no-fund --no-audit` | 通过（233 packages） | 0 | `test-results/npm-ci.log` |
| `npm run lint` | 通过，0 警告 | 0 | `test-results/lint.log` |
| `npm run typecheck` | 通过 | 0 | `test-results/typecheck.log` |
| `npm run test` | 5 文件 / 64 测试全部通过（原 51 = 既有应用/顶栏 29 + 原内容层 13 + TopicPage 9；新增 R1 13） | 0 | `test-results/test.log`、`unit-test.json` |
| `npm run build` | 通过 | 0 | `test-results/build.log` |
| `npm run format:check` | 通过 | 0 | `test-results/format-check.log` |
| `npm run test:e2e` | Chromium 12/12 通过 | 0 | `test-results/e2e-chromium.log`、`playwright-chromium.json` |
| `npm run test:e2e:browsers` | Chrome 12/12 + Edge 12/12，共 24/24 通过 | 0 | `test-results/e2e-browsers.log`、`playwright-browsers.json` |

## 4. 说明

上述结果为实际命令执行后的观察结果；自动化测试通过不等于化学科学正确性审核或 ChatGPT 最终验收。最终验收权归 ChatGPT。
