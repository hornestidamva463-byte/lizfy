# LIZ-MVP-002-R1.1 Follow-up 变更文件清单

- **固定父提交：** `bd905db1c3459031c4dd81adf44c075bcbc8058e`
- **Commit 1（实现、测试与文档）：** `761c052a93a87a72359a7be874adcc8965619aed`
- **分支：** `fix/liz-mvp-002-r1.1-followup-20261216`

## Commit 1 变更文件（共 6 个）

| 路径 | 操作 | 说明 |
|---|---|---|
| `src/domain/content/equationParser.ts` | 新增 | 离子方程式结构化解析器（反应物/生成物拆分、离子电荷 `+` 保护、系数提取与同侧累计） |
| `src/domain/content/validate.ts` | 修改 | 本地嵌入再分发门控、单一策略判定源、移除 `countOccurrences`/`includes` 并接入结构化旁观离子核验 |
| `src/domain/content/r1.1-followup.test.ts` | 新增 | 6 组独立正向与负向测试 |
| `docs/LIZ-MVP-002-DATA-ARCHITECTURE.md` | 修改 | 同步本地嵌入再分发约束与结构化离子方程式核验说明 |
| `docs/LIZ-MVP-002-SCHEMA-CONTRACTS.md` | 修改 | 同步本地嵌入规则、`REACTION_EQUATION_FORMAT_INVALID` 错误码与测试映射 |
| `docs/LIZ-MVP-002-CHEMISTRY-CONTENT-RULES.md` | 修改 | 同步本地嵌入再分发与结构化旁观离子核验规则 |

## Commit 2 变更文件（仅审计证据）

- `audits/liz-mvp-002-r1.1-followup/**`
