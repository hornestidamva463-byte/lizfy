# LIZ-MVP-002 内容数据架构（R1.1 对齐版）

**状态：已完成 LIZ-MVP-002-R1.1 数据契约与资源门控加固，待 ChatGPT 独立审核。**
**固定父提交：`f90cac097dbeb10da2606297290433820a3b10ac`（LIZ-MVP-002-R1 最终提交）。**
**实施分支：`fix/liz-mvp-002-r1.1-gate-hardening-20261216`。**
**Schema 版本：`3.0.0`。课程内容版本：`0.1.1`。**

本文件记录 LIZ-MVP-002 落地并经过 R1/R1.1 对齐的内容数据架构。实现遵循任务书约束以及仓库既有基线文档 `docs/LEARNING-SCOPE.md`、`docs/TEXTBOOK-MAPPING.md`、`docs/RESOURCE-CATALOG-SCHEMA.md` 与 `docs/TECHNICAL-ARCHITECTURE.md`。本次只修正内容数据契约、资源版权与授权门控、许可证状态一致性、资源使用权限与正式学习路径资格的一致性、Repository 不可变性保持、ReactionCase 化学数据表达与旁观离子计量一致性、题目/版本/日期语义校验和 K1 表述，不新增实际题库、教材页码、未经核验的化学反应案例或第三方资源，也不建立诊断算法、真实互动实验、IndexedDB 持久化或任何后端能力。

## 0. 与历史基线的关系

仓库当前及全部 Git 历史中不存在独立命名的“LIZ-MVP-002 内容数据架构设计基线 v1.0”冻结文件。本文件记录的是仓库中真实落地并被自动化测试覆盖的数据契约，不把未经证实的字段清单声称为历史冻结契约。R1 未擅自加入 `scopeLevel`、`mappingStatus`、`responseSpec`、`answerSpec`、`componentKey`、`entityVersion` 等现有文件或明确需求不支持的字段。

## 1. 架构目标

- 课程内容与页面组件分离，页面只通过统一 Repository 读取课程数据；
- 使用 Zod 在运行时校验内容数据，使用 TypeScript 推导类型和只读查询类型；
- 对实体 ID 唯一性、实体间引用完整性、K1—K6 完整性与顺序、资源版权与五项审核门控、来源与版本信息进行显式校验；
- Repository 对解析后的课程数据做可靠深层不可变保护，不冻结调用方传入的原始对象；
- 未完成内容保持明确的“建设中”状态，不伪装成已完成课程，不将未经审核内容标记为 `APPROVED`；
- 内容文本以纯文本契约保存，不提供 HTML 或动态脚本执行入口。

## 2. 目录与模块边界

| 路径 | 职责 |
|---|---|
| `src/domain/content/schemas.ts` | 全部 Zod Schema、枚举、SemVer/日期约束与版本常量 |
| `src/domain/content/types.ts` | 从 Schema 推导的 TypeScript 类型、`DeepReadonly`、校验与门控结果类型 |
| `src/domain/content/validate.ts` | 运行时解析、深层冻结、语义校验、资源门控/访问策略与来源检测 |
| `src/domain/content/repository.ts` | 课程数据统一只读查询 Repository |
| `src/content/courses/ionic-reaction/v1/` | 离子反应 v1 课程骨架数据（Schema 版本 3.0.0） |
| `src/features/lessons/TopicPage.tsx` | 根据路由 `topicId` 读取知识点数据的统一页面模板（R1/R1.1 未修改） |
| `audits/liz-mvp-002-r1/` | R1 实施、测试、最终全新克隆复验与 SHA-256 审计证据（历史证据，未修改） |
| `audits/liz-mvp-002-r1.1/` | R1.1 实施、测试、最终全新克隆复验与 SHA-256 审计证据 |

## 3. 核心实体与关系

