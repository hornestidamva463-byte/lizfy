# LIZ-MVP-004 验收核对矩阵

| 验收项 | 要求 | 验证方式 | 状态 | 备注 |
| --- | --- | --- | --- | --- |
| 固定父提交与独立分支 | 基于 `a9bee08cb72de534c40d32e831c8762d32d426ee` 新建独立分支与 worktree | `git log --oneline -n 5` | PASS | `feat/liz-mvp-004-interactive-labs-and-home-20261216` |
| 导电性实验室科学性与交互 | 8 样本切换、电源开关、铜丝/固体 NaCl 易错辨析 | `labs.test.tsx` (`LAB01`) + E2E #14 | PASS | 宏观/微观双 SVG 视图 |
| 离子反应实验室与对照组 | 复用 6 个已校验案例 + NaCl+KNO3 不反应对照组 | `labs.test.tsx` (`LAB02`) + E2E #14 | PASS | 三式对照同源 Schema 3.0.0 |
| 四步方程式构建器 | 写→拆→删→查四步交互，含误拆拦截与无旁观离子题 | `labs.test.tsx` (`LAB03`/`LAB04`) + E2E #14 | PASS | 覆盖 `CaCO3`、`CH3COOH`、`Ba(OH)2+H2SO4` |
| 全站 0 占位页与零虚构统计 | 全部 11 路由无占位提示，首页初始无记录零百分比 | `App.test.tsx` + `desktop-shell.spec.ts` | PASS | 三视口 1440/1280/1024 零溢出 |
| Windows Chrome + Edge 复验 | GitHub 全新克隆后执行 `npm run test:e2e:browsers` | 待 Doubao 在 Windows 执行 | PENDING_LOCAL | 预期 28/28 通过 |
