# LIZ-MVP-002-R1 实施报告：数据契约对齐与资源门控加固

**任务：** LIZ-MVP-002-R1 — 数据契约对齐与资源门控加固
**仓库：** `hornestidamva463-byte/lizfy`
**固定父提交：** `6045ddf3e570598dc67e5eab5f776a0f94f1db3a`
**独立分支：** `fix/liz-mvp-002-contract-alignment-20261216`
**Commit 1（实现、测试与文档）：** `a5bf3127c40958f66d6f748668a25fa701bf29fb`，直接父提交 `6045ddf3e570598dc67e5eab5f776a0f94f1db3a`
**Commit 2（审计证据）：** `338c5fb6f8797444c738d67e7f28a7389134e920`，直接父提交 `a5bf3127c40958f66d6f748668a25fa701bf29fb`
**Commit 3（最终全新克隆复验证据）：** 本提交，仅更新 `audits/liz-mvp-002-r1/**`，直接父提交 `338c5fb6f8797444c738d67e7f28a7389134e920`；其 SHA 见最终交付回复与远端分支
**最终分支 HEAD：** Commit 3（SHA 见最终交付回复与远端分支）
**最终状态：** READY FOR INDEPENDENT REVIEW（等待 ChatGPT 独立审核，不自行宣布 PASS 或 ACCEPTED）

## 1. 任务结论

已完成 LIZ-MVP-002-R1 的数据契约对齐与资源门控加固，并在固定父提交 `6045ddf` 上创建独立分支与独立 Worktree，未修改原实施分支、未修改 `main`、未合并、未部署、未创建正式发布、未启动 LIZ-MVP-003。

主要成果：

- 修复资源版权与授权门控：未明确许可禁止 `rightsStatus=APPROVED`；来源 `REJECTED` 禁止外链/下载/嵌入/改编/托管；`RIGHTS_PENDING` 禁止正式路径/下载/嵌入/改编/托管；资源来源状态与 `SourceReference` 状态一致；补齐署名与改编/再分发/商业使用许可字段映射；外链/嵌入/下载/改编/托管区分许可条件；外部嵌入使用显式 HTTPS 域名白名单（默认空）；
- Repository 克隆解析结果后递归深层冻结，不冻结调用方输入；所有公开查询返回 `DeepReadonly` 类型与运行时冻结对象/数组；
- ReactionCase 补齐化学物种状态、正整数计量系数、预测选项、完整化学方程式、`completeIonicEquation`（完整离子方程式）、`netIonicEquation`（净离子方程式）、旁观离子、反应条件与微观粒子变化说明；旧的模糊 `ionicEquation` 字段已移除；
- 完整 SemVer 2.0.0 校验、真实日历日期校验、题目选项 ID 唯一与选择题答案引用校验；未定义专用答案结构的题型明确记录契约限制；
- 修正 K1 目标中“蒸馏水及其水溶液”歧义；
- Schema 主版本从 `1.0.0` 显式升级至 `2.0.0`，课程内容版本从 `0.1.0` 升至 `0.1.1`，文档记录不兼容升级策略；
- 不新增依赖、题库、教材页码、未经核验的化学反应案例或第三方资源；未修改冻结基线文档、其他业务页面、导航、GitHub Actions；
- 新增 13 个 R1 自动化测试；本地 Worktree 八项门禁全部退出码 0（5 测试文件 / 64 测试通过，Chromium 12/12，Chrome+Edge 24/24）。

## 2. 已实现、已测试、未测试、推断与尚未解决的问题

### 2.1 已实现

- `src/domain/content/schemas.ts`：
  - `CONTENT_SCHEMA_VERSION = '2.0.0'`；
  - 完整 SemVer 官方语法与真实日历日期 refine；
  - `PermissionStatusSchema`（`yes/no/conditional/unknown`）；
  - `ResourceSchema` 对照 `docs/RESOURCE-CATALOG-SCHEMA.md` 增加 `attribution`、`adaptationAllowed`、`redistributionAllowed`、`commercialUseAllowed`，并补充 `publicationOrVersion?`、`format?`、`language?`、`accessibility?`、`discoveredAt?`、`lastCheckedAt?`、`evidencePath?`；
  - `ChemicalSpeciesSchema` 增加正整数 `stoichiometricCoefficient`；
  - `ReactionCaseSchema` 增加 `predictionOptions`、`completeIonicEquation`、`netIonicEquation`，移除语义模糊的 `ionicEquation`。