```text
Course (ionic-reaction)
  ├── knowledgePointIds: K1 → K2 → K3 → K4 → K5 → K6
  ├── sourceIds ───────────────► SourceReference[]
  │
KnowledgePoint (K1—K6)
  ├── courseId ────────────────► Course
  └── sourceIds ───────────────► SourceReference[]
  │
  ├── relatedKnowledgePointIds ◄── Misconception
  ├── knowledgePointId ◄────────── Question
  ├── knowledgePointId ◄────────── LearningActivity
  ├── knowledgePointIds ◄───────── Resource
  └── knowledgePointIds ◄───────── ReactionCase
  │
Question
  ├── options[].id ◄──────────── SINGLE_CHOICE / MULTIPLE_CHOICE correctAnswer
  └── misconceptionIds ────────► Misconception（必须关联题目所属知识点）
Resource
  ├── sourceIds ───────────────► SourceReference[]（审核状态必须一致）
  ├── 五项审核状态 + 许可证状态一致性 + 声明用途许可 ──► 正式学习路径资格
  └── 署名/改编/再分发/商业使用许可字段
LearningActivity
  ├── resourceIds ─────────────► Resource
  └── pathScope=FORMAL 时，所有资源必须通过准入门控且声明用途已获许可
ReactionCase
  ├── reactants/products ──────► ChemicalSpecies（含状态与计量系数）
  ├── predictionOptions / 完整化学方程式 / 完整离子方程式 / 净离子方程式
  ├── spectatorIons ───────────► SpectatorIon（含两侧计量系数，必须两侧一致）
  ├── 反应条件 / 微观粒子变化说明
  ├── misconceptionIds ────────► Misconception
  └── sourceIds ───────────────► SourceReference[]
```

所有实体都受唯一 ID 约束。`CourseBundleSchema` 将课程、六个知识点、错误标签、题目、资源、学习活动、反应案例和来源引用组织为一个严格对象，供 Repository 统一校验与查询。

## 4. 数据契约原则

1. **纯文本内容**：标题、摘要、目标、解析、来源说明等字段均为纯文本，并拒绝包含 HTML 标签的值；不定义 HTML、iframe 或脚本片段字段。
2. **内容分层**：`contentLayer` 明确区分 `TEXTBOOK_CORE`（教材正文核心）、`CURRICULUM_STANDARD`（课程标准要求）与 `EXTENSION`（拓展知识）；本阶段 K1—K6 均标记为 `TEXTBOOK_CORE`，拓展内容不进入核心骨架。
3. **内容状态**：使用 `UNDER_CONSTRUCTION`、`READY_FOR_REVIEW`、`APPROVED`。未经 ChatGPT 审核的内容不得标记为 `APPROVED`；当前课程与 K1—K6 全部为 `UNDER_CONSTRUCTION`。
4. **来源可追溯且状态一致**：实体通过 `sourceIds` 引用 `SourceReference`。来源缺失、悬空引用会产生错误；来源为 `PENDING` 或 `UNVERIFIED` 时产生 `SOURCE_UNVERIFIED` 告警。资源的 `sourceStatus` 必须与所引用来源的核验状态一致：`APPROVED` 要求全部引用来源为 `VERIFIED`，非 `APPROVED` 不得引用全部为 `VERIFIED` 的来源。
5. **版本分离与升级策略**：`Course.contentVersion` 表示课程内容版本（当前 `0.1.1`），`Course.schemaVersion` 表示数据契约版本（当前 `3.0.0`）。R1 对 Resource 与 ReactionCase 增加必填字段并收紧语义校验，属于不兼容契约变更，Schema 主版本从 `1.0.0` 显式升级到 `2.0.0`；R1.1 将 `ReactionCase.spectatorIons` 从纯文本数组替换为结构化 `SpectatorIon` 对象数组并新增必填计量系数字段，同样属于不兼容契约变更，因此 Schema 主版本从 `2.0.0` 显式升级到 `3.0.0`，课程数据同步更新；课程内容文本未变化，`contentVersion` 保持 `0.1.1`。校验器拒绝不匹配的 `schemaVersion`，不存在静默迁移或静默变更契约。
6. **本地优先、无运行时外部依赖**：数据以仓库内 TypeScript 模块提供；除既有 Zod 外不新增依赖，不访问网络或远程内容。
7. **未支持字段**：Schema 使用 `.strict()`，未知字段会导致解析失败；不加入无现有文件或明确需求支持的字段。

## 5. 资源版权、授权与五项审核门控

资源 Schema 对照 `docs/RESOURCE-CATALOG-SCHEMA.md` 显式映射关键字段：

- 许可与署名：`license`、`licenseUrl?`、`attribution`、`creator?`、`publicationOrVersion?`；
- 权利许可状态：`adaptationAllowed`、`redistributionAllowed`、`commercialUseAllowed`，取值均为 `yes` / `no` / `conditional` / `unknown`；
- 使用与托管：`intendedUse`（`link` / `embed` / `download` / `adapt` / `host`）、`hostingMode`（`external-link` / `embed` / `local` / `third-party-host` / `unknown`）；
- 审核追踪：`sourceStatus`、`rightsStatus`、`contentStatus`、`pedagogyStatus`、`technicalStatus`、`reviewer?`、`reviewedAt?`、`sourceIds`、`evidencePath?`、`notes?`、`discoveredAt?`、`lastCheckedAt?` 等。

