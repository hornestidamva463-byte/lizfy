# LIZ-MVP-002 Schema 契约

**状态：已实现并纳入自动化测试，待 ChatGPT 独立审核。**
**Schema 版本：`1.0.0`。课程内容版本：`0.1.0`。**

## 1. 通用字段与约束

| 类型 | 约束 |
|---|---|
| 实体 ID | 非空字符串，最长 96 字符，匹配 `^[A-Za-z0-9][A-Za-z0-9._:-]*$` |
| 纯文本 | 去除首尾空白后非空，最长 2000 字符；拒绝 `<tag>` 形式的 HTML 标签 |
| 版本号 | SemVer，如 `1.0.0`、`0.1.0` |
| 日期 | `YYYY-MM-DD` |
| URL | 仅允许 `http://` 或 `https://`，拒绝 `javascript:` 等协议 |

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
- `ActivityType`：`EXPLAIN` / `OBSERVE` / `PREDICT` / `INTERACT` / `PRACTICE` / `REFLECT` / `CHECK`
- `PathScope`：`FORMAL` / `SUPPLEMENTARY`
- `ChemicalSpeciesState`：`SOLID` / `LIQUID` / `AQUEOUS` / `MOLTEN` / `GAS`

## 3. 实体 Schema

### Course

字段：`id`、`title`、`description`、`textbook`（`edition`、`volume`、`chapter`、`section`、`sectionTitle`）、`contentVersion`、`schemaVersion`、`contentStatus`、`defaultEntryPointId`、`knowledgePointIds`、`sourceIds`。

校验要点：版本号为 SemVer；`schemaVersion` 必须等于当前契约版本 `1.0.0`；默认入口必须存在于课程知识点列表；来源引用必须存在且至少一个。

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

校验要点：知识点必须存在；至少关联一个错误标签；每个错误标签必须存在且关联题目所属知识点；来源引用完整。本阶段课程数据题库为空，Schema 与校验器由测试夹具验证。

### Resource

字段：`id`、`courseId`、`knowledgePointIds[]`、`title`、`modality`、`contentLayer`、`sourceUrl?`、`creator?`、`license`、`licenseUrl?`、`intendedUse`、`hostingMode`、`sourceStatus`、`rightsStatus`、`contentStatus`、`pedagogyStatus`、`technicalStatus`、`reviewer?`、`reviewedAt?`、`sourceIds[]`、`notes?`。

校验要点：至少关联一个存在的知识点；来源完整；五项状态独立保存。`evaluateResourceGates()` 计算五项门控结果；只有全部为 `APPROVED` 时才允许进入正式学习路径；`RIGHTS_PENDING` 明确阻止准入、下载与嵌入；`getResourceAccessPolicy()` 返回链接、下载、嵌入策略。本阶段不登记具体资源，避免编造来源、许可或审核状态。

### LearningActivity

字段：`id`、`courseId`、`knowledgePointId`、`order`、`title`、`description`、`activityType`、`pathScope`、`resourceIds[]`、`contentStatus`、`contentLayer`、`sourceIds[]`。

校验要点：知识点与资源引用必须存在；`pathScope = FORMAL` 时所有引用资源必须通过五项门控，否则产生 `RESOURCE_NOT_ELIGIBLE_FOR_FORMAL_PATH` 错误。本阶段不实现活动执行引擎，课程活动数组为空。

### ReactionCase

字段：`id`、`courseId`、`knowledgePointIds[]`、`title`、`reactants[]`、`products[]`（`name`、`formula`、`state`）、`macroscopicPhenomenon`、`microscopicExplanation`、`chemicalEquation`、`ionicEquation`、`spectatorIons[]`、`reactionConditions`、`misconceptionIds[]`、`particleModelIsSchematic`、`contentStatus`、`contentLayer`、`sourceIds[]`。

校验要点：至少关联一个知识点；错误标签存在且与案例知识点关联；粒子模型必须显式声明是否为示意模型。本阶段只建立 Schema，不录入未经科学审核的反应事实，不实现化学方程式求解器。

### CourseBundle

字段：`course`、`knowledgePoints`、`misconceptions`、`questions`、`resources`、`learningActivities`、`reactionCases`、`sourceReferences`。

## 4. 校验问题代码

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
| `QUESTION_MISCONCEPTION_MISSING` | error | 题目未关联错误标签 |
| `QUESTION_MISCONCEPTION_MISMATCH` | error | 错误标签与题目知识点不匹配 |
| `RESOURCE_KNOWLEDGE_POINT_MISSING` | error | 资源未关联知识点 |
| `RESOURCE_NOT_ELIGIBLE_FOR_FORMAL_PATH` | error | 正式学习路径引用未通过门控的资源 |
| `REACTION_CASE_KNOWLEDGE_POINT_MISSING` | error | 反应案例未关联知识点 |
| `REACTION_CASE_MISCONCEPTION_MISMATCH` | error | 反应案例错误标签与知识点无关联 |

## 5. 验收测试映射

T01—T15 均在 `src/domain/content/content.test.ts` 与 `src/features/lessons/TopicPage.test.tsx` 中有对应自动化断言；实际执行结果与原始日志记录在 `audits/liz-mvp-002/`。