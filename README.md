# lizfy

> 多模态学习项目。项目的具体学科范围、目标用户、首发专题与产品形态以 `docs/PROJECT-CHARTER.md` 中经用户确认的决策为准。

## 项目原则

- 不把未经核验的历史资料直接纳入正式资源库。
- 每项多模态资源必须记录来源、版权/许可、适用范围、教学用途、技术格式和审核状态。
- 将来源事实、审核结论、推断和待验证事项分开记录。
- ChatGPT 负责总体规划、任务拆分、科学/内容审核与独立验收；Doubao Agent 按明确任务执行资料整理、实现或测试。
- 实施任务使用独立分支与独立工作区；未经用户明确授权，不合并、不部署、不进行生产数据迁移。
- 重要交付提供自动化测试、审计报告、SHA-256 清单，并尽可能通过全新克隆复验。

## 当前阶段

**Stage 0 — 项目定义与资源基线建立**

在目标用户、学科范围、首发主题、使用场景和平台确认前，不批量采集或导入具体教学媒体，不启动产品功能开发。

## 文档入口

- [项目章程与待确认决策](docs/PROJECT-CHARTER.md)
- [多模态资源准入与审核规范](docs/RESOURCE-INTAKE-STANDARD.md)
- [资源目录字段规范](docs/RESOURCE-CATALOG-SCHEMA.md)
- [Agent 协作与 Git 工作流](docs/AGENT-WORKFLOW.md)
- [质量门禁与验收标准](docs/QUALITY-GATES.md)
- [资源目录模板](resources/catalog.csv)

## 目录

```text
lizfy/
├── docs/
├── resources/
│   ├── catalog.csv
│   └── intake/
├── tasks/
├── audits/
└── .gitignore
```

## 状态说明

本仓库目前是项目治理与资源审核基线，不代表产品功能已实现，也不代表任何候选资源已通过版权、内容或技术审核。
