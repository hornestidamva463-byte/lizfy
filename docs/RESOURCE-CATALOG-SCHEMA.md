# 资源目录字段规范

资源目录主文件为 `resources/catalog.csv`。一行对应一个可独立审核和追踪的资源版本；同一资源不同版本或不同授权应分别记录。

## 字段说明

| 字段 | 含义 |
|---|---|
| resource_id | 稳定唯一编号 |
| title | 资源标题 |
| modality | video/audio/image/animation/simulation/interactive/3d/text/data/ai-generated/other |
| domain | 学科或领域 |
| audience | 目标用户/学段 |
| topic | 主题或知识点 |
| learning_objective | 预期学习目标 |
| use_case | 课堂、课后、自学、教师备课等 |
| source_url | 原始来源 URL |
| creator | 作者、机构或权利人 |
| publication_or_version | 发布日期、版本或修订信息 |
| license | 许可证名称、版本或“未明确” |
| license_url | 许可证/授权条款原文链接 |
| attribution | 要求的署名文本 |
| adaptation_allowed | 是否允许改编：yes/no/conditional/unknown |
| redistribution_allowed | 是否允许再分发：yes/no/conditional/unknown |
| commercial_use_allowed | 是否允许商业使用：yes/no/conditional/unknown |
| intended_use | 本项目拟采用方式：link/embed/download/adapt/host |
| format | 文件或媒体格式 |
| duration_or_dimensions | 时长、分辨率、尺寸或交互特征 |
| language | 语言 |
| accessibility | 字幕、替代文本、键盘操作等 |
| discovered_at | 首次发现日期 |
| last_checked_at | 最近核验日期 |
| sha256 | 合法存储文件的 SHA-256；不存储时留空 |
| hosting_mode | external-link/embed/local/third-party-host/unknown |
| source_status | 来源核验状态 |
| rights_status | 授权审核状态 |
| content_status | 内容审核状态 |
| pedagogy_status | 教学/使用价值审核状态 |
| technical_status | 技术测试状态 |
| final_status | 最终准入状态 |
| reviewer | 审核者 |
| evidence_path | 仓库内审核证据相对路径 |
| notes | 风险、限制、替代方案和未决问题 |

## 数据约束

- 未知值填写 `unknown`，不得猜测。
- 日期统一使用 ISO 8601（YYYY-MM-DD）。
- URL 使用原始来源地址，不使用搜索结果跳转页作为唯一来源。
- 许可不明确时，`rights_status=RIGHTS_PENDING`。
- 只有在合法取得本地文件时才填写 SHA-256。
- 每次修改审核状态都要留下审核人、日期和证据。
