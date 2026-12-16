# 任务队列

## 已完成

### LIZ-001 — 产品定位与教材版本确认
- 状态：SCOPE CONFIRMED
- 已确认：高中学生；人教版2019年版必修第一册；第一章第二节“离子反应”；主要目标为提高知识掌握、学习成绩与学习兴趣。

### LIZ-002 — 教材知识点映射初稿
- 状态：DRAFT COMPLETE — WAITING FOR TEXTBOOK PAGE-BY-PAGE VERIFICATION
- 交付：docs/TEXTBOOK-MAPPING.md、docs/LEARNING-SCOPE.md。
- 待核：正式教材逐页内容、例题、课后习题和准确页码。

### LIZ-003 — 多模态资源候选搜集
- 状态：READY FOR DOUBAO EXECUTION
- 任务书：tasks/LIZ-003-resource-discovery-brief.md
- 当前已有首个候选资源登记，仍处于 RIGHTS_PENDING；尚未批准集成。

### LIZ-004 — 桌面端技术架构、页面结构和 MVP 计划
- 状态：PROPOSED — WAITING_FOR_USER_APPROVAL
- 产品形态：电脑网页优先，仅支持电脑。
- 交付：docs/TECHNICAL-ARCHITECTURE.md、docs/PAGE-STRUCTURE.md、docs/MVP-ROADMAP.md。
- 建议技术栈：React + TypeScript + Vite；本地优先；第一版不设后端、账号和生成式 AI。
- 下一步：项目所有者确认架构方案后，启动 LIZ-MVP-001。

## 下一步

### LIZ-MVP-001 — 工程脚手架与桌面应用框架
- 状态：BLOCKED_PENDING_LIZ-004_APPROVAL
- 执行：Doubao；ChatGPT 负责架构审核和独立验收。
- 固定基线：启动时从用户批准的文档/代码基线创建新任务分支。
- 交付：可安装、启动、测试和构建的 Vite + React + TypeScript 桌面 SPA。

## 后续任务

LIZ-MVP-002 内容数据模型 → LIZ-MVP-003 学习入口与诊断 → LIZ-MVP-004 六个知识单元 → LIZ-MVP-005 两个互动实验 → LIZ-MVP-006 离子方程式构建器 → LIZ-MVP-007 后测与本地报告 → LIZ-MVP-008 集成回归与独立验收。

## 任务状态定义

WAITING_FOR_USER、READY、IN_PROGRESS、BLOCKED、READY_FOR_REVIEW、ACCEPTED、REJECTED。
