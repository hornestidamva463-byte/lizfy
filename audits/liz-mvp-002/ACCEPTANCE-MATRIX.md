# LIZ-MVP-002 验收测试矩阵

**执行方式：** Vitest（`npm run test`）在本地 Worktree 与 GitHub 全新克隆均执行通过；日志见 `test-results/unit-test.log` 与 `test-results/fresh-clone/unit-test.log`。

| 编号 | 验收内容 | 测试位置 / 用例 | 断言与实测要点 | 结果 |
|---|---|---|---|---|
| T01 | Course Schema 正确验证 | `src/domain/content/content.test.ts` › `T01 Course Schema 正确验证` | 有效课程与 CourseBundle 通过 `CourseSchema` / `parseCourseBundle`；缺少标题被 Schema 拒绝并产生 `SCHEMA_INVALID` | 通过（51/51 单元测试中包含） |
| T02 | K1—K6 六个知识点完整 | `content.test.ts` › `T02 K1—K6 六个知识点完整` | 课程数据恰为 K1—K6 六个知识点，目标与来源非空；删除 K3 后产生 `KNOWLEDGE_POINT_MISSING` 且校验 invalid | 通过 |
| T03 | 六个知识点顺序正确 | `content.test.ts` › `T03 六个知识点顺序正确` | Repository 有序列表为 K1:1—K6:6；交换 order 或打乱课程 `knowledgePointIds` 产生 `KNOWLEDGE_POINT_ORDER_INVALID` | 通过 |
| T04 | 重复 ID 能被检测 | `content.test.ts` › `T04 重复 ID 能被检测` | 向知识点集合加入重复 ID 后校验 invalid，并产生 `DUPLICATE_ID` | 通过 |
| T05 | 无效知识点引用能被检测 | `content.test.ts` › `T05 无效知识点引用能被检测` | 错误标签与题目引用 K9 时产生 `REFERENCE_NOT_FOUND`，覆盖两个实体路径 | 通过 |
| T06 | 题目与错误标签关联正确 | `content.test.ts` › `T06 题目与错误标签关联正确` | K1 题目关联 D1 通过；K1 题目关联 K2 的 D3 产生 `QUESTION_MISCONCEPTION_MISMATCH`；空标签产生 `QUESTION_MISCONCEPTION_MISSING`；未知标签产生 `REFERENCE_NOT_FOUND` | 通过 |
| T07 | 资源 RIGHTS_PENDING 时禁止进入正式学习路径 | `content.test.ts` › `T07 资源 RIGHTS_PENDING 时禁止进入正式学习路径` | 门控 `eligibleForFormalPath=false`、`rightsPending=true`、失败门包含 `rightsStatus:RIGHTS_PENDING`；下载/嵌入策略均为 false；正式活动引用该资源校验失败 `RESOURCE_NOT_ELIGIBLE_FOR_FORMAL_PATH`；Repository 创建抛 `ContentValidationError` | 通过 |
| T08 | 资源审核条件全部通过时才允许准入 | `content.test.ts` › `T08 资源审核条件全部通过时才允许准入` | 五项均为 APPROVED 时 eligible=true、`failedGates=[]`；逐项将 source/rights/content/pedagogy/technical 置为未通过均拒绝；正式活动引用已通过资源时校验通过并出现在 `listEligibleFormalPathResources()` | 通过 |
| T09 | 来源缺失或未核实状态能被识别 | `content.test.ts` › `T09 来源缺失或未核实状态能被识别` | 当前 PENDING 来源产生 `SOURCE_UNVERIFIED` 告警；`findUnverifiedSources()` 返回 PENDING 来源且不含已验证内部基线；空 sourceIds 产生 `SOURCE_MISSING`；悬空来源产生 `REFERENCE_NOT_FOUND` | 通过 |
| T10 | 内容版本与 Schema 版本分离 | `content.test.ts` › `T10 内容版本与 Schema 版本分离` | `contentVersion=0.1.0` 与 `schemaVersion=1.0.0` 独立存在；修改内容版本不影响 Schema 校验；不支持的 Schema 版本产生 `SCHEMA_VERSION_UNSUPPORTED`；非法 SemVer 被 Schema 拒绝 | 通过 |
| T11 | 六个知识点可通过统一 Repository 查询 | `content.test.ts` › `T11 六个知识点可以通过统一 Repository 查询` | 统一 `courseRepository` / `createCourseRepository` 可按大小写路由 ID 与 order 查询 K1—K6；未知 ID 返回 undefined；来源、错误标签集合可查询；空业务集合返回空数组 | 通过 |
| T12 | TopicPage 能正确显示 K1—K6 | `src/features/lessons/TopicPage.test.tsx` › `T12 正确显示 K1—K6 的标题、学习目标与建设中状态`（6 个参数化用例） | `/learn/k1` 至 `/learn/k6` 均显示 h2 知识课堂、知识点编号与标题、全部学习目标、内容状态建设中与页面框架说明 | 通过（9/9 组件测试中包含） |
| T13 | 不存在的 topicId 显示安全错误状态 | `TopicPage.test.tsx` › `T13 不存在的 topicId 显示安全错误状态，不静默回退到其他知识点` | `/learn/not-a-topic` 显示未找到对应知识点、无效主题标识与不回退提示；不显示任何 K1—K6 标题或学习目标 | 通过 |
| T14 | 未完成内容不伪装成已完成课程 | `content.test.ts` › `T14 未完成内容在数据层不标记为 APPROVED 或已完成课程`；`TopicPage.test.tsx` › `T14 未完成内容明确显示建设中，不伪装成已完成课程` | 数据层 Course 与 K1—K6 均为 `UNDER_CONSTRUCTION`；题目/资源/活动/反应案例为空集合；页面显示“课程骨架 · 内容建设中”和“内容状态：建设中”，不出现已审核通过或已完成课程 | 通过 |
| T15 | 不存在任意 HTML 或动态脚本执行入口 | `content.test.ts` › `T15 不存在任意 HTML 或动态脚本执行入口`；`TopicPage.test.tsx` › `T15 主题标识中的 HTML 或脚本文本仅按纯文本渲染，不注入可执行元素` | Schema 拒绝 HTML 标题、HTML 描述与 `javascript:` URL；读取 14 个生产源码检查无 `dangerouslySetInnerHTML`、`innerHTML`、`outerHTML`、`insertAdjacentHTML`、`eval(`、`new Function(`、`document.write(`；恶意脚本路由参数仅文本显示且 DOM 无 script/img/iframe 元素 | 通过 |

