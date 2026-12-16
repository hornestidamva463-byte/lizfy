# LIZ-MVP-006 验收矩阵

| 验收项 | 验证方式 | Linux 沙盒实测结果 |
|---|---|---|
| 真实分子构型与离子半径比例渲染引擎 | `molecularRenderer.ts` + Chromium 截图自检 | PASS |
| K1—K6 六幕真实化学过程重制（含水合壳层与微粒标注开关） | `sceneEngines.ts` + `multimodal.test.tsx` + E2E | PASS |
| 全量格式化 / Lint / TypeScript / 单元测试 / 生产构建 | 5 项质量门禁 | PASS（88/88） |
| 桌面三分辨率零溢出、零报错、零虚构百分比 | Playwright Chromium | PASS（15/15） |
| Windows Chrome + Edge 双浏览器 E2E | 待 Doubao Windows 复验 | PENDING |
