# LIZ-MVP-015 审计报告：知识课堂站内嵌入 B 站官方播放器与连续时长统计

## 1. 任务目标与解决方案
- **问题背景**：此前点击「🎥 视频与实验室」中的视频链接会打开新标签页跳转至 B 站，导致 LIZFY 页面进入后台（`document.visibilityState === 'hidden'`），静默时长追踪器 `useSilentTimeTracker` 暂停计时，无法真实记录学生的视频观看时长。
- **用户决策**：采纳方案 2——在 LIZFY 知识课堂「🎥 视频与实验室」标签页内直接嵌入 B 站官方播放器（`https://player.bilibili.com/player.html?bvid=<BV>&page=1&high_quality=1&danmaku=0&autoplay=0`）。
- **核心改动**：
  1. 新增 `src/components/multimodal/BilibiliVideoPlayer.tsx` 与 `BilibiliVideoPlayer.module.css`：16:9 暗色影院播放器，支持从 18 个直达 B 站 BV 链接自动提取 `bvid` 并在站内 iframe 播放，同时提供「收起播放器」按钮与「如无法加载，前往 B 站原页观看 ↗」备用外链。
  2. 更新 `src/features/lessons/TopicPage.tsx`：在「🎥 视频与实验室」标签页中新增 `playingVideoId` 状态（切换知识点时自动重置），每张视频卡片提供主按钮「▶ 站内播放视频」与备用链接「B 站原页观看 ↗」。
  3. 连续时长统计闭环：学生在站内观看视频期间，页面保持前台可见且路由停留在 `/learn/k1..k6#resources`，`useSilentTimeTracker` 持续逐秒将观看时间计入该学生的「知识课堂 · 视频与实验室」模块与对应 `K1–K6` 知识点时长，并实时沉淀至教师后台。
  4. 新增单元测试 `T17`（`src/features/lessons/TopicPage.test.tsx`），验证点击「站内播放视频」后正确渲染 B 站官方嵌入 iframe 及关闭行为。

## 2. 分支与提交信息
- 分支：`feat/liz-mvp-015-embedded-bilibili-video-player-20261217`
- 上游父提交（LIZ-MVP-014 HEAD）：`e9c0b70f8afa717ad2c83165a93367e93f207dc9`
- 功能提交（Commit 1）：`ce3cc2d5b3ab8e026a3d7fb385d4503efbb9f97d`
- 自包含 Bundle 远端基准（LIZ-MVP-006）：`316429a4ba642bc23ceaa5a2ac7b1c18e0f29a28`
- 数据契约：保持 `CONTENT_SCHEMA_VERSION = '3.0.0'`，零虚构数据。

## 3. 质量门禁结果（6/6 全部通过）
| 序号 | 门禁命令 | 结果 | 原始日志 |
| :--- | :--- | :--- | :--- |
| 1 | `npm run format:check` | PASS | `audits/liz-mvp-015/test-results/01-format-check.log` |
| 2 | `npm run lint` | PASS（0 warnings） | `audits/liz-mvp-015/test-results/02-lint.log` |
| 3 | `npm run typecheck` | PASS | `audits/liz-mvp-015/test-results/03-typecheck.log` |
| 4 | `npm run test` | PASS（11 files, 94/94 tests） | `audits/liz-mvp-015/test-results/04-unit-test.log` |
| 5 | `npm run build` | PASS | `audits/liz-mvp-015/test-results/05-build.log` |
| 6 | `npm run test:e2e` | PASS（Chromium 16/16） | `audits/liz-mvp-015/test-results/06-e2e-chromium.log` |