## 门禁矩阵

| 门禁 | 本地 Worktree | GitHub 全新克隆 | 退出码 |
|---|---|---|---|
| `npm ci --no-fund --no-audit` | 通过 | 通过 | 0 / 0 |
| `npm run lint` | 通过 | 通过 | 0 / 0 |
| `npm run typecheck` | 通过 | 通过 | 0 / 0 |
| `npm run test` | 4 文件 / 51 测试通过 | 4 文件 / 51 测试通过 | 0 / 0 |
| `npm run build` | 通过 | 通过 | 0 / 0 |
| `npm run format:check` | 通过 | 通过 | 0 / 0 |
| `npm run test:e2e` | Chromium 12/12 通过 | Chromium 12/12 通过 | 0 / 0 |
| `npm run test:e2e:browsers` | Chrome+Edge 24/24 通过 | Chrome+Edge 24/24 通过 | 0 / 0 |

**测试统计：** 既有 Vitest 测试 29 个保持不变；新增 22 个（内容数据层 13 个 + TopicPage 组件 9 个）；总计 51 个通过。Playwright 既有 12 个 E2E 测试在 Chromium/Chrome/Edge 全部通过，本任务未新增或修改 E2E 文件。

**说明：** 上述结果为实际命令执行后的观察结果；测试通过不等于化学科学正确性审核或 ChatGPT 独立验收。