# 任务队列

## 已完成 / 已确认

### LIZ-001 — 产品定位与教材版本确认
- 状态：SCOPE CONFIRMED
- 已确认：高中学生；人教版2019年版必修第一册；第一章第二节“离子反应”。

### LIZ-002 — 教材知识点映射初稿
- 状态：DRAFT COMPLETE — WAITING FOR TEXTBOOK PAGE-BY-PAGE VERIFICATION
- 交付：docs/TEXTBOOK-MAPPING.md、docs/LEARNING-SCOPE.md。
- 待核：正式教材逐页内容、例题、课后习题和准确页码。

### LIZ-003 — 多模态资源候选搜集
- 状态：READY FOR DOUBAO EXECUTION
- 任务书：tasks/LIZ-003-resource-discovery-brief.md。
- 当前已有候选资源登记，仍处于 RIGHTS_PENDING；尚未批准集成。

### LIZ-004 — 桌面端技术架构、页面结构和 MVP 计划
- 状态：APPROVED BY PROJECT OWNER
- 交付：docs/TECHNICAL-ARCHITECTURE.md、docs/PAGE-STRUCTURE.md、docs/MVP-ROADMAP.md。
- 产品形态：电脑网页优先，仅支持电脑。
- 批准方案：React + TypeScript + Vite；SPA、本地优先；桌面 Chrome/Edge；第一版不设后端、账号和生成式 AI。

## 当前执行任务

### LIZ-MVP-001 — 工程脚手架与桌面应用框架
- 状态：READY FOR DOUBAO EXECUTION
- 任务书：tasks/LIZ-MVP-001-DESKTOP-SHELL.md。
- 实施分支：feat/liz-mvp-001-desktop-shell-20261216。
- 固定父提交：1467131f0e7f2d9ced116c846a5711feb6209e36。
- 实施范围：工程脚手架、桌面 AppShell、路由骨架、占位页、测试和 CI。
- 禁止：真实课程/题库/化学模拟、后端/账号/AI、合并、部署。
- 执行：Doubao；ChatGPT 负责独立审核和最终验收。

## 后续任务（本任务完成并验收后再启动）

LIZ-MVP-002 内容数据模型 → LIZ-MVP-003 学习入口与诊断 → LIZ-MVP-004 六个知识单元 → LIZ-MVP-005 两个互动实验 → LIZ-MVP-006 离子方程式构建器 → LIZ-MVP-007 后测与本地报告 → LIZ-MVP-008 集成回归与独立验收。

## 任务状态定义

WAITING_FOR_USER、READY、IN_PROGRESS、BLOCKED、READY_FOR_REVIEW、ACCEPTED、REJECTED。