审核与门控规则：

1. 只有五项审核状态全部为 `APPROVED`、许可证状态一致、权利元数据完整，且资源声明用途（`intendedUse`）对应的许可条件成立时，资源才允许进入正式学习路径。`evaluateResourceGates()` 同时暴露 `licenseStatusConsistent` 与 `intendedUsePermissionAllowed`，`eligibleForFormalPath` 与 `getResourceAccessPolicy()` 的正式使用权限严格一致。
2. 许可证状态必须一致：`license` 为“未明确”或 `unknown`（含大小写与首尾空白差异）时，`rightsStatus` 必须严格为 `RIGHTS_PENDING`，其他任何状态（`APPROVED`、`REJECTED`、`UNVERIFIED`）均报告 `RESOURCE_LICENSE_RIGHTS_STATUS_MISMATCH`；其中 `rightsStatus=APPROVED` 仍同时报告 `RESOURCE_LICENSE_UNCLEAR_FOR_RIGHTS_APPROVAL`，并因权利数据不完整报告 `RESOURCE_RIGHTS_DATA_INCOMPLETE`。门控对此类不一致资源标记 `licenseStatus:INCONSISTENT`，正式权限与来源链接均拒绝。
3. `sourceStatus=REJECTED` 或 `rightsStatus=REJECTED` 时，禁止外链、下载、嵌入、改编、托管与商业使用（全部正式使用权限为 `false`），并且不能进入正式学习路径；`sourceStatus=REJECTED` 时来源参考链接（`allowSourceLink`）也拒绝。
4. `rightsStatus=RIGHTS_PENDING` 时，禁止进入正式学习路径以及外链、下载、嵌入、改编、托管和商业使用；按技术架构仅可通过独立的 `allowSourceLink` 保留原始来源链接（前提是存在 `sourceUrl`、来源和权利均非 `REJECTED`、许可证状态一致；若声称 `rightsStatus=APPROVED` 却权利数据不完整也不保留来源链接）。`allowSourceLink` 是来源参考能力，不属于正式使用权限。
5. 资源引用的 `SourceReference` 状态必须与资源的 `sourceStatus` 一致，否则报告 `RESOURCE_SOURCE_STATUS_MISMATCH`。
6. 外链、嵌入、下载、改编和托管使用彼此独立的许可条件，且所有正式使用权限均要求资源已通过正式学习路径资格（包含声明用途许可）：
   - 外链：`intendedUse=link` 且 `sourceUrl` 存在；
   - 下载：`intendedUse=download` 且 `redistributionAllowed=yes`；
   - 改编：`intendedUse=adapt` 且 `adaptationAllowed=yes`；
   - 托管：`intendedUse=host`、`hostingMode=local` 且 `redistributionAllowed=yes`；
   - 嵌入：`intendedUse=embed`；本地资源（`hostingMode=local`）因涉及本地复制与托管，必须同时满足 `redistributionAllowed=yes` 才允许嵌入；外部资源仅允许 `hostingMode=embed`/`third-party-host` 且 `sourceUrl` 为 HTTPS 并匹配显式域名白名单；
   - 商业使用：正式路径资格通过且 `commercialUseAllowed=yes`。
   声明用途未获许可时，正式学习路径资格为 `false`，并在失败门控中记录 `usePermission:<intendedUse>:DENIED`；`conditional` 和 `unknown` 采取保守策略，不自动允许，需要人工核验条款后再更新为 `yes` 并留下证据。
7. 外部嵌入域名白名单定义在 `EMBED_DOMAIN_ALLOWLIST`。现有技术架构文档只规定必须使用域名白名单，未列出任何已批准域名，因此默认白名单为空数组：仅凭 HTTPS URL 不能允许外部嵌入，也不能让外部嵌入资源取得默认正式学习路径资格；只有审核后显式配置具体 HTTPS origin 才允许。

校验器拒绝正式学习活动引用未通过准入与声明用途许可的资源；Repository 只通过 `listEligibleFormalPathResources()` 暴露可准入资源。版权未确认资源最多保留来源链接，不下载、不镜像、不打包。

## 6. ReactionCase 化学数据表达

对照 `docs/TECHNICAL-ARCHITECTURE.md` 第 5.1 节，ReactionCase 使用结构化字段：