- `src/domain/content/types.ts`：新增 `PermissionStatus`、`DeepReadonly<T>`；扩展 `ResourceGateEvaluation.rightsDataComplete` 与 `ResourceAccessPolicy` 的 `allowAdapt`、`allowHost`、`allowCommercialUse`；所有 Repository 返回类型体现只读语义。
- `src/domain/content/validate.ts`：
  - `isLicenseUnclear`、`isAttributionIncomplete`、`isRightsDataComplete`、`isEmbedUrlAllowed`、`deepFreeze`；
  - `EMBED_DOMAIN_ALLOWLIST` 默认空数组；
  - `parseCourseBundle()` / `assertValidCourseBundle()` 克隆后深层冻结，不冻结输入；
  - `evaluateResourceGates()` 将权利元数据完整性纳入 `rightsApproved` 与 `eligibleForFormalPath`；
  - `getResourceAccessPolicy()` 分别计算外链、嵌入、下载、改编、托管、商业使用许可；
  - 资源校验新增 `RESOURCE_SOURCE_STATUS_MISMATCH`、`RESOURCE_LICENSE_UNCLEAR_FOR_RIGHTS_APPROVAL`、`RESOURCE_RIGHTS_DATA_INCOMPLETE`、`RESOURCE_DATE_ORDER_INVALID`；
  - 题目校验新增 `QUESTION_OPTION_DUPLICATE_ID`、`QUESTION_OPTIONS_INSUFFICIENT`、`QUESTION_CORRECT_ANSWER_INVALID`；
  - ReactionCase 校验新增 `REACTION_SPECTATOR_ION_MISMATCH`、`REACTION_NET_IONIC_CONTAINS_SPECTATOR`、`REACTION_EQUATIONS_NOT_DISTINGUISHED`。
- `src/domain/content/repository.ts`：统一 Repository 接口改为 `DeepReadonly` 返回类型；`createCourseRepository()` 深层冻结校验结果、排序知识点数组、筛选返回的新数组；内部 Map 保存冻结对象；调用方原始输入不被冻结；所有公开查询结果只读。
- `src/content/courses/ionic-reaction/v1/course.ts`：`schemaVersion: '2.0.0'`、`contentVersion: '0.1.1'`。
- `src/content/courses/ionic-reaction/v1/knowledge-points.ts`：K1 第一条目标改为“通过实验比较干燥的离子化合物固体、蒸馏水、该离子化合物的水溶液等物质的导电现象。”。
- `src/domain/content/content.test.ts`：更新既有测试夹具与版本期望，保持 T01—T11、T14、T15 通过；夹具使用明确标注的占位许可/署名值，不代表真实资源。
- `src/domain/content/r1-contract.test.ts`：新增 13 个 R1 测试，覆盖 P1-01、P1-02、P1-03 与 P2 全部整改项。
- `docs/LIZ-MVP-002-DATA-ARCHITECTURE.md`、`docs/LIZ-MVP-002-SCHEMA-CONTRACTS.md`、`docs/LIZ-MVP-002-CHEMISTRY-CONTENT-RULES.md`：同步 v2.0 架构、字段契约、校验代码、版本升级策略、题目契约限制、资源门控、ReactionCase 语义与 K1 表述澄清。

### 2.2 已测试

- 本地 Worktree（`D:\Desktop\lizify\worktrees\liz-mvp-002-r1`）Commit 1 后重新执行全部八项门禁，退出码全部 0：
  - `npm ci --no-fund --no-audit`：added 233 packages；
  - `npm run lint`：0 warnings；
  - `npm run typecheck`：通过；
  - `npm run test`：5 文件 / 64 测试通过（`content.test.ts` 13、`r1-contract.test.ts` 13、`TopicPage.test.tsx` 9、`App.test.tsx` 26、`TopBar.test.tsx` 3）；
  - `npm run build`：通过；
  - `npm run format:check`：通过；
  - `npm run test:e2e`：Chromium 12/12 通过；
  - `npm run test:e2e:browsers`：Chrome 12/12 + Edge 12/12，共 24/24 通过。
- 本地范围检查：Commit 1 相对固定父提交共 11 个文件，全部在允许范围，`OUTSIDE_ALLOWLIST_COUNT=0`；`git diff --check 6045ddf..HEAD` 退出码 0。
- R1 测试与既有 T01—T15 回归映射见 `ACCEPTANCE-MATRIX.md`。
- GitHub 全新克隆 Commit 2（`338c5fb6f8797444c738d67e7f28a7389134e920`，包含全部实现、测试、文档与本地审计证据）在 `D:\Desktop\lizify\fresh-clone-liz-mvp-002-r1-338c5fb` 独立执行：八项门禁全部退出码 0（`npm ci`、`lint`、`typecheck`、`test` 5 文件/64 测试、`build`、`format:check`、`test:e2e` Chromium 12/12、`test:e2e:browsers` Chrome+Edge 24/24）；HEAD/父提交核对正确、初始与最终工作区干净、`git diff --check` 退出码 0、SHA256 清单 16/16 匹配；原始日志见 `test-results/fresh-clone/`。
- 最终 Commit 3（仅审计证据更新）将从 GitHub 再次全新克隆并独立执行完整八项门禁与 HEAD/父链/SHA256/工作区复核，结果与外部日志位置在最终交付回复中说明；提交自身 SHA 无法写入自身文件，因此不在本文件中循环自引。

