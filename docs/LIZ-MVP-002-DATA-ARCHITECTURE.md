# LIZ-MVP-002 内容数据架构（v1.0 实施基线）

**状态：已实现课程骨架，待 ChatGPT 独立审核。**
**固定父提交：`75b236ce8bd2711e27ecf81946a5d322aa83628d`。**
**实施分支：`feat/liz-mvp-002-content-model-20261216`。**

本文件记录 LIZ-MVP-002 落地的内容数据架构 v1.0。本架构遵循任务书约束以及仓库既有基线文档 `docs/LEARNING-SCOPE.md`、`docs/TEXTBOOK-MAPPING.md`、`docs/RESOURCE-CATALOG-SCHEMA.md` 与 `docs/TECHNICAL-ARCHITECTURE.md`。本次只建立内容数据契约、K1—K6 课程骨架与统一读取入口，不建立诊断算法、完整题库、真实互动实验、IndexedDB 持久化或任何后端能力。

## 1. 架构目标

- 课程内容与页面组件分离，页面只通过统一 Repository 读取课程数据；
- 使用 Zod 在运行时校验内容数据，使用 TypeScript 推导类型；
- 对实体 ID 唯一性、实体间引用完整性、K1—K6 完整性与顺序、资源五项审核门控、来源与版本信息进行显式校验；
- 未完成内容保持明确的“建设中”状态，不伪装成已完成课程，不将未经审核内容标记为 `APPROVED`；
- 内容文本以纯文本契约保存，不提供 HTML 或动态脚本执行入口。

## 2. 目录与模块边界

| 路径 | 职责 |
|---|---|
| `src/domain/content/schemas.ts` | 全部 Zod Schema、枚举与版本常量 |
| `src/domain/content/types.ts` | 从 Schema 推导的 TypeScript 类型与校验结果类型 |
| `src/domain/content/validate.ts` | 运行时解析、语义校验、资源门控与来源检测 |
| `src/domain/content/repository.ts` | 课程数据统一查询 Repository |
| `src/content/courses/ionic-reaction/v1/` | 离子反应 v1 课程骨架数据 |
| `src/features/lessons/TopicPage.tsx` | 根据路由 `topicId` 读取知识点数据的统一页面模板 |
| `audits/liz-mvp-002/` | 实施、测试、全新克隆复验与 SHA-256 审计证据 |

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
  └── misconceptionIds ────────► Misconception（必须关联题目所属知识点）
LearningActivity
  ├── resourceIds ─────────────► Resource
  └── pathScope=FORMAL 时，所有资源必须通过五项审核门控
ReactionCase
  ├── misconceptionIds ────────► Misconception
  └── sourceIds ───────────────► SourceReference[]
```

所有实体都受唯一 ID 约束。`CourseBundleSchema` 将课程、六个知识点、错误标签、题目、资源、学习活动、反应案例和来源引用组织为一个严格对象，供 Repository 统一校验与查询。

## 4. 数据契约原则

1. **纯文本内容**：标题、摘要、目标、解析、来源说明等字段均为纯文本，并拒绝包含 HTML 标签的值；不定义 HTML、iframe 或脚本片段字段。
2. **内容分层**：`contentLayer` 明确区分 `TEXTBOOK_CORE`（教材正文核心）、`CURRICULUM_STANDARD`（课程标准要求）与 `EXTENSION`（拓展知识）；本阶段 K1—K6 均标记为 `TEXTBOOK_CORE`，拓展内容不进入核心骨架。
3. **内容状态**：使用 `UNDER_CONSTRUCTION`、`READY_FOR_REVIEW`、`APPROVED`。未经 ChatGPT 审核的内容不得标记为 `APPROVED`；当前课程与 K1—K6 全部为 `UNDER_CONSTRUCTION`。
4. **来源可追溯**：实体通过 `sourceIds` 引用 `SourceReference`。来源缺失、悬空引用会产生错误；来源为 `PENDING` 或 `UNVERIFIED` 时产生 `SOURCE_UNVERIFIED` 告警，能够被显式识别。
5. **版本分离**：`Course.contentVersion` 表示课程内容版本（当前 `0.1.0`），`Course.schemaVersion` 表示数据契约版本（当前 `1.0.0`），两者独立校验，互不替代。
6. **本地优先、无运行时外部依赖**：数据以仓库内 TypeScript 模块提供；除 Zod 外不新增运行时依赖，不访问网络或远程内容。

## 5. 资源五项审核门控

资源沿用 `docs/RESOURCE-CATALOG-SCHEMA.md` 的审核状态语义，在 Schema 中拆分为五项独立状态：

- `sourceStatus`：来源与版本核验；
- `rightsStatus`：许可与授权核验，包含 `RIGHTS_PENDING`；
- `contentStatus`：化学事实与模型核验；
- `pedagogyStatus`：教材、学生水平与教学价值核验；
- `technicalStatus`：浏览器、设备与可访问性技术测试。

只有五项全部为 `APPROVED` 时，资源才允许进入正式学习路径。`RIGHTS_PENDING` 必然阻止准入，并且不允许展示为可下载或可嵌入。校验器会拒绝正式学习活动引用未通过门控的资源；Repository 只通过 `listEligibleFormalPathResources()` 暴露可准入资源。版权未确认资源最多保留来源链接，不下载、不镜像、不打包。

## 6. 校验与 Repository

校验流程：

1. `CourseBundleSchema.safeParse()` 执行运行时结构与字段约束校验；
2. `validateCourseBundle()` 执行全实体 ID 唯一性、课程归属一致性、引用完整性、K1—K6 完整性与顺序、题目—错误标签关联、反应案例引用、正式路径资源门控、版本兼容与来源核验状态检查；
3. `parseCourseBundle()` / `assertValidCourseBundle()` 在数据非法时抛出带有问题列表的 `ContentValidationError`；
4. `createCourseRepository()` 只接受通过校验的课程数据，默认导出基于仓库内 `ionic-reaction/v1` 数据构建的统一 `courseRepository`。

Repository 提供课程、按序知识点、按路由标识查询知识点、错误标签、题目、资源、可准入资源、学习活动、反应案例、来源引用与校验结果查询。路由查询不区分 `k1` / `K1` 大小写，但不会对未知 `topicId` 回退到其他知识点。

## 7. 页面绑定

`TopicPage` 保持既有 `/learn/:topicId` 路由不变，通过 `courseRepository.getKnowledgePoint(topicId)` 读取知识点：

- K1—K6 共用同一模板，动态展示知识点标题、概览、学习目标与内容状态“建设中”；
- 未完成内容明确提示仅提供课程骨架与数据契约；
- 无效 `topicId` 显示安全错误状态，不显示任何 K1—K6 内容，不静默回退；
- 路由参数与课程文本均以 React 文本节点渲染，不使用 HTML 注入或动态脚本执行。

## 8. 本阶段边界

本阶段已落地课程骨架与数据契约。以下内容尚未实施：完整题库、学习活动执行引擎、反应案例业务数据与化学方程式求解、诊断算法、真实互动实验、IndexedDB 学习记录、用户账号、云同步、生成式 AI、后端服务、生产迁移、合并与部署。