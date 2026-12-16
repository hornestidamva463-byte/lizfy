# LIZ-MVP-002 Schema 契约（R1 对齐版）

**状态：已实现并纳入自动化测试，待 ChatGPT 独立审核。**
**Schema 版本：`2.0.0`。课程内容版本：`0.1.1`。**

## 1. 通用字段与约束

| 类型 | 约束 |
|---|---|
| 实体 ID | 非空字符串，最长 96 字符，匹配 `^[A-Za-z0-9][A-Za-z0-9._:-]*$` |
| 纯文本 | 去除首尾空白后非空，最长 2000 字符；拒绝 `<tag>` 形式的 HTML 标签 |
| 版本号 | 完整 SemVer 2.0.0，`MAJOR.MINOR.PATCH[-PRERELEASE][+BUILD]`，拒绝前导零等非法格式 |
| 日期 | `YYYY-MM-DD`，且必须是真实存在的日历日期（如拒绝 `2026-02-29`、`2026-04-31`） |
| URL | 仅允许 `http://` 或 `https://`，拒绝 `javascript:` 等协议；外部嵌入另需 HTTPS 域名白名单 |

所有对象 Schema 使用严格模式（`.strict()`），未知字段会导致校验失败。

## 2. 枚举

- `ContentStatus`：`UNDER_CONSTRUCTION` / `READY_FOR_REVIEW` / `APPROVED`
- `ContentLayer`：`TEXTBOOK_CORE` / `CURRICULUM_STANDARD` / `EXTENSION`
- `SourceType`：`TEXTBOOK` / `CURRICULUM_STANDARD` / `INTERNAL_BASELINE` / `EXTENSION`
- `SourceVerificationStatus`：`VERIFIED` / `PENDING` / `UNVERIFIED`
- `QuestionType`：`SINGLE_CHOICE` / `MULTIPLE_CHOICE` / `TRUE_FALSE` / `EQUATION_INPUT` / `SHORT_ANSWER` / `ORDERING` / `MATCHING`
- `Difficulty`：`BASIC` / `INTERMEDIATE` / `ADVANCED`
- `ResourceModality`：`video` / `audio` / `image` / `animation` / `simulation` / `interactive` / `3d` / `text` / `data` / `other`
- `ResourceIntendedUse`：`link` / `embed` / `download` / `adapt` / `host`
- `ResourceHostingMode`：`external-link` / `embed` / `local` / `third-party-host` / `unknown`
- `ResourceGateStatus`：`APPROVED` / `PENDING` / `REJECTED` / `UNVERIFIED`
- `ResourceRightsStatus`：`APPROVED` / `RIGHTS_PENDING` / `REJECTED` / `UNVERIFIED`
- `PermissionStatus`：`yes` / `no` / `conditional` / `unknown`
- `ActivityType`：`EXPLAIN` / `OBSERVE` / `PREDICT` / `INTERACT` / `PRACTICE` / `REFLECT` / `CHECK`
- `PathScope`：`FORMAL` / `SUPPLEMENTARY`
- `ChemicalSpeciesState`：`SOLID` / `LIQUID` / `AQUEOUS` / `MOLTEN` / `GAS`

## 3. 实体 Schema

### Course

字段：`id`、`title`、`description`、`textbook`（`edition`、`volume`、`chapter`、`section`、`sectionTitle`）、`contentVersion`、`schemaVersion`、`contentStatus`、`defaultEntryPointId`、`knowledgePointIds`、`sourceIds`。

校验要点：版本号为完整 SemVer；`schemaVersion` 必须等于当前契约版本 `2.0.0`；默认入口必须存在于课程知识点列表；来源引用必须存在且至少一个。

### SourceReference

字段：`id`、`title`、`sourceType`、`citation`、`locator?`、`url?`、`versionLabel`、`verificationStatus`、`notes?`。

校验要点：来源类型与核验状态使用枚举；缺失来源或悬空引用产生错误；`PENDING` / `UNVERIFIED` 来源产生 `SOURCE_UNVERIFIED` 告警。本阶段不写入未经核验的教材页码。

### KnowledgePoint

字段：`id`、`courseId`、`order`、`title`、`summary`、`objectives[]`、`contentStatus`、`contentLayer`、`sourceIds[]`。

校验要点：至少一个学习目标和来源；课程归属一致；K1—K6 必须完整且按 `K1 → K6` 对应 `order = 1..6`；`course.knowledgePointIds` 必须严格按该顺序排列。