### 2.3 未测试

- 未核验真实教材页面、教材正文、例题、课后习题与纸本页码；未新增真实题库、资源、学习活动或反应案例数据（课程集合仍为空，避免编造内容）；
- 未实现或测试完整诊断算法、真实互动实验、学习活动执行引擎、化学方程式求解器、IndexedDB 学习记录、用户账号、云同步、后端、生成式 AI、生产迁移；
- 化学科学正确性尚未由 ChatGPT 独立审核；自动化测试只验证数据结构、业务门控和契约语义，不替代科学审核；
- 未在真实第三方资源上验证许可条款适用性；`EMBED_DOMAIN_ALLOWLIST` 默认为空，尚未批准任何外部嵌入域名；
- 未执行 GitHub Actions（现有 workflow 未配置本分支 push 触发，且任务禁止修改 workflow），未伪造 CI 链接。

### 2.4 推断与假设

- 仓库当前及全部 Git 历史中不存在独立历史数据架构 v1.0 冻结文件；本次以仓库现有基线文档与 R1 任务书为依据，不把未证实字段清单声称为历史冻结契约。
- `docs/TECHNICAL-ARCHITECTURE.md` 仅规定外部 iframe 需要域名白名单，未列出具体允许域名；因此默认白名单为空，仅支持调用方传入经过审核的显式 HTTPS origin 列表进行测试与后续配置，不擅自写入虚构域名。
- 对许可权限值 `conditional` 采取保守策略：不自动允许下载/改编/托管，须人工核验具体条款后更新为 `yes` 并留下证据。
- 题目中的 `SINGLE_CHOICE` / `MULTIPLE_CHOICE` 答案引用以选项 ID 为准；其他题型专用答案结构尚未定义，当前只保留通用字段。
- Schema 主版本升级到 `2.0.0` 属于不兼容变更，因为新增必填 Resource 许可元数据、增加 ChemicalSpecies 必填系数、替换 ReactionCase 离子方程式字段并收紧校验；课程数据同步更新，校验器拒绝旧 `schemaVersion`。

### 2.5 尚未解决的问题

- 外部“历史冻结数据架构 v1.0”文件不存在，需审核者确认当前契约与预期一致；
- 教材映射仍为初稿，`SRC-TEXTBOOK-BASELINE`、`SRC-INTERNAL-TEXTBOOK-MAPPING`、`SRC-CURRICULUM-STANDARD` 保持 `PENDING`，校验器以 `SOURCE_UNVERIFIED` 告警提示；
- Resource/Question/LearningActivity/ReactionCase 课程业务数据为空，仅通过占位测试夹具验证 Schema 与校验规则；完整题库与真实反应案例属于后续任务；
- 非选择题型的结构化答案契约与复杂评分规则仍待后续任务定义；未擅自新增 `answerSpec`、`responseSpec` 等字段；
- 外部嵌入域名白名单尚未配置任何实际域名，需后续审核并显式登记；
- 最终验收权归 ChatGPT；未自行宣布 PASS 或 ACCEPTED。

## 3. 修改文件与修改理由

### 3.1 Commit 1（实现、测试与文档）相对固定父提交：11 个文件

| 路径 | 操作 | 修改理由 |
|---|---|---|
| `docs/LIZ-MVP-002-DATA-ARCHITECTURE.md` | 修改 | 更新 R1 数据架构、Schema 2.0、资源门控/嵌入白名单、Repository 不可变、ReactionCase 与版本升级策略 |
| `docs/LIZ-MVP-002-SCHEMA-CONTRACTS.md` | 修改 | 更新字段契约、许可枚举、校验代码、题目契约限制、版本升级策略与 R1 测试映射 |
| `docs/LIZ-MVP-002-CHEMISTRY-CONTENT-RULES.md` | 修改 | 更新 K1 表述澄清、资源版权科学边界、ReactionCase 计量与完整/净离子方程式规则 |
| `src/content/courses/ionic-reaction/v1/course.ts` | 修改 | 同步 `schemaVersion=2.0.0`、`contentVersion=0.1.1` |
| `src/content/courses/ionic-reaction/v1/knowledge-points.ts` | 修改 | 修正 K1“蒸馏水及其水溶液”歧义表述 |
| `src/domain/content/schemas.ts` | 修改 | 实现 v2.0 Schema、完整 SemVer/真实日期、资源许可字段、ChemicalSpecies 计量系数与 ReactionCase 新字段 |
| `src/domain/content/types.ts` | 修改 | 新增 `DeepReadonly`、权限类型与扩展访问策略/门控类型 |
| `src/domain/content/validate.ts` | 修改 | 实现版权/来源一致性门控、访问策略分离、嵌入白名单、深层冻结、题目与反应案例语义校验 |
| `src/domain/content/repository.ts` | 修改 | 实现深层不可变只读 Repository，避免冻结调用方输入 |
| `src/domain/content/content.test.ts` | 修改 | 更新既有测试夹具与版本断言，保留回归覆盖 |
| `src/domain/content/r1-contract.test.ts` | 新增 | 新增 13 个自动化测试覆盖 P1/P2 全部整改项 |

