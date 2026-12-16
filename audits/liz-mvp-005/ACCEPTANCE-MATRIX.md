# LIZ-MVP-005 验收矩阵

| 验收项 | 验证方式 | Linux 沙盒实测结果 |
|---|---|---|
| Schema 3.0.0 与 15 条多模态资源五重门禁校验 | `content.test.ts` + `r1.1-gate-hardening.test.ts` | PASS（15/15 准入，0 错误） |
| K1—K6 原创微观动画（60fps Canvas + 4 幕 + 播放/倍速/语音） | `multimodal.test.tsx` + `desktop-shell.spec.ts` | PASS |
| 3 款靶向互动小游戏与即时错因反馈 | `multimodal.test.tsx` + `desktop-shell.spec.ts` | PASS |
| 6 条外部精讲视频合规外链（link-only） | `resources.ts` + `multimodal.test.tsx` | PASS |
| 诊断提交后自动推送多模态补学方案并支持内嵌播放 | `DiagnosticPage.tsx` + `desktop-shell.spec.ts` | PASS |
| K1—K6 交互式知识图谱与学习报告多模态资源包 | `KnowledgeGraphView.tsx` + `ReportPage.tsx` + E2E | PASS |
| 三桌面分辨率零溢出、零控制台报错、零虚构百分比 | Playwright Chromium (1440×900 / 1280×800 / 1024×768) | PASS（15/15） |
| Windows Chrome + Edge 双浏览器 E2E | 待 Doubao Windows 全新克隆复验 | PENDING（环境受限） |
