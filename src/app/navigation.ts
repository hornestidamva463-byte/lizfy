import type { IconName } from '../components/ui/Icon';

export interface NavItem {
  label: string;
  to: string;
  icon: IconName;
  isActive: (pathname: string) => boolean;
}

function normalizePath(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith('/')) {
    return pathname.slice(0, -1);
  }
  return pathname;
}

const isHome = (pathname: string) => normalizePath(pathname) === '/';
const isStart = (pathname: string) => normalizePath(pathname) === '/start';
const isLearningPath = (pathname: string) => normalizePath(pathname) === '/path';
const isLesson = (pathname: string) => /^\/learn\/[^/]+$/.test(normalizePath(pathname));
const isLab = (pathname: string) =>
  /^\/lab\/(conductivity|ionic-reaction)$/.test(normalizePath(pathname));
const isPractice = (pathname: string) => normalizePath(pathname) === '/practice/equation-builder';
const isReport = (pathname: string) => normalizePath(pathname) === '/report';
const isDataSettings = (pathname: string) => normalizePath(pathname) === '/settings/data';

export const mainNavigation: NavItem[] = [
  { label: '首页', to: '/', icon: 'home', isActive: isHome },
  { label: '开始学习', to: '/start', icon: 'start', isActive: isStart },
  { label: '学习路径', to: '/path', icon: 'path', isActive: isLearningPath },
  { label: '知识课堂', to: '/learn/k1', icon: 'lesson', isActive: isLesson },
  { label: '互动实验室', to: '/lab/ionic-reaction', icon: 'lab', isActive: isLab },
  { label: '题目练习', to: '/practice/equation-builder', icon: 'practice', isActive: isPractice },
  { label: '学习报告', to: '/report', icon: 'report', isActive: isReport },
];

export const utilityNavigation: NavItem[] = [
  {
    label: '本地数据管理',
    to: '/settings/data',
    icon: 'data',
    isActive: isDataSettings,
  },
];
