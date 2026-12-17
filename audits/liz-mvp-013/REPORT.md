# LIZ-MVP-013 验证报告：学生端隐藏本地数据管理、左下角连点五下教师入口与口令 2026

## 1. 变更摘要
- **防止学生误删（`src/app/navigation.ts`、`src/app/routes.tsx`）**：
  - 从学生端左侧导航栏彻底移除「本地数据管理」入口；
  - 学生端直接访问 `/settings/data` 自动安全重定向至首页 `/`，防止学生误清学习记录；
  - 将「本机学习进度与测评数据管理（导出 JSON / 二次确认清空）」迁移至受口令保护的教师后台 `/teacher-console` 内，仅供教师使用。
- **左下角隐藏 5 连击教师后台入口（`src/components/layout/Sidebar.tsx`、`Sidebar.module.css`）**：
  - 在学生端侧边栏左下角放置无感版本标识（`lizfy · 人教版必修一`，无指针高亮、不参与 Tab 焦点循环、前 4 次点击无任何提示），**连续点击 5 下**（每次间隔 2.5 秒内）自动跳转至 `/teacher-console`。
- **教师后台默认密码调整为 `2026`（`src/domain/tracking/storage.ts`）**：
  - `DEFAULT_TEACHER_PASSCODE = '2026'`，并保留后台内「修改口令」与「锁定后台」功能。

## 2. 6 项质量门禁结果
| 序号 | 命令 | 退出码 | 结果摘要 | 日志文件 |
| --- | --- | --- | --- | --- |
| 1 | `npm run format:check` | 0 | Prettier 全部通过 | `test-results/01-format-check.log` |
| 2 | `npm run lint` | 0 | ESLint 0 errors, 0 warnings | `test-results/02-lint.log` |
| 3 | `npm run typecheck` | 0 | TypeScript 无报错 | `test-results/03-typecheck.log` |
| 4 | `npm run test` | 0 | 11 个测试文件，93/93 通过 | `test-results/04-unit-test.log` |
| 5 | `npm run build` | 0 | Vite 生产构建成功 | `test-results/05-build.log` |
| 6 | `npm run test:e2e` | 0 | Chromium 16/16 通过 | `test-results/06-e2e-chromium.log` |
