import type { RouteObject } from 'react-router-dom';
import { AppShell } from './AppShell';
import { AssessmentPage } from '../features/assessment/AssessmentPage';
import { ConductivityLabPage } from '../features/conductivity-lab/ConductivityLabPage';
import { DataSettingsPage } from '../features/data-settings/DataSettingsPage';
import { DiagnosticPage } from '../features/diagnostic/DiagnosticPage';
import { EquationBuilderPage } from '../features/equation-builder/EquationBuilderPage';
import { HomePage } from '../features/home/HomePage';
import { IonicReactionLabPage } from '../features/ionic-reaction-lab/IonicReactionLabPage';
import { LearningPathPage } from '../features/learning-path/LearningPathPage';
import { TopicPage } from '../features/lessons/TopicPage';
import { NotFoundPage } from '../features/not-found/NotFoundPage';
import { ReportPage } from '../features/report/ReportPage';
import { StartPage } from '../features/start/StartPage';
import { TeacherConsolePage } from '../features/teacher-console/TeacherConsolePage';

export const appRoutes: RouteObject[] = [
  {
    path: '/teacher-console',
    element: <TeacherConsolePage />,
    handle: { title: '教师学习时长后台' },
  },
  {
    element: <AppShell />,
    children: [
      { index: true, element: <HomePage />, handle: { title: '首页' } },
      { path: 'start', element: <StartPage />, handle: { title: '学习入口' } },
      { path: 'diagnostic', element: <DiagnosticPage />, handle: { title: '知识诊断' } },
      { path: 'path', element: <LearningPathPage />, handle: { title: '学习路径' } },
      { path: 'learn/:topicId', element: <TopicPage />, handle: { title: '知识课堂' } },
      {
        path: 'lab/conductivity',
        element: <ConductivityLabPage />,
        handle: { title: '导电性实验室' },
      },
      {
        path: 'lab/ionic-reaction',
        element: <IonicReactionLabPage />,
        handle: { title: '离子反应实验室' },
      },
      {
        path: 'practice/equation-builder',
        element: <EquationBuilderPage />,
        handle: { title: '离子方程式构建器' },
      },
      {
        path: 'assessment/final',
        element: <AssessmentPage />,
        handle: { title: '章节测试' },
      },
      { path: 'report', element: <ReportPage />, handle: { title: '学习报告' } },
      {
        path: 'settings/data',
        element: <DataSettingsPage />,
        handle: { title: '本地数据管理' },
      },
      { path: '*', element: <NotFoundPage />, handle: { title: '页面未找到' } },
    ],
  },
];
