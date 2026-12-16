# LIZ-MVP-003 验收核对矩阵

| 验收项 | 要求 | 验证方式 | 状态 | 备注 |
| --- | --- | --- | --- | --- |
| 固定父提交与独立分支 | 基于 `94b7cbde5e0f8841a9cef00613904ff92fe10548` 新建分支与 worktree，不覆盖历史提交 | `git log --oneline -n 5` | PASS | 分支 `feat/liz-mvp-003-curriculum-and-diagnostic-20261216` |
| Schema 3.0.0 兼容与零报错校验 | `validateCourseBundle` 0 errors，旁观离子全部通过结构化解析 | `content.test.ts` + `r1.1-followup.test.ts` | PASS | 6 个反应案例、18 道题均通过校验 |
| 知识点与迷思概念全覆盖 | 题库覆盖 K1—K6 且覆盖 D1—D10 全部 10 个迷思概念 | `learning.test.ts` (`L04`) | PASS | 18 题完整覆盖 |
| 无虚构学习统计 | 初始无记录时首页与学习报告均不展示百分比或假统计 | `App.test.tsx` + `desktop-shell.spec.ts` | PASS | 仅真实作答后生成明细 |
| 双路径学习与复测销错闭环 | 路径 A 诊断 → 薄弱点/错因 → 补学 → 复测销错 → 本地清除 | `learning.test.ts` (`L02`/`L05`) + E2E #13 | PASS | 全链路实测通过 |
| 桌面端三视口布局无溢出 | 1440×900、1280×800、1024×768 全部 11 路由无横向滚动与重叠 | `e2e/desktop-shell.spec.ts` (#6–#8) | PASS | Chromium 13/13 通过 |
| Windows Chrome + Edge 双浏览器复验 | GitHub 全新克隆后执行 `npm run build` + `npm run test:e2e:browsers` | 待 Doubao 在 Windows 执行 | PENDING_LOCAL | Linux 沙盒无 Chrome/Edge |
