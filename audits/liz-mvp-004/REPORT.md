# LIZ-MVP-004 实施与自验报告

- **任务编号**：`LIZ-MVP-004`
- **阶段主题**：三大互动化学实验室、离子方程式四步构建器与正式首页升级（全站去占位）
- **实施分支**：`feat/liz-mvp-004-interactive-labs-and-home-20261216`
- **固定父提交**：`a9bee08cb72de534c40d32e831c8762d32d426ee`（已验收的 `LIZ-MVP-003` HEAD）
- **代码提交（Commit 1）**：`c86607b71ee73b147e1baad51a53e13b35f13d22`
- **Schema 版本**：`3.0.0`（保持不变）
- **项目负责人与验收负责人**：Gemini

## 1. 本阶段完成范围

1. **导电性实验室（`/lab/conductivity`，服务 K1 & K2）**：
   - 覆盖 8 种经典高中化学样本（干燥 NaCl 固体、NaCl 水溶液、熔融 NaCl、稀盐酸、蔗糖固体、蔗糖水溶液、铜丝、纯净蒸馏水），支持电源开关闭合/断开，直观演示“水溶自发电离 vs 通电定向移动”及“金属单质导电但既不是电解质也不是非电解质”等高频误区。
   - 提供宏观电路灯泡 SVG 与微观粒子（晶格离子 / 自由离子 / 中性分子 / 自由电子）SVG 双视图对照。
2. **离子反应实验室（`/lab/ionic-reaction`，服务 K3 & K4）**：
   - 直接复用经 Schema 3.0.0 校验的 `courseRepository.listReactionCases()` 6 组经典反应案例，并增加“NaCl 溶液 + KNO3 溶液（不反应对照组）”。
   - 支持点击混合/重置烧杯，同步展示宏观实验现象（白色/蓝色沉淀、气泡、放热、无反应）、反应驱动力、旁观离子去向与三类方程式对照。
3. **离子方程式四步构建器（`/practice/equation-builder`，服务 K5 & K6）**：
   - 内置 5 道典型梯度题（沉淀型、中和型、难溶固体 `CaCO3` 不拆、弱酸 `CH3COOH` 不拆、无旁观离子与系数 2 核对 `H2SO4 + Ba(OH)2`）。
   - 严格按教材“写 → 拆 → 删 → 查”四步交互式推进，实时拦截拆写错误与旁观离子漏删/误删，并展示原子守恒、电荷守恒与最简整数比检查。
4. **正式首页与帮助面板升级（`/` 与 `TopBar`）**：
   - 移除历史框架占位提示，升级首页为完整学习中心（双路径 CTA、本机学习档案诚实空态/活跃态、6 大核心模块直达入口），更新顶部帮助面板说明。
   - 至此，全站 11 个正式桌面路由已实现 **0 占位页**，无记录时严格保持零虚构百分比。

## 2. Linux 沙盒门禁实测结果

| 门禁项 | 命令 | 退出码 | 实测结果 | 原始日志 |
| --- | --- | --- | --- | --- |
| 代码格式 | `npm run format:check` | 0 | 全部匹配文件符合 Prettier 规范 | `test-results/format-check.log` |
| 代码规范 | `npm run lint` | 0 | ESLint 0 errors / 0 warnings | `test-results/lint.log` |
| 类型检查 | `npm run typecheck` | 0 | `tsc -b` 零错误 | `test-results/typecheck.log` |
| 单元与集成测试 | `npm run test` | 0 | 9 个测试文件 / 84 个测试全部通过 | `test-results/test.log` |
| 生产构建 | `npm run build` | 0 | Vite 8 生产构建成功 | `test-results/build.log` |
| Chromium E2E | `npm run test:e2e` | 0 | 14/14 全部通过（含三视口全 11 路由 + 路径 A + 三大实验室交互） | `test-results/e2e-chromium.log` |

## 3. 未验证项与待办事项

- **Windows Chrome + Edge 双浏览器复验（`npm run test:e2e:browsers`）**：需由 Doubao 在 Windows 环境推送分支并执行 GitHub 全新克隆 + `npm ci` + `npm run test` + `npm run build` + `npm run test:e2e:browsers`（预期 Chrome 14/14 + Edge 14/14 = 28/28）。
- 本阶段**不合并到 `main`**，也不执行任何生产部署操作。
