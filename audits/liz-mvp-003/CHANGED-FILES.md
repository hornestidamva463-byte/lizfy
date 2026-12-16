# LIZ-MVP-003 变更文件清单

固定父提交：`94b7cbde5e0f8841a9cef00613904ff92fe10548`  
代码提交（Commit 1）：`bad33c972d19a05e6abbff3b2701da525e8f769e`

## 1. 协作规范
- `AGENTS.md`（修改）

## 2. 课程内容与题库（Schema 3.0.0 / Content 0.2.0）
- `src/content/courses/ionic-reaction/v1/course.ts`（修改）
- `src/content/courses/ionic-reaction/v1/lesson-guides.ts`（新增）
- `src/content/courses/ionic-reaction/v1/questions.ts`（修改）
- `src/content/courses/ionic-reaction/v1/reaction-cases.ts`（修改）

## 3. 本地学习记录与诊断引擎
- `src/domain/learning/types.ts`（新增）
- `src/domain/learning/engine.ts`（新增）
- `src/domain/learning/storage.ts`（新增）
- `src/domain/learning/useLearningState.ts`（新增）

## 4. 核心学习界面与样式
- `src/styles/learning.module.css`（新增）
- `src/features/start/StartPage.tsx`（修改）
- `src/features/diagnostic/DiagnosticPage.tsx`（修改）
- `src/features/learning-path/LearningPathPage.tsx`（修改）
- `src/features/lessons/TopicPage.tsx`（修改）
- `src/features/assessment/AssessmentPage.tsx`（修改）
- `src/features/report/ReportPage.tsx`（修改）
- `src/features/data-settings/DataSettingsPage.tsx`（修改）

## 5. 自动化测试
- `src/domain/learning/learning.test.ts`（新增）
- `src/domain/content/content.test.ts`（修改）
- `src/domain/content/r1-contract.test.ts`（修改）
- `src/domain/content/r1.1-gate-hardening.test.ts`（修改）
- `src/app/App.test.tsx`（修改）
- `src/features/lessons/TopicPage.test.tsx`（修改）
- `e2e/desktop-shell.spec.ts`（修改）

## 6. 审计与验证证据（Commit 2）
- `audits/liz-mvp-003/REPORT.md`
- `audits/liz-mvp-003/ACCEPTANCE-MATRIX.md`
- `audits/liz-mvp-003/CHANGED-FILES.md`
- `audits/liz-mvp-003/COMMAND-LOG.md`
- `audits/liz-mvp-003/ENVIRONMENT.md`
- `audits/liz-mvp-003/SHA256SUMS.txt`
- `audits/liz-mvp-003/test-results/format-check.log`
- `audits/liz-mvp-003/test-results/lint.log`
- `audits/liz-mvp-003/test-results/typecheck.log`
- `audits/liz-mvp-003/test-results/test.log`
- `audits/liz-mvp-003/test-results/build.log`
- `audits/liz-mvp-003/test-results/e2e-chromium.log`