### Misconception

字段：`id`、`courseId`、`label`、`remediationHint`、`relatedKnowledgePointIds[]`、`sourceIds[]`。

校验要点：至少关联一个存在的知识点；至少一个来源。

### Question

字段：`id`、`courseId`、`knowledgePointId`、`type`、`difficulty`、`stem`、`options[]`（`id`、`text`）、`correctAnswer`（文本或文本数组）、`explanation`、`misconceptionIds[]`、`scoringRule`（`mode`、`maxScore`）、`contentStatus`、`contentLayer`、`sourceIds[]`。

校验要点：

- 知识点必须存在；至少关联一个错误标签；每个错误标签必须存在且关联题目所属知识点；来源引用完整。
- 所有题目的选项 ID 必须唯一，否则报告 `QUESTION_OPTION_DUPLICATE_ID`。
- `SINGLE_CHOICE` 与 `MULTIPLE_CHOICE` 至少需要两个选项（`QUESTION_OPTIONS_INSUFFICIENT`）；`SINGLE_CHOICE` 的 `correctAnswer` 必须是字符串且引用真实选项 ID；`MULTIPLE_CHOICE` 必须是非空、无重复且全部引用真实选项 ID 的数组；违反时报告 `QUESTION_CORRECT_ANSWER_INVALID`。
- 契约限制：`TRUE_FALSE`、`EQUATION_INPUT`、`SHORT_ANSWER`、`ORDERING`、`MATCHING` 的专用答案结构与评分规则尚未定义，当前仅保留通用 `correctAnswer` 与 `scoringRule` 字段，不进行选项引用校验，也不编造复杂评分规则。这些题型在后续任务定义答案契约前不得视为完整可用题库能力。
- 本阶段课程数据题库为空，Schema 与校验器由测试夹具验证。

### Resource

字段：`id`、`courseId`、`knowledgePointIds[]`、`title`、`modality`、`contentLayer`、`sourceUrl?`、`creator?`、`publicationOrVersion?`、`license`、`licenseUrl?`、`attribution`、`adaptationAllowed`、`redistributionAllowed`、`commercialUseAllowed`、`intendedUse`、`hostingMode`、`format?`、`language?`、`accessibility?`、`discoveredAt?`、`lastCheckedAt?`、`sourceStatus`、`rightsStatus`、`contentStatus`、`pedagogyStatus`、`technicalStatus`、`reviewer?`、`reviewedAt?`、`sourceIds[]`、`evidencePath?`、`notes?`。

对照 `docs/RESOURCE-CATALOG-SCHEMA.md` 的映射：`attribution` 对应署名文本；`adaptationAllowed`、`redistributionAllowed`、`commercialUseAllowed` 分别对应改编、再分发、商业使用许可，取值 `yes/no/conditional/unknown`；`intendedUse` 对应拟采用方式；`hostingMode` 对应托管方式；其余原有字段继续映射许可证、审核状态、审核人和证据路径。`final_status` 不单独存储，避免与五项门控和访问策略产生不一致。

校验要点：

- 至少关联一个存在的知识点；来源完整；五项状态独立保存。
- 许可证为“未明确”或 `unknown` 时禁止 `rightsStatus=APPROVED`（`RESOURCE_LICENSE_UNCLEAR_FOR_RIGHTS_APPROVAL`）；`rightsStatus=APPROVED` 时署名、改编/再分发/商业使用许可不得为不完整或 `unknown`（`RESOURCE_RIGHTS_DATA_INCOMPLETE`）。
- 资源 `sourceStatus` 必须与引用 `SourceReference` 的核验状态一致：`APPROVED` 要求全部引用来源 `VERIFIED`；非 `APPROVED` 不得引用全部为 `VERIFIED` 的来源（`RESOURCE_SOURCE_STATUS_MISMATCH`）。
- `discoveredAt` 与 `lastCheckedAt` 同时存在时，`lastCheckedAt` 不得早于 `discoveredAt`（`RESOURCE_DATE_ORDER_INVALID`）。
- `evaluateResourceGates()` 计算五项门控结果并校验权利元数据完整性；只有全部通过时才允许进入正式学习路径。`getResourceAccessPolicy()` 分别返回 `allowExternalLink`、`allowEmbed`、`allowDownload`、`allowAdapt`、`allowHost`、`allowCommercialUse`：
  - 来源或权利为 `REJECTED` 时禁止外链；
  - `sourceStatus=REJECTED` 时禁止外链、下载、嵌入、改编和托管；
  - `RIGHTS_PENDING` 时禁止正式路径、下载、嵌入、改编和托管，仅允许保留原始来源链接；
  - 下载要求 `intendedUse=download` 且 `redistributionAllowed=yes`；
  - 改编要求 `intendedUse=adapt` 且 `adaptationAllowed=yes`；
  - 托管要求 `intendedUse=host`、`hostingMode=local` 且 `redistributionAllowed=yes`；
  - 嵌入要求 `intendedUse=embed`；本地资源允许本地嵌入；外部资源必须为 `hostingMode=embed` 或 `third-party-host`，且 HTTPS `sourceUrl` 匹配显式域名白名单；默认白名单为空；
  - 商业使用要求 `commercialUseAllowed=yes`；
  - `conditional` 与 `unknown` 不自动允许。
