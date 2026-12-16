# lizfy 第一版技术架构方案

**状态：APPROVED BASELINE — 作为 LIZ-MVP 实施基线，未经项目所有者授权不得擅自改变冻结决策。**
**产品形态：桌面网页（电脑端独立网页学习系统，目标浏览器为桌面 Chrome / Edge）。**
**课程：人教版2019年版必修第一册第一章第二节“离子反应”。**

## 0. 已批准基线（冻结决策）

以下决策已获项目所有者批准，作为 MVP 实施基线；未经授权不得擅自替换或改变：

- 前端技术栈：React + TypeScript + Vite；
- 前端架构：单页应用（SPA）；
- 数据策略：本地优先（local-first）；
- 学习记录：IndexedDB 本地保存学习进度、答题记录和错题；
- 路由：React Router；
- 自动化测试：Vitest + Playwright（单元/组件测试与端到端测试）；
- 目标浏览器：桌面 Chrome / Edge；
- 第一版不设后端、用户账号、云同步和生成式 AI。

## 1. 架构决策摘要

第一版采用已批准的前端单页应用（SPA）与本地优先（local-first）架构：

- React + TypeScript + Vite；
- React Router 管理页面路由；
- CSS Modules + CSS variables；MVP 不引入 Tailwind，保持样式依赖简单；
- React Context + reducer 管理学习流程状态；MVP 不引入 Zustand，避免过早增加状态管理依赖；
- IndexedDB 保存学习进度、答题记录和错题，可用 Dexie 封装；
- JSON/TypeScript 数据文件保存课程、题库、知识点、互动实验配置和资源元数据；
- SVG/CSS 实现第一版二维粒子动画；
- Vitest + Testing Library + Playwright 建立自动化测试。

**不建议第一版采用 Next.js SSR 或引入独立后端。** 当前产品不需要服务端渲染、账号体系或云端业务逻辑。SPA 可降低部署与 hydration 复杂度，便于先验证学习流程和互动教学。

## 2. 技术选型与边界

| 层 | 基线方案 | 决策说明 |
|---|---|---|
| UI 框架 | React | 适合组件化课程、实验和题目交互 |
| 构建工具 | Vite | 前端 SPA，构建与开发链路简单 |
| 语言 | TypeScript strict | 对题库、离子、物质、反应模型建立类型约束 |
| 路由 | React Router | 管理首页、学习路径、课程、实验、测试和报告 |
| 样式 | CSS Modules + CSS variables | MVP 统一样式体系，不叠加 Tailwind |
| 状态 | React Context + reducer | MVP 不引入额外状态管理库 |
| 本地持久化 | IndexedDB + Dexie（可选） | 记录进度、答题、错题和会话 |
| 临时偏好 | localStorage | 仅存主题、上次页面等轻量偏好 |
| 内容数据 | JSON + TypeScript schema | 课程内容与程序组件分离 |
| 数据校验 | Zod | 开发/构建时校验题库与内容结构 |
| 化学公式 | MathJax + mhchem（候选） | 先验证化学式、上下标、离子电荷和反应式显示 |
| 动画 | SVG + CSS | 粒子数量有限时优先使用 SVG，便于清晰显示与测试 |
| 单元测试 | Vitest + Testing Library | 规则、状态和组件测试 |
| E2E | Playwright | 真实浏览器完整学习路径测试 |
| 代码质量 | ESLint + Prettier + TypeScript | lint、格式和类型门禁 |
| CI | GitHub Actions | 自动执行 lint、typecheck、test、build |

版本策略：
- 使用 Node.js 当前受支持的 LTS 版本；项目启动时记录实际 Node/npm 版本。
- 使用 npm 管理依赖，并提交 package-lock.json。
- 提交 lockfile，固定依赖解析结果。
- 不在文档中提前猜测依赖的最新补丁版本；初始化时核验兼容版本并记录。
- 不因单一资源临时引入大型框架或不必要的付费服务。

## 3. 系统结构

    Browser（Desktop）
    └── lizfy SPA
        ├── Presentation
        │   ├── AppShell / Sidebar / Header
        │   ├── Home / Onboarding
        │   ├── Diagnostic / LearningPath
        │   ├── LessonViewer / ResourceViewer
        │   ├── VirtualLabs
        │   ├── EquationBuilder
        │   └── Assessment / Report
        ├── Application
        │   ├── LearningPathService
        │   ├── DiagnosticEngine
        │   ├── AssessmentEngine
        │   └── ProgressService
        ├── Domain
        │   ├── Curriculum / Topic / LearningObjective
        │   ├── Question / Answer / MisconceptionTag
        │   ├── Ion / Species / AqueousSolution
        │   └── ReactionScenario / IonicEquation / ValidationResult
        ├── Content
        │   ├── course / topics / questions
        │   ├── reactions / resources
        └── Infrastructure
            ├── IndexedDB
            ├── Local Export / Import
            └── Test Fixtures

## 4. 建议目录结构

    src/
    ├── app/
    │   ├── router/
    │   ├── layouts/
    │   └── providers/
    ├── components/
    │   ├── ui/
    │   ├── chemistry/
    │   └── learning/
    ├── features/
    │   ├── onboarding/
    │   ├── diagnostic/
    │   ├── learning-path/
    │   ├── lessons/
    │   ├── conductivity-lab/
    │   ├── ionic-reaction-lab/
    │   ├── equation-builder/
    │   ├── assessment/
    │   └── report/
    ├── domain/
    │   ├── chemistry/
    │   ├── curriculum/
    │   └── assessment/
    ├── content/
    │   ├── course/
    │   ├── topics/
    │   ├── questions/
    │   ├── reactions/
    │   └── resources/
    ├── infrastructure/
    │   ├── persistence/
    │   └── export/
    ├── styles/
    └── test/

