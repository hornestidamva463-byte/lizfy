# LIZ-MVP-002-R1.1 修改文件清单

**固定父提交：** `f90cac097dbeb10da2606297290433820a3b10ac`
**实施分支：** `fix/liz-mvp-002-r1.1-gate-hardening-20261216`
**Commit 1：** `bde9215957484991af82f5031ad3acffef214733`
**Commit 2：** `09d65a73c535deee9492fdbfa611b2bdd86e6538`（仅 `audits/liz-mvp-002-r1.1/**` 本地审计证据）
**Commit 3：** 最终全新克隆证据提交（仅 `audits/liz-mvp-002-r1.1/**`，SHA 见最终交付回复与远端分支）

## 1. Commit 1：业务实现、测试与文档（相对固定父提交共 10 个文件）

| 状态 | 路径 | 说明 |
|---|---|---|
| M | `docs/LIZ-MVP-002-CHEMISTRY-CONTENT-RULES.md` | 更新 R1.1 化学内容与资源许可/旁观离子规则 |
| M | `docs/LIZ-MVP-002-DATA-ARCHITECTURE.md` | 更新 R1.1 数据架构、Schema 3.0.0、门控与权限策略 |
| M | `docs/LIZ-MVP-002-SCHEMA-CONTRACTS.md` | 更新 Schema 契约、错误码、SpectatorIon、版本升级与测试映射 |
| M | `src/content/courses/ionic-reaction/v1/course.ts` | `schemaVersion: '3.0.0'`，`contentVersion: '0.1.1'` |
| M | `src/domain/content/content.test.ts` | 更新课程 Schema 版本断言至 `3.0.0` |
| M | `src/domain/content/r1-contract.test.ts` | 同步 R1 夹具与权限/旁观离子断言，保留 13 个回归测试 |
| A | `src/domain/content/r1.1-gate-hardening.test.ts` | 新增 5 组 R1.1 测试（含 22 行权限矩阵与负向测试） |
| M | `src/domain/content/schemas.ts` | 新增 `SpectatorIonSchema`，Schema 版本 3.0.0，`spectatorIons` 对象数组 |
| M | `src/domain/content/types.ts` | 导出 `SpectatorIon`，扩展门控与访问策略类型 |
| M | `src/domain/content/validate.ts` | 许可证一致性、正式资格/权限一致、`allowSourceLink`、旁观离子计量/两侧校验 |

## 2. 未修改的受保护文件（范围检查结果）

- `.github/workflows/**` 未修改；
- `docs/TECHNICAL-ARCHITECTURE.md`、`docs/PROJECT-CHARTER.md` 等冻结基线文档未修改；
- `README.md`、其他业务页面与导航（含 `TopicPage.tsx`）未修改；
- `tasks/LIZ-MVP-002-data-model-and-course-skeleton.md`、原始资源候选登记文件未修改；
- `package.json`、`package-lock.json` 未修改；
- `src/domain/content/repository.ts` 未修改（R1 的 P1-02 深层不可变实现原样保留）；
- `audits/liz-mvp-002-r1/**` 历史 R1 审计证据未修改；
- `main` 与原实施分支 `feat/liz-mvp-002-content-model-20261216`、R1 分支 `fix/liz-mvp-002-contract-alignment-20261216` 均未修改。

## 3. 审计证据文件（Commit 2 / Commit 3）

- `audits/liz-mvp-002-r1.1/REPORT.md`
- `audits/liz-mvp-002-r1.1/COMMAND-LOG.md`
- `audits/liz-mvp-002-r1.1/ENVIRONMENT.md`
- `audits/liz-mvp-002-r1.1/ACCEPTANCE-MATRIX.md`
- `audits/liz-mvp-002-r1.1/CHANGED-FILES.md`
- `audits/liz-mvp-002-r1.1/SHA256SUMS.txt`
- `audits/liz-mvp-002-r1.1/test-results/**`（本地八项门禁原始日志、JSON 结果、范围检查日志）
- `audits/liz-mvp-002-r1.1/test-results/fresh-clone/**`（Commit 2 GitHub 全新克隆复验原始日志）
- 独立外部目录 `D:\Desktop\lizify\final-verification-liz-mvp-002-r1.1-<最终短 SHA>`（最终 Commit 3 外部复验日志，因提交无法包含自身 SHA 的日志）
