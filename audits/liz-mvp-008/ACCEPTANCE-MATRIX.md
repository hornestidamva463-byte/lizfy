# LIZ-MVP-008 验收矩阵

| 验收项 | 验收标准 | 状态 | 证据 |
| --- | --- | --- | --- |
| 3D 分子与粒子建模 | K1-K6 全部接入 60fps 3D 阴影微粒渲染、粒子火花、冲击波、飘字与 Web Audio 音效开关 | PASS | `gameEngine.ts` + K1-K6 组件 + 视觉截图审阅 |
| 玩法差异化与趣味性 | 六款游戏分别实现撒粉导电、水分子弹弓、静电光束+示波器、双柱倾倒+温度计、激光切割+物理天平、传送带防线 | PASS | K1-K6 源码 + Chromium 视觉截图 |
| 代码规范与类型安全 | Prettier + ESLint (0 warnings) + TypeScript strict 全通过 | PASS | `01-format-check.log`, `02-lint.log`, `03-typecheck.log` |
| 单元测试回归 | 10 个测试文件 88/88 全部通过 | PASS | `04-test.log` |
| 生产构建 | `tsc -b && vite build` 成功生成 `dist` | PASS | `05-build.log` |
| 端到端浏览器验证 | Playwright Chromium 15/15 全部通过 | PASS | `06-e2e.log` |
