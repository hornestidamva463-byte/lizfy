# LIZ-MVP-012 验证报告：学生姓名与编号录入入口、静默分模块时长统计与隐藏教师后台

## 1. 变更摘要
- **学生进入系统录入界面（`src/features/student-entry/StudentEntryGate.tsx`）**：
  - 首次进入系统时展示学生信息录入界面，要求填写**学生姓名**与**学生编号（学号）**（非空与长度校验），录入完成后进入主应用并在顶部栏展示当前学生身份与「切换学生」按钮。
  - 学生端所有界面（入口、顶部栏、侧边栏、知识课堂、学习报告、本地数据管理）均**无任何教师后台链接或学习时长监控提示**，且学生在「本地数据管理」中清空学习进度不会影响后台时长统计。
- **静默分模块学习时长追踪（`src/domain/tracking/`）**：
  - 新增 `useSilentTimeTracker` Hook 与独立后台存储空间 `lizfy_t_metrics_v1`，按学生编号（`studentId`）精确累计其在 14 个功能模块中的活跃停留时长（包括知识课堂 4 大分页：`知识点精讲`、`微观动画`、`互动小游戏`、`视频与实验室`，以及 `导电性实验室`、`离子反应实验室`、`离子方程式构建器`、`知识诊断`、`章节测试` 等）与 K1–K6 分知识点停留时长。
  - 仅在浏览器标签页处于可见状态（`document.visibilityState === 'visible'`）时累计有效学习时间，每 5 秒及切换路由/课堂分页/切出页面时自动静默落盘。
- **隐藏教师后台（`/teacher-console`，`src/features/teacher-console/TeacherConsolePage.tsx`）**：
  - 挂载在独立隐藏路由 `/teacher-console`（不在学生端导航或 `AppShell` 中暴露），需输入教师口令（默认 `lizfy2026`，支持在后台自定义修改与一键锁定）方可进入。
  - 展示总体 KPI 概览、按编号/姓名搜索、学生汇总表、可展开的 14 模块条形时长明细与 K1–K6 分知识点时长，支持一键导出带 UTF-8 BOM 的 Excel 兼容 `.csv` 表格与 `.json` 文件。
- **单测与 E2E 扩充**：
  - 新增 `src/domain/tracking/tracking.test.tsx`（4 个单元测试），总计 11 个测试文件 93/93 通过。
  - 新增 `e2e/desktop-shell.spec.ts` 第 16 个端到端用例，实测学生录入→跨模块静默计时→隐藏教师后台口令解锁与明细核验全闭环。

## 2. 6 项质量门禁结果
| 序号 | 命令 | 退出码 | 结果摘要 | 日志文件 |
| --- | --- | --- | --- | --- |
| 1 | `npm run format:check` | 0 | Prettier 全部通过 | `test-results/01-format-check.log` |
| 2 | `npm run lint` | 0 | ESLint 0 errors, 0 warnings | `test-results/02-lint.log` |
| 3 | `npm run typecheck` | 0 | TypeScript 无报错 | `test-results/03-typecheck.log` |
| 4 | `npm run test` | 0 | 11 个测试文件，93/93 通过 | `test-results/04-unit-test.log` |
| 5 | `npm run build` | 0 | Vite 生产构建成功 | `test-results/05-build.log` |
| 6 | `npm run test:e2e` | 0 | Chromium 16/16 通过 | `test-results/06-e2e-chromium.log` |

## 3. 视觉复验
- 已在无头 Chromium `1440×900` 视口截取学生录入界面与解锁后的教师后台（含展开明细）页面，确认排版清晰、无溢出、无重叠。
