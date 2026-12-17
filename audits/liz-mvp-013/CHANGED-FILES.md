# LIZ-MVP-013 变更文件清单

- 分支：`feat/liz-mvp-013-hide-data-settings-secret-teacher-entry-20261217`
- 功能提交基准：`f39a56fdf5892db2f4c06ba16966b653f723bac1` (LIZ-MVP-012)
- 功能提交 HEAD：`b39c42b8ade49edd2ed7a4fcde069696c67eea0d`

## 相对于 LIZ-MVP-012 的文件变更
```
 e2e/desktop-shell.spec.ts                          | 25 ++++---
 src/app/App.test.tsx                               | 23 +++----
 src/app/navigation.ts                              | 10 +--
 src/app/routes.tsx                                 |  6 +-
 src/components/layout/Sidebar.module.css           | 17 +++++
 src/components/layout/Sidebar.tsx                  | 44 ++++++++++---
 src/domain/tracking/storage.ts                     |  2 +-
 src/domain/tracking/tracking.test.tsx              | 25 +++++++
 .../teacher-console/TeacherConsolePage.tsx         | 77 +++++++++++++++++++++-
 9 files changed, 177 insertions(+), 52 deletions(-)
```
