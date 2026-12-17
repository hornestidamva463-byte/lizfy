# LIZ-MVP-016 审计报告：首选站内播放、视频封面展示与播放器右上角外跳提示

## 1. 需求与实现摘要
1. **首选站内播放**：
   - 知识课堂「🎥 视频与实验室」视频卡片移除直接外跳链接，统一为唯一主按钮 **「▶ 站内播放」**（并修复 `packBtnPrimary` 此前引用未定义 CSS 变量导致按钮透明的历史样式问题）。
   - 诊断页薄弱知识点推荐区同步将原「观看精讲视频」外跳链接升级为 **「▶ 站内播放」** 按钮，点开后直接在页内展开 `BilibiliVideoPlayer`。
2. **播放器右上角外跳提示按钮**：
   - 点开「▶ 站内播放」展开站内播放器后，在播放器顶部右上角醒目展示琥珀色提示按钮 **「如无法播放，点击跳转至哔哩哔哩 ↗」**，紧邻「收起播放器」，仅在站内播放受限时作为兜底跳转入口。
3. **网页端视频封面展示**：
   - 新增 `BilibiliVideoCover`（16:9 化学主题课程视频封面组件），展示知识点配色渐变、微观化学粒子装饰、B 站与知识点标签、BV 号标识、核心化学式卡片与居中播放按钮；点击封面或下方「▶ 站内播放」均可立即在站内播放，播放中自动高亮并显示「▶ 正在播放」。
4. **视觉自检**：
   - 通过 Playwright 无头 Chromium 对 `/learn/k2#resources` 截图核验（封面卡片态与站内播放器展开态），确认无文字换行溢出、无按钮不可见、无布局错位。

## 2. 分支与提交信息
- 分支：`feat/liz-mvp-016-inapp-video-covers-and-ux-20261217`
- 上游父提交（LIZ-MVP-015 HEAD）：`af3747581d68edc072dfa91a5ee1ef814def6be2`
- 功能提交（Commit 1）：`baa197295a6df5502f5eb7c4b69e64f063259e19`
- 自包含 Bundle 远端基准（LIZ-MVP-006）：`316429a4ba642bc23ceaa5a2ac7b1c18e0f29a28`

## 3. 质量门禁结果（6/6 全部通过）
| 序号 | 门禁命令 | 结果 | 原始日志 |
| :--- | :--- | :--- | :--- |
| 1 | `npm run format:check` | PASS | `audits/liz-mvp-016/test-results/01-format-check.log` |
| 2 | `npm run lint` | PASS（0 warnings） | `audits/liz-mvp-016/test-results/02-lint.log` |
| 3 | `npm run typecheck` | PASS | `audits/liz-mvp-016/test-results/03-typecheck.log` |
| 4 | `npm run test` | PASS（11 files, 94/94 tests） | `audits/liz-mvp-016/test-results/04-unit-test.log` |
| 5 | `npm run build` | PASS | `audits/liz-mvp-016/test-results/05-build.log` |
| 6 | `npm run test:e2e` | PASS（Chromium 16/16） | `audits/liz-mvp-016/test-results/06-e2e-chromium.log` |