## 5. 化学领域模型与科学性边界

### 5.1 不开发通用化学反应求解器

第一版只实现经过审核的典型反应场景。每个场景以结构化数据描述：
- 反应物及其状态；
- 溶液中的离子种类与计量关系；
- 预测选项；
- 宏观实验现象；
- 微观粒子变化；
- 完整化学方程式；
- 完整离子方程式；
- 旁观离子；
- 反应条件与解释；
- 对应知识点和错误标签。

不根据任意输入的化学式自动推断所有反应。未配置的组合显示“当前模拟库未收录”，不得臆测反应结果。

### 5.2 粒子模型要求

- 粒子图是教学模型，不代表真实尺度或精确浓度时必须明确标注。
- 粒子数和反应计量关系一致。
- 反应前后元素、电荷和物质去向可核对。
- 水合离子、沉淀和旁观离子要有明确图例。
- 颜色不能成为区分离子的唯一方式，需配合符号/标签。
- 模拟实验明确标记“虚拟模拟”，不得伪装成真实实验影像。

### 5.3 离子方程式构建器

第一版使用结构化步骤和预设题目：
1. 写出正确的化学方程式；
2. 判断可拆写的物质；
3. 删除旁观离子；
4. 检查原子守恒、电荷守恒和物质状态。

不在 MVP 中实现任意自由文本化学式的完整解析器。自由输入可作为后续增强项。

## 6. 诊断与学习状态

诊断采用可解释的规则，不使用机器学习或生成式 AI 判定掌握度。

每道题至少包含：
- questionId、topicId、difficulty、questionType；
- stem、options/answerSchema；
- correctAnswer、explanation；
- misconceptionTags；
- source/provenance；
- scoringRule。

每个知识点先给 2 道诊断题；结果不一致或置信度不足时再追加第 3 道。状态仅使用：
- NOT_CHECKED（尚未检测）；
- LIKELY_MASTERED（初步掌握）；
- NEEDS_REVIEW（需要补学）；
- UNCERTAIN（证据不足）。

小样本诊断不得显示“已经完全掌握”等绝对结论。学习后使用不同题目复测。

## 7. 本地数据与隐私

第一版不设账号、不建立服务器端学生档案：
- IndexedDB 保存匿名本地学习记录；
- 不要求学生输入姓名、学校、手机号或邮箱；
- 不默认上传答题数据或行为分析；
- 提供本地数据导出、导入和清除；
- 明确提示：清除浏览器站点数据可能导致学习记录丢失；
- 不在仓库或日志中保存学生真实身份信息。

如未来加入云同步、AI 服务或教师端，必须另立数据保护设计，明确知情同意、数据最小化、访问控制、保留期限和删除机制，并取得用户授权。

## 8. 资源接入策略

- 资源先登记、审核，再集成。
- 版权状态未确认的资源只保留来源链接，不下载、不镜像、不打包。
- 优先使用自制 SVG/HTML 互动模型和具有明确许可的资源。
- 第三方视频优先外链或在许可允许时嵌入；不得因可播放就认定可以再分发。
- 外部 iframe 必须有域名白名单、标题、加载失败提示和退出方式。
- 不允许外部资源遮蔽核心教学文本和题目。

## 9. 桌面端目标

- 主要目标浏览器：桌面版 Chrome、Edge。
- 设计基准：1440×900；回归视口至少 1280×800 和 1024×768。
- MVP 不承诺手机和平板适配；低于最小桌面宽度时显示“请使用电脑端打开”的提示，不强行压缩为移动布局。
- 键盘操作、焦点状态、文字缩放和化学公式可读性纳入桌面可用性测试。

## 10. MVP 不做的事情

- 不做 Android/iOS App；
- 不做手机端响应式适配；
- 不做学生账号、班级和教师管理后台；
- 不做云端同步；
- 不接入生成式 AI；
- 不做通用化学反应预测引擎；
- 不覆盖整本必修一或其他章节；
- 不引入付费 API、付费媒体或未经许可的第三方素材；
- 不在未验收前公开发布或部署。

## 11. 主要技术风险与验证

| 风险 | 验证方式 | 处理原则 |
|---|---|---|
| 化学公式显示异常 | 真实桌面浏览器测试上下标、电荷、箭头和沉淀符号 | 先完成公式组件技术验证再铺内容 |
| 粒子模型与化学计量不一致 | 每个反应场景配套守恒测试和人工审核 | 反应数据与动画状态分离 |
| IndexedDB 数据损坏/版本变化 | 数据库版本迁移、导出/导入、刷新回归 | 保留 schema version 和迁移脚本 |
| 外部资源失效或被阻止 | 网络失败、iframe 失败测试 | 核心学习路径不依赖单一外部资源 |
| 诊断结果过度承诺 | 规则测试和报告文案审核 | 使用“初步掌握/需要补学”等谨慎表述 |
| 课程内容超出教材 | 教材映射逐项核验 | 核心与拓展内容标签分开 |

## 12. 架构批准状态

项目所有者已批准以下基线决策，技术架构状态为 **APPROVED BASELINE**，作为 LIZ-MVP 任务的实施基线；未经授权不得擅自改变以下冻结决策：

- React + TypeScript + Vite；
- 前端 SPA、本地优先；
- 第一版不设后端、账号、云同步和生成式 AI；
- 桌面 Chrome / Edge 为目标环境；
- IndexedDB 本地保存学习进度、答题记录和错题；
- React Router 管理页面路由；
- Vitest + Playwright 建立自动化测试；
- 课程范围仍限于离子反应章节。

如确需调整冻结决策，须另行提出架构变更说明，经项目所有者批准后方可实施，不得在普通任务中自行替换。