- `reactants[]` / `products[]`：每个 `ChemicalSpecies` 包含 `name`、`formula`、`state`（`SOLID` / `LIQUID` / `AQUEOUS` / `MOLTEN` / `GAS`）以及正整数 `stoichiometricCoefficient`；
- `predictionOptions[]`、`macroscopicPhenomenon`、`microscopicExplanation`（承载微观粒子变化说明）；
- `chemicalEquation`：完整化学方程式；
- `completeIonicEquation`：完整离子方程式，保留旁观离子；
- `netIonicEquation`：净离子方程式，删除旁观离子；
- `spectatorIons[]`：每个 `SpectatorIon` 包含 `formula`、正整数 `reactantSideCoefficient` 与 `productSideCoefficient`，显式记录旁观离子在反应物侧与生成物侧的计量系数；
- `reactionConditions`、`knowledgePointIds`、`misconceptionIds`、`particleModelIsSchematic`。

校验器通过 `equationParser.ts` 对 `completeIonicEquation` 与 `netIonicEquation` 进行结构化解析（按反应连接符拆分反应物侧与生成物侧、保护离子电荷符号 `+`、提取各化学物种及正整数计量系数并累加同侧重复物种；无法解析时报 `REACTION_EQUATION_FORMAT_INVALID`）。存在旁观离子时，校验器基于精确物种全等比较检查：旁观离子不得重复声明（`REACTION_SPECTATOR_ION_DUPLICATE`）；声明的两侧计量系数必须一致，且与完整离子方程式两侧实际解析出的计量系数完全一致（`REACTION_SPECTATOR_ION_COEFFICIENT_MISMATCH`）；完整离子方程式必须包含全部旁观离子（`REACTION_SPECTATOR_ION_MISMATCH`）且在反应物侧与生成物侧同时出现（`REACTION_SPECTATOR_ION_BOTH_SIDES_MISSING`）；净离子方程式两侧均不得包含旁观离子（`REACTION_NET_IONIC_CONTAINS_SPECTATOR`）；完整与净离子方程式不得相同（`REACTION_EQUATIONS_NOT_DISTINGUISHED`）。本阶段不实现通用化学方程式自动配平/求解器，`reactionCases` 仍为空数组，不编造实际反应案例、实验事实或化学结论。

## 7. 校验、深层不可变与 Repository

校验流程：

1. `CourseBundleSchema.safeParse()` 执行运行时结构与字段约束校验；
2. `validateCourseBundle()` 执行全实体 ID 唯一性、课程归属一致性、引用完整性、K1—K6 完整性与顺序、题目选项与答案引用、题目—错误标签关联、资源版权/许可/来源一致性与正式路径门控、反应案例引用与离子方程式语义、版本兼容与来源核验状态检查；
3. `parseCourseBundle()` / `assertValidCourseBundle()` 在数据非法时抛出带有问题列表的 `ContentValidationError`；成功时先克隆解析结果再递归 `Object.freeze`，不冻结调用方传入的原始对象；
4. `createCourseRepository()` 只接受通过校验的课程数据，冻结校验结果、排序后的知识点数组以及每次筛选返回的新数组；默认导出基于仓库内 `ionic-reaction/v1` 数据构建的统一 `courseRepository`。

Repository 所有公开查询返回 `DeepReadonly` 类型；返回对象、嵌套数组和对象属性均被运行时冻结，调用方无法修改。路由查询不区分 `k1` / `K1` 大小写，但不会对未知 `topicId` 回退到其他知识点。

## 8. 页面绑定

`TopicPage` 保持既有 `/learn/:topicId` 路由与统一模板不变，通过 `courseRepository.getKnowledgePoint(topicId)` 读取知识点：

- K1—K6 共用同一模板，动态展示知识点标题、概览、学习目标与内容状态“建设中”；
- 未完成内容明确提示仅提供课程骨架与数据契约；
- 无效 `topicId` 显示安全错误状态，不显示任何 K1—K6 内容，不静默回退；
- 路由参数与课程文本均以 React 文本节点渲染，不使用 HTML 注入或动态脚本执行。

## 9. 本阶段边界与增强建议

本阶段只完成课程骨架、数据契约、资源门控加固与测试。以下内容尚未实施：完整题库、学习活动执行引擎、真实反应案例业务数据与化学方程式求解、诊断算法、真实互动实验、IndexedDB 学习记录、用户账号、云同步、生成式 AI、后端服务、生产迁移、合并与部署。

可能的后续架构增强（本阶段未实施，仅为建议）：若未来需要按题型使用不同的结构化答案契约、细粒度资源审核证据索引、外部嵌入域名配置入口或版本迁移工具，应在独立任务中提出，说明必要性与兼容性，并通过 Schema 主版本升级与迁移测试落实；不得在本阶段擅自加入未经支持的字段。