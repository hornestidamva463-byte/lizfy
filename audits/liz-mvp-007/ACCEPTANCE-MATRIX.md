# LIZ-MVP-007 验收矩阵

| 验收项 | 实测结果 | 证据文件 |
| --- | --- | --- |
| K1—K6 专属非刷题互动游戏（6 款） | 全部实现并截图复核 | `src/components/multimodal/games/` |
| 合规正式路径多模态资源总数 = 18 | 单测通过 | `src/domain/content/content.test.ts` |
| `npm run format:check` | 退出码 0 | `test-results/01-format-check.log` |
| `npm run lint` | 退出码 0（0 warnings） | `test-results/02-lint.log` |
| `npm run typecheck` | 退出码 0 | `test-results/03-typecheck.log` |
| `npm run test` | 10 文件 88/88 通过 | `test-results/04-unit-test.log` |
| `npm run build` | 退出码 0 | `test-results/05-build.log` |
| `npm run test:e2e`（Chromium） | 15/15 通过 | `test-results/06-e2e-chromium.log` |
