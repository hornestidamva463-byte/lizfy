# LIZ-MVP-019 交付报告：知识课堂顶部大标题固定吸顶与 K2—K6 知识点精讲全面升级

## 1. 变更摘要
1. **知识课堂顶部导航大标题固定吸顶**（`TopicPage.tsx` / `TopicPage.module.css`）：
   - 将知识课堂顶部导航栏 `classroomNav` 的吸顶位置调整为 `top: var(--topbar-height, 64px); z-index: 30;`，确保页面向下滚动时紧贴全局顶部栏下方固定显示，不被遮挡。
   - 新增醒目的深青色节次徽章（`第 N 节 · Kx`）与放大加粗的知识点大标题（`21px / font-weight: 800`），学生在滚动阅读精讲内容时随时明确当前学习的知识点。
2. **K2—K6 知识点精讲全面结构化升级**（`lesson-guides.ts` / `KnowledgeGuideSection.tsx` / `KnowledgeGuideSection.module.css`）：
   - 将 **K2（电解质的电离）、K3（离子反应的概念与实质）、K4（离子反应发生的条件）、K5（离子方程式的书写）、K6（离子方程式的意义与正误判断）** 全部升级至与 K1 同等的深度与结构化卡片布局。
   - 每个知识点均包含：4 张带重点标签与化学方程式示例的彩色核心概念卡片、微观视角解释 + 深青色一句话记忆口诀、3—4 步解题/判断流程图（支持 K5 四步「写→拆→删→查」自适配网格）、5 行核心对比/速查表、3 列常见物质/题型分类速查卡，以及 4 组红绿对照高频易错点辨析。
3. **测试覆盖**（`TopicPage.test.tsx`）：
   - 扩展 `T18` 覆盖 K1—K6 全部 6 个知识点的结构化解题流程、对照表与固定顶部导航栏验证。

## 2. 质量门禁结果（6/6 PASS）
- `npm run format:check`: PASS（见 `test-results/01-format-check.log`）
- `npm run lint`: PASS，0 warnings（见 `test-results/02-lint.log`）
- `npm run typecheck`: PASS（见 `test-results/03-typecheck.log`）
- `npm run test`: PASS，12 个测试文件、96/96 用例全部通过（见 `test-results/04-unit-test.log`）
- `npm run build`: PASS（见 `test-results/05-build.log`）
- `npm run test:e2e`: PASS，Chromium 16/16 用例全部通过（见 `test-results/06-e2e-chromium.log`）
- 注：Windows 本机双浏览器回归（`npm run test:e2e:browsers`，Chrome + Edge）需由本地环境执行。