### 3.2 审计证据文件（独立提交）

`audits/liz-mvp-002-r1/**` 包含 `REPORT.md`、`COMMAND-LOG.md`、`ENVIRONMENT.md`、`ACCEPTANCE-MATRIX.md`、`SHA256SUMS.txt`、`test-results/**` 与 `test-results/fresh-clone/**`；仅审计证据文件，不修改业务实现。未修改任何禁止修改文件。

## 4. 实际测试结果、原始日志与 SHA-256

- 本地原始日志：`test-results/npm-ci.log`、`lint.log`、`typecheck.log`、`test.log`、`unit-test.json`、`build.log`、`format-check.log`、`e2e-chromium.log`、`playwright-chromium.json`、`e2e-browsers.log`、`playwright-browsers.json`、`repo-checks-commit1.log`。
- 全新克隆原始日志：`test-results/fresh-clone/` 保存 Commit 2（`338c5fb...`）的 GitHub 全新克隆八项门禁、初始/最终状态、SHA256 与空白检查日志；最终 Commit 3 的 GitHub 全新克隆复验结果与日志位置在最终交付回复中给出。
- `SHA256SUMS.txt` 由实际审计文件生成（排除自身），文本文件按 Git blob 的 LF 规范内容计算，二进制按原始字节计算；Commit 2 克隆中逐项复核为 16/16 匹配；最终版本重新生成清单并在最终克隆中复核。

## 5. 新增风险与注意事项

- Schema 主版本升级为 `2.0.0`，任何旧版 v1 数据不能直接通过新校验；后续若需兼容历史数据，必须提供显式迁移工具，不得静默兼容。
- 外部嵌入默认拒绝所有域名（白名单为空），这是保守安全策略；若后续课程需要第三方嵌入，必须先完成来源与许可审核并显式配置白名单。
- `conditional` 许可不自动允许任何下载/改编/托管使用，可能使部分实际可用资源需人工复核后才能标记为 `yes`。
- ReactionCase 的旁观离子检查基于纯文本包含关系，不实现任意化学式解析器；真实反应案例录入时仍需 ChatGPT 科学审核与人工核对。
- 自动化测试夹具中的许可/署名/反应物均为明确占位文本，不代表任何真实资源或真实化学反应。

## 6. GitHub 全新克隆复验与最终 HEAD

- **固定父提交：** `6045ddf3e570598dc67e5eab5f776a0f94f1db3a`
- **Commit 1（实现）：** `a5bf3127c40958f66d6f748668a25fa701bf29fb`，父 `6045ddf3e570598dc67e5eab5f776a0f94f1db3a`
- **Commit 2（审计证据）：** `338c5fb6f8797444c738d67e7f28a7389134e920`，父 `a5bf3127c40958f66d6f748668a25fa701bf29fb`
- **Commit 3（最终 HEAD）：** 本提交，父 `338c5fb6f8797444c738d67e7f28a7389134e920`；精确 SHA 见最终交付回复与远端分支
- **Commit 2 全新克隆：** `D:\Desktop\lizify\fresh-clone-liz-mvp-002-r1-338c5fb`，克隆自 GitHub 独立分支；八项门禁全部退出码 0；SHA256 清单 16/16 匹配；工作区干净；日志 `test-results/fresh-clone/`。
- **Commit 3 全新克隆：** 从 GitHub 独立分支最终 HEAD 再次全新克隆，独立执行八项门禁与 HEAD/父链/工作区/SHA256/空白复核；由于提交无法包含自身 SHA 的验证日志，该次核验结果与日志位于最终交付回复给出的独立目录，不通过继续提交日志制造循环自引。
- **工作区：** 最终提交后本地 Worktree 工作区干净；`main` 未修改；未合并、未部署、未创建正式发布、未启动 LIZ-MVP-003。

最终状态：READY FOR INDEPENDENT REVIEW。
