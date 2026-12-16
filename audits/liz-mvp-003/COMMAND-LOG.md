# LIZ-MVP-003 验证命令记录

所有命令均在独立 Worktree（分支 `feat/liz-mvp-003-curriculum-and-diagnostic-20261216`，Commit 1 `bad33c972d19a05e6abbff3b2701da525e8f769e`）下执行：

```bash
npm ci --no-fund --no-audit
npm run format:check > audits/liz-mvp-003/test-results/format-check.log 2>&1
npm run lint > audits/liz-mvp-003/test-results/lint.log 2>&1
npm run typecheck > audits/liz-mvp-003/test-results/typecheck.log 2>&1
npm run test > audits/liz-mvp-003/test-results/test.log 2>&1
npm run build > audits/liz-mvp-003/test-results/build.log 2>&1
npm run test:e2e > audits/liz-mvp-003/test-results/e2e-chromium.log 2>&1
sha256sum -c audits/liz-mvp-003/SHA256SUMS.txt
```

以上 8 项命令退出码均为 `0`。
