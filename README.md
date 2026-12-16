# lizfy

> 面向高中学生的《离子反应》多模态互动学习系统。

## 产品定位

lizfy 聚焦人教版2019年版《普通高中教科书·化学 必修 第一册》第一章第二节“离子反应”，面向高中学生，针对该章节概念抽象、宏观实验现象与微观离子变化难以建立联系、离子方程式书写与判断易出错等学习困难，设计多模态、可操作、可反馈的互动学习体验。

## 第一版产品形态

**电脑网页优先，仅支持电脑端浏览器。**

学生通过“选择学习经历 → 知识诊断或顺序学习 → 多模态互动 → 章节测试 → 学习报告 → 针对性复习”完成学习闭环。

## 技术架构建议

- React + TypeScript + Vite 单页应用；
- 本地优先，使用 IndexedDB 保存学习记录；
- 课程、题库、资源目录与界面代码分离；
- 第一版不设后端、账号、云同步或生成式 AI；
- 目标浏览器为桌面版 Chrome 和 Edge。

以上技术架构仍为提案，等待项目所有者确认后再启动代码实施。

## 项目文档

- 项目章程：docs/PROJECT-CHARTER.md
- 教材知识点映射：docs/TEXTBOOK-MAPPING.md
- 技术架构方案：docs/TECHNICAL-ARCHITECTURE.md
- 页面结构与学习流程：docs/PAGE-STRUCTURE.md
- MVP 开发任务与验收计划：docs/MVP-ROADMAP.md
- 学习内容范围与知识地图：docs/LEARNING-SCOPE.md
- 多模态与交互需求：docs/INTERACTION-REQUIREMENTS.md
- 学习效果评价方案：docs/LEARNING-EVALUATION.md
- 资源准入与审核规范：docs/RESOURCE-INTAKE-STANDARD.md
- 资源目录字段规范：docs/RESOURCE-CATALOG-SCHEMA.md
- Agent 协作与 Git 工作流：docs/AGENT-WORKFLOW.md
- 质量门禁与验收标准：docs/QUALITY-GATES.md
- 任务队列：tasks/README.md

## Agent 与质量治理

- 用户是项目所有者和最终决策者。
- ChatGPT 负责总体规划、任务拆分、科学性/教学性审核和独立验收。
- Doubao Agent 承担边界明确的资料发现、素材整理、常规实现和重复测试；不得自行决定核心架构、科学结论、授权结论、合并或部署。
- 重要实施使用独立分支和 worktree，记录固定父提交、测试证据和 SHA-256（适用时）。
- 未经用户明确授权，不合并、不部署、不迁移生产数据。

## 当前状态

目前已完成产品定位、教材映射初稿和架构提案；程序源码尚未开始实现。MVP 任务按 docs/MVP-ROADMAP.md 推进。