- 本阶段不登记具体资源，避免编造来源、许可或审核状态。

### LearningActivity

字段：`id`、`courseId`、`knowledgePointId`、`order`、`title`、`description`、`activityType`、`pathScope`、`resourceIds[]`、`contentStatus`、`contentLayer`、`sourceIds[]`。

校验要点：知识点与资源引用必须存在；`pathScope = FORMAL` 时所有引用资源必须通过五项门控，否则产生 `RESOURCE_NOT_ELIGIBLE_FOR_FORMAL_PATH` 错误。本阶段不实现活动执行引擎，课程活动数组为空。

### ChemicalSpecies

字段：`name`、`formula`、`state`、`stoichiometricCoefficient`。

校验要点：`state` 使用枚举；`stoichiometricCoefficient` 必须是正整数，用于表达反应物/生成物的结构化计量关系。

### ReactionCase

字段：`id`、`courseId`、`knowledgePointIds[]`、`title`、`reactants[]`、`products[]`、`predictionOptions[]`、`macroscopicPhenomenon`、`microscopicExplanation`、`chemicalEquation`、`completeIonicEquation`、`netIonicEquation`、`spectatorIons[]`、`reactionConditions`、`misconceptionIds[]`、`particleModelIsSchematic`、`contentStatus`、`contentLayer`、`sourceIds[]`。

字段语义：

- `reactants[]` / `products[]` 的元素为 `ChemicalSpecies`，包含状态与化学计量系数；
- `chemicalEquation` 是完整化学方程式；
- `completeIonicEquation` 是完整离子方程式（保留旁观离子），不再使用含义模糊的旧字段 `ionicEquation`；
- `netIonicEquation` 是净离子方程式（删除旁观离子）；
- `spectatorIons[]` 列出旁观离子；
- `microscopicExplanation` 说明微观粒子变化；`reactionConditions` 记录反应条件；`predictionOptions[]` 记录预测选项；`particleModelIsSchematic` 显式声明粒子模型是否为示意模型。

校验要点：至少关联一个知识点；错误标签存在且与案例知识点关联；粒子模型必须显式声明是否为示意模型；存在旁观离子时，完整离子方程式必须包含全部旁观离子（`REACTION_SPECTATOR_ION_MISMATCH`），净离子方程式不得包含旁观离子（`REACTION_NET_IONIC_CONTAINS_SPECTATOR`），且完整与净离子方程式不得相同（`REACTION_EQUATIONS_NOT_DISTINGUISHED`）。本阶段只建立 Schema，不录入未经科学审核的反应事实，不实现化学方程式求解器。

### CourseBundle

字段：`course`、`knowledgePoints`、`misconceptions`、`questions`、`resources`、`learningActivities`、`reactionCases`、`sourceReferences`。

## 4. 版本升级策略

R1 对 Resource 增加必填元数据字段（署名与三项许可）、对 ChemicalSpecies 增加必填计量系数、对 ReactionCase 以 `completeIonicEquation` / `netIonicEquation` 替代旧 `ionicEquation` 并增加 `predictionOptions`，同时收紧 SemVer、日期和题目答案校验。这些变化会使旧版数据不再通过新契约，属于不兼容变更，因此：

- `CONTENT_SCHEMA_VERSION` 从 `1.0.0` 升级为 `2.0.0`；
- `ionic-reaction` 课程数据的 `schemaVersion` 同步为 `2.0.0`；
- 课程内容版本因 K1 目标表述澄清从 `0.1.0` 升级为 `0.1.1`，与 Schema 版本独立；
- 校验器拒绝 `schemaVersion` 不等于 `2.0.0` 的课程数据（`SCHEMA_VERSION_UNSUPPORTED`）；
- 不提供静默迁移或静默字段兼容；若未来出现旧版数据，必须通过显式迁移工具或新任务处理。

