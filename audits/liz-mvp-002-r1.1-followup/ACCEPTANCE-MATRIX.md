# LIZ-MVP-002-R1.1 Follow-up 验收矩阵

| 编号 | 验收项 | 实现位置 | 验证测试 / 证据 | 结果 |
|---|---|---|---|---|
| P1-01-B-1 | 本地嵌入（`intendedUse=embed` + `hostingMode=local`）强制检查 `redistributionAllowed=yes` | `src/domain/content/validate.ts` | `r1.1-followup.test.ts`（`yes`/`no`/`conditional`/`unknown`） | PASS |
| P1-01-B-2 | 禁止再分发或条件/未知许可的本地嵌入资源禁止进入正式学习路径 | `src/domain/content/validate.ts` | `r1.1-followup.test.ts`（`RESOURCE_NOT_ELIGIBLE_FOR_FORMAL_PATH`） | PASS |
| P1-01-B-3 | `Repository`、`validateCourseBundle` 与 `getResourceAccessPolicy` 共用单一判定源 | `src/domain/content/validate.ts`, `repository.ts` | `r1.1-followup.test.ts`（Repository 筛选与策略一致性） | PASS |
| P1-01-B-4 | 远程嵌入默认白名单仍为空，仅显式 HTTPS 白名单放行 | `src/domain/content/validate.ts` | `r1.1-followup.test.ts` + `r1.1-gate-hardening.test.ts` | PASS |
| P1-03-A-1 | 结构化拆分反应物侧与生成物侧并识别化学物种与实际计量系数 | `src/domain/content/equationParser.ts` | `r1.1-followup.test.ts`（解析器单测） | PASS |
| P1-03-A-2 | 拦截单侧重复欺骗（替代旧 `indexOf` 计数） | `src/domain/content/validate.ts` | `r1.1-followup.test.ts`（`REACTION_SPECTATOR_ION_BOTH_SIDES_MISSING`） | PASS |
| P1-03-A-3 | 核对旁观离子两侧实际计量数相等且与声明系数一致 | `src/domain/content/validate.ts` | `r1.1-followup.test.ts`（`REACTION_SPECTATOR_ION_COEFFICIENT_MISMATCH`） | PASS |
| P1-03-A-4 | 净离子方程式精确物种匹配，消除 `Cl-`/`ClO3-` 等子串误判 | `src/domain/content/validate.ts` | `r1.1-followup.test.ts`（子串边界正向与负向测试） | PASS |
| P1-03-A-5 | 支持多旁观离子、不同系数、同侧重复合并与状态标注规范化 | `src/domain/content/equationParser.ts`, `validate.ts` | `r1.1-followup.test.ts` | PASS |
| REG-01 | Schema 版本维持 `3.0.0`，不破坏既有 R1/R1.1 全部 69 项测试 | `src/domain/content/schemas.ts` | `npm run test`（7 文件 / 75 测试） | PASS |
| GATE-01..07 | `npm ci` / `lint` / `typecheck` / `test` / `build` / `format:check` / `test:e2e` | `test-results/*.log` | 退出码均为 0（Chromium 12/12） | PASS |
| GATE-08 | `test:e2e:browsers`（Chrome + Edge）与 GitHub 推送后全新克隆复验 | 用户 Windows 环境（豆包） | Linux 沙盒缺少 Chrome/Edge 通道，待 Windows 端补跑 | PENDING_WINDOWS |
