# 任务队列

所有任务在实施前必须有任务书、固定父提交、允许修改范围、禁止事项和可验证验收标准。

## 当前任务

### LIZ-001 — 确认产品范围与首发主题
- 状态：WAITING_FOR_USER
- 负责人：用户决策；ChatGPT 负责整理为正式章程
- 前置条件：确认目标用户、领域/学科、首发主题、使用场景、平台和学习目标
- 输出：更新 `docs/PROJECT-CHARTER.md`，形成范围决策记录

### LIZ-002 — 多模态候选资源重新盘点
- 状态：BLOCKED_PENDING_LIZ-001
- 执行方：Doubao Agent（资料发现和元数据整理）
- 审核方：ChatGPT（来源、版权、内容、适用性及技术审核）
- 输出：候选资源清单、来源证据、许可条款摘要、风险标注；不得将未审核资源标记为 APPROVED

### LIZ-003 — 交互式学习流程与产品原型
- 状态：BLOCKED_PENDING_LIZ-001
- 执行方：待范围确认后分配
- 输出：用户流程、信息架构、低保真原型和验收矩阵

## 任务状态定义

`WAITING_FOR_USER`, `READY`, `IN_PROGRESS`, `BLOCKED`, `READY_FOR_REVIEW`, `ACCEPTED`, `REJECTED`。