## 5. 校验问题代码

| 代码 | 级别 | 含义 |
|---|---|---|
| `SCHEMA_INVALID` | error | Zod 结构或字段约束失败 |
| `DUPLICATE_ID` | error | 全实体 ID 重复（同集合或跨集合） |
| `COURSE_MISMATCH` | error | 实体 `courseId` 与课程不一致 |
| `REFERENCE_NOT_FOUND` | error | 引用的实体或来源不存在 |
| `SOURCE_MISSING` | error | 实体缺少来源引用 |
| `SOURCE_UNVERIFIED` | warning | 来源为 `PENDING` 或 `UNVERIFIED` |
| `KNOWLEDGE_POINT_MISSING` | error | 缺少 K1—K6 中的知识点 |
| `KNOWLEDGE_POINT_UNEXPECTED` | error | 存在 K1—K6 之外的知识点 |
| `KNOWLEDGE_POINT_ORDER_INVALID` | error | 知识点顺序、顺序号或课程顺序列表错误 |
| `DEFAULT_ENTRY_POINT_INVALID` | error | 默认入口不在课程知识点列表 |
| `SCHEMA_VERSION_UNSUPPORTED` | error | 课程 Schema 版本与当前契约不一致 |
| `QUESTION_OPTION_DUPLICATE_ID` | error | 同一题目选项 ID 重复 |
| `QUESTION_OPTIONS_INSUFFICIENT` | error | 单选题或多选题少于两个选项 |
| `QUESTION_CORRECT_ANSWER_INVALID` | error | 单选题或多选题正确答案未引用真实选项或结构不合契约 |
| `QUESTION_MISCONCEPTION_MISSING` | error | 题目未关联错误标签 |
| `QUESTION_MISCONCEPTION_MISMATCH` | error | 错误标签与题目知识点不匹配 |
| `RESOURCE_KNOWLEDGE_POINT_MISSING` | error | 资源未关联知识点 |
| `RESOURCE_SOURCE_STATUS_MISMATCH` | error | 资源来源状态与引用的 SourceReference 核验状态矛盾 |
| `RESOURCE_LICENSE_UNCLEAR_FOR_RIGHTS_APPROVAL` | error | 许可证未明确却标记 rightsStatus=APPROVED |
| `RESOURCE_RIGHTS_DATA_INCOMPLETE` | error | rightsStatus=APPROVED 但署名或许可权限字段不完整 |
| `RESOURCE_DATE_ORDER_INVALID` | error | 资源核验日期早于发现日期 |
| `RESOURCE_NOT_ELIGIBLE_FOR_FORMAL_PATH` | error | 正式学习路径引用未通过门控的资源 |
| `REACTION_CASE_KNOWLEDGE_POINT_MISSING` | error | 反应案例未关联知识点 |
| `REACTION_CASE_MISCONCEPTION_MISMATCH` | error | 反应案例错误标签与知识点无关联 |
| `REACTION_SPECTATOR_ION_MISMATCH` | error | 完整离子方程式未包含全部旁观离子 |
| `REACTION_NET_IONIC_CONTAINS_SPECTATOR` | error | 净离子方程式包含旁观离子 |
| `REACTION_EQUATIONS_NOT_DISTINGUISHED` | error | 存在旁观离子时完整离子方程式与净离子方程式相同 |

## 6. Repository 只读契约

- `createCourseRepository()` / `parseCourseBundle()` 先克隆解析结果再递归 `Object.freeze`，不冻结调用方原始输入。
- 所有公开查询返回 `DeepReadonly<T>` 类型，运行时对象、嵌套数组与属性均被冻结；筛选查询每次返回的新数组也会被冻结。
- 校验结果 `ValidationResult` 及其 `issues`、`errors`、`warnings` 数组与问题对象同样被深层冻结。

## 7. 验收测试映射（R1）

除既有 T01—T15 外，`src/domain/content/r1-contract.test.ts` 增加 13 个 R1 自动化测试，覆盖 P1-01 资源许可/来源/权限/嵌入白名单、P1-02 Repository 深层不可变与输入不冻结、P1-03 ReactionCase 计量与完整/净离子方程式、P2 SemVer/真实日期、题目选项与答案引用、K1 表述澄清。实际执行结果与原始日志记录在 `audits/liz-mvp-002-r1/`。