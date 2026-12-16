# LIZ-MVP-002 内容数据模型与课程骨架任务记录

**任务编号：LIZ-MVP-002**
**任务名称：内容数据模型与课程骨架**
**状态：READY FOR INDEPENDENT REVIEW**
**固定父提交：`75b236ce8bd2711e27ecf81946a5d322aa83628d`**
**实施分支：`feat/liz-mvp-002-content-model-20261216`**
**执行 Agent：Doubao；独立审核与最终验收：ChatGPT。**

## 1. 范围

本任务在固定父提交上建立内容数据架构 v1.0、Zod Schema 与推导类型、运行时校验与引用完整性校验、统一课程 Repository、离子反应 v1 课程骨架数据（Course、K1—K6 六个 KnowledgePoint、Misconception、SourceReference 以及 Question/Resource/LearningActivity/ReactionCase 数据契约），并将 `/learn/:topicId` 的 `TopicPage` 改为数据驱动的统一模板。

## 2. 允许修改范围

- 新增设计文件：`docs/LIZ-MVP-002-DATA-ARCHITECTURE.md`、`docs/LIZ-MVP-002-SCHEMA-CONTRACTS.md`、`docs/LIZ-MVP-002-CHEMISTRY-CONTENT-RULES.md`、`tasks/LIZ-MVP-002-data-model-and-course-skeleton.md`；
- 新增数据模型：`src/domain/content/schemas.ts`、`types.ts`、`validate.ts`、`repository.ts` 及对应测试；
- 新增课程数据：`src/content/courses/ionic-reaction/v1/**`；
- 修改页面：仅 `src/features/lessons/TopicPage.tsx`，新增对应组件测试；
- 依赖：仅新增 `zod@4.6.7` 及 `package-lock.json` 锁文件变更。

## 3. 明确不做

不修改 `.github/workflows/**`、`docs/PROJECT-CHARTER.md`、`docs/TECHNICAL-ARCHITECTURE.md`、`README.md`、其他业务页面与导航结构、现有资源候选登记文件；不修改 main；不开发完整诊断算法、完整题库、真实互动实验、IndexedDB 学习记录、生成式 AI、后端、账号、云同步、生产迁移；不合并、不创建 PR、不部署。

## 4. 验收测试矩阵（T01—T15）

T01—T11 与 T14、T15 的数据层断言位于 `src/domain/content/content.test.ts`；T12—T15 的页面断言位于 `src/features/lessons/TopicPage.test.tsx`。实际测试命令、退出码与原始日志见 `audits/liz-mvp-002/`。

## 5. 状态说明

本任务完成后仅报告 `READY FOR INDEPENDENT REVIEW`，不自行宣布 PASS 或 ACCEPTED。等待 ChatGPT 独立审核。