# LIZ-MVP-020 交付报告：在原 K4 与 K5 之间新增「离子共存」独立知识课堂（K1—K7 全链路补齐）

## 1. 变更摘要
1. **课程体系扩展至 K1—K7**：
   - 在原 K4（离子反应发生的条件）与原 K5（离子方程式的书写）之间新增 **K5 离子共存**（第 5 节），原 K5 顺延为 **K6 离子方程式的书写**（第 6 节），原 K6 顺延为 **K7 离子方程式的意义与正误判断**（第 7 节）；保持 `CONTENT_SCHEMA_VERSION = '3.0.0'`。
2. **补齐 K5「离子共存」全套四模块知识课堂**：
   - **知识点精讲**：4 条学习目标、4 张核心概念卡（三大复分解冲突、无色透明与四大有色离子、强酸强碱隐含条件、弱酸酸式根 `HCO₃⁻/HSO₃⁻` 酸碱双冲突）、三步秒判流程、5 行高频不能共存离子对速查表、3 列速查库与 4 组红绿易错辨析。
   - **随堂自测与诊断题库**：新增 3 道专属离子共存考题（`Q-K5-01..03`），全章题库扩充至 **21 题**。
   - **微观动画与互动小游戏**：将离子共存微观冲突与有色离子动画（`RES-ANIM-K5`）及「离子共存隔离舱」3D 互动游戏（`RES-GAME-K5`）正式归位 K5。
   - **视频与实验室**：配置 3 组 B 站精选真实 BV 视频（`BV1Q3411y7Ni`、`BV1cZtszZEN1`、`BV15rgHzcExE`）与专属玫红主题封面，配套「离子反应实验室」。
3. **补齐 K7「离子方程式的意义与正误判断」全新动画与小游戏**：
   - 新增 4 幕微观动画 `RES-ANIM-K7`（“一式代一类”边界对照与双守恒透视）。
   - 新增专属互动小游戏 `RES-GAME-K7`（**离子方程式正误质检台**，支持实时电荷探针读数、放行/拦截判定与化学机理复核）。
   - 配套 3 组 B 站精选视频（`BV1J8HNz9EQD`、`BV1q6xCzNE5v`、`BV1k6xLzhExb`）。
4. **全站联动同步**：
   - 同步更新知识图谱、学习路径、诊断抽题与推荐、章节测试、学习报告、教师后台分知识点时长统计（`TOPIC_LABELS` K1–K7）及全部单测/E2E 断言。

## 2. 质量门禁结果（6/6 PASS）
- `npm run format:check`: PASS（见 `test-results/01-format-check.log`）
- `npm run lint`: PASS，0 warnings（见 `test-results/02-lint.log`）
- `npm run typecheck`: PASS（见 `test-results/03-typecheck.log`）
- `npm run test`: PASS，12 个测试文件、97/97 用例全部通过（见 `test-results/04-unit-test.log`）
- `npm run build`: PASS（见 `test-results/05-build.log`）
- `npm run test:e2e`: PASS，Chromium 16/16 用例全部通过（见 `test-results/06-e2e-chromium.log`）
- 注：Windows 本机双浏览器回归（`npm run test:e2e:browsers`，Chrome + Edge）需由本地环境执行。
