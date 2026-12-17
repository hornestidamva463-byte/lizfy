# LIZ-MVP-012 变更文件清单

- 分支：`feat/liz-mvp-012-student-entry-time-tracking-admin-20261217`
- 功能提交基准：`4703109fecff738c02f985f8594afdc189865cda` (LIZ-MVP-011)
- 功能提交 HEAD：`d58c35d5bad8714fd4295b96f4d1a881fe607e23`

## 相对于 LIZ-MVP-011 的文件变更
```
 e2e/desktop-shell.spec.ts                          |  73 ++-
 src/app/AppShell.tsx                               |  42 +-
 src/app/routes.tsx                                 |   6 +
 src/components/layout/TopBar.module.css            |  55 ++
 src/components/layout/TopBar.tsx                   |  22 +-
 src/domain/tracking/storage.ts                     | 373 ++++++++++++++
 src/domain/tracking/tracking.test.tsx              | 125 +++++
 src/domain/tracking/types.ts                       |  71 +++
 src/domain/tracking/useSilentTimeTracker.ts        | 110 ++++
 src/features/lessons/TopicPage.tsx                 |  10 +
 .../student-entry/StudentEntryGate.module.css      | 158 ++++++
 src/features/student-entry/StudentEntryGate.tsx    | 128 +++++
 .../teacher-console/TeacherConsolePage.module.css  | 557 +++++++++++++++++++++
 .../teacher-console/TeacherConsolePage.tsx         | 505 +++++++++++++++++++
 src/test/renderApp.tsx                             |  12 +-
 15 files changed, 2234 insertions(+), 13 deletions(-)
```
