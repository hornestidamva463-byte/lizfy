# 任务队列

**状态同步说明：** 本文件由 LIZ-DOC-001 按当前真实进度同步；未完成事项保留，未实施功能不得视为已完成。

## 已完成或已确认

### LIZ-001 — 产品定位与教材版本确认
- 状态：SCOPE CONFIRMED（产品定位确认）
- 已确认：高中化学多模态互动学习系统；高中生；人教版2019年版必修第一册第一章第二节《离子反应》；桌面网页；第一版不包含生成式 AI、用户账号、云同步和教师后台；学习记录采用本地优先方案。
- 待确认事项（保留）：课堂使用场景、实证评价方案、公开发布或商业化计划等。

### LIZ-002 — 教材知识点映射初稿
- 状态：DRAFT COMPLETE — WAITING FOR TEXTBOOK PAGE-BY-PAGE VERIFICATION（教材映射初稿完成，等待逐页核验）
- 交付：docs/TEXTBOOK-MAPPING.md、docs/LEARNING-SCOPE.md。
- 待核：正式教材逐页内容、例题、课后习题和准确页码。

### LIZ-003 — 多模态资源候选搜集
- 状态：READY FOR REVIEW — RESOURCE CANDIDATES PENDING AUDIT（资源候选仍需审核）
- 任务书：tasks/LIZ-003-resource-discovery-brief.md
- 当前已有首个候选资源登记，仍处于 RIGHTS_PENDING；尚未批准集成。

### LIZ-004 — 桌面端技术架构、页面结构和 MVP 计划
- 状态：ARCHITECTURE APPROVED — PAGE STRUCTURE PENDING PROTOTYPE VALIDATION（架构已批准，页面结构仍待原型验证）
- 交付：docs/TECHNICAL-ARCHITECTURE.md、docs/PAGE-STRUCTURE.md、docs/MVP-ROADMAP.md。
- 技术架构状态：APPROVED BASELINE（React + TypeScript + Vite；SPA；本地优先；IndexedDB；React Router；Vitest + Playwright；桌面 Chrome / Edge）。
- 下一步：页面结构继续通过后续任务原型验证；未经授权不得擅自改变已批准冻结决策。

### LIZ-MVP-001 — 工程脚手架与桌面应用框架
- 状态：ACCEPTED
- 最终验收提交：`6d7a616ace31b10defef516c4fece0fee4d83291`（包含 LIZ-MVP-001-R1 跳过链接焦点可见性整改）
- 交付：可安装、启动、测试、构建和预览的 React + TypeScript + Vite 桌面 SPA 工程框架、路由骨架、侧边栏、顶部栏、占位页面、Vitest、Playwright、ESLint、Prettier 与 GitHub Actions CI。
- 说明：业务学习功能尚未实施，相关页面为占位页面。

### LIZ-DOC-001 — 项目文档状态同步
- 状态：READY_FOR_REVIEW
- 范围：仅同步 docs/PROJECT-CHARTER.md、docs/TECHNICAL-ARCHITECTURE.md、docs/MVP-ROADMAP.md、tasks/README.md 与新增 audits/liz-doc-001/**；不修改产品源码、依赖、CI 或教材科学性内容。
- 待办：等待 ChatGPT 独立审核。

## 下一阶段

### LIZ-MVP-002 — 内容数据模型与课程骨架
- 状态：NEXT — WAITING FOR LIZ-DOC-001 INDEPENDENT REVIEW（下一阶段，等待 LIZ-DOC-001 独立验收）
- 执行：ChatGPT 定义知识点/题目/资源 schema 与科学边界；Doubao 实现数据结构与页面绑定。
- 尚未开始实施。

## 后续任务

LIZ-MVP-003 学习入口与诊断 → LIZ-MVP-004 六个知识单元与多模态资源播放器 → LIZ-MVP-005 两个互动实验室 → LIZ-MVP-006 离子方程式构建器 → LIZ-MVP-007 后测、错题与本地学习报告 → LIZ-MVP-008 集成回归与独立验收。

以上 LIZ-MVP-003 至 LIZ-MVP-008 均为后续计划，尚未实施；详细范围与验收标准见 docs/MVP-ROADMAP.md。

## 任务状态定义

WAITING_FOR_USER、READY、IN_PROGRESS、BLOCKED、READY_FOR_REVIEW、ACCEPTED、REJECTED。