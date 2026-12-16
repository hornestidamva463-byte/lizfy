# LIZ-MVP-006-K5 验收矩阵

| 验收项 | 实测结果 | 证据文件 |
| --- | --- | --- |
| 第 1 幕 · 写（固液界面滴加盐酸与冒气泡） | 通过（截图复核） | `src/components/multimodal/sceneEngines.ts` |
| 第 2 幕 · 拆（四卡并列可拆/不拆对比动画） | 通过（截图复核） | `src/components/multimodal/sceneEngines.ts` |
| 第 3 幕 · 删（双侧配对弧与 `2Cl-` 划消动画） | 通过（截图复核） | `src/components/multimodal/sceneEngines.ts` |
| 第 4 幕 · 查（四元素逐项打勾 + 电荷天平归零） | 通过（截图复核） | `src/components/multimodal/sceneEngines.ts` |
| `npm run format:check` | 退出码 0 | `test-results/01-format-check.log` |
| `npm run lint` | 退出码 0 | `test-results/02-lint.log` |
| `npm run typecheck` | 退出码 0 | `test-results/03-typecheck.log` |
| `npm run test` | 10 文件 88/88 通过 | `test-results/04-unit-test.log` |
| `npm run build` | 退出码 0 | `test-results/05-build.log` |
| `npm run test:e2e`（Chromium） | 15/15 通过 | `test-results/06-e2e-chromium.log` |
