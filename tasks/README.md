# 任务队列

## 已完成

### LIZ-001 — 产品定位与教材版本确认
- 状态：SCOPE CONFIRMED
- 已确认：高中学生；人教版2019年版必修第一册；第一章第二节“离子反应”；主要目标为提高知识掌握、学习成绩与学习兴趣。
- 交付：项目章程、学习内容范围、交互需求、评价方案。

### LIZ-002 — 教材知识点映射初稿
- 状态：DRAFT COMPLETE — WAITING FOR TEXTBOOK PAGE-BY-PAGE VERIFICATION
- 交付：`docs/TEXTBOOK-MAPPING.md`、`docs/LEARNING-SCOPE.md`。
- 已按课程标准2.3“电离与离子反应”建立电解质电离、离子反应实质与条件、离子方程式等知识点映射。
- 待核：正式教材逐页内容、例题、课后习题和准确页码。

## 当前待执行

### LIZ-003 — 多模态资源候选搜集
- 状态：READY FOR DOUBAO EXECUTION
- 执行方：Doubao Agent（候选资源发现、来源和许可信息整理）
- 审核方：ChatGPT（科学性、版权、教学适切性和技术可用性独立审核）
- 任务书：`tasks/LIZ-003-resource-discovery-brief.md`
- 输出：候选资源清单、原始来源、许可证据、预览/测试记录和风险说明。
- 限制：不得批量下载、镜像、上传或公开分发第三方媒体；未审核资源不得标记 APPROVED。

### LIZ-004 — 先备诊断与自适应学习流程原型
- 状态：BLOCKED_PENDING_LIZ-003_INITIAL_INVENTORY
- 执行方：ChatGPT 负责流程和验收设计；实现任务另行分配。
- 输出：学生入口、学过/没学过/不确定分流、知识点诊断、顺序导学、薄弱点补学和结束测评流程。

### LIZ-005 — 技术架构与 MVP 计划
- 状态：BLOCKED_PENDING_PLATFORM_CONFIRMATION
- 输出：技术选型比较、数据最小化方案、模块边界、部署策略、测试策略和 MVP 里程碑。

## 任务状态定义

`WAITING_FOR_USER`, `READY`, `IN_PROGRESS`, `BLOCKED`, `READY_FOR_REVIEW`, `ACCEPTED`, `REJECTED`。
