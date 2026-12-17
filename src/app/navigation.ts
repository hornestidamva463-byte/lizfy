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
const isPractice = (pathname: string) =>
  /^\/practice(\/equation-builder)?$/.test(normalizePath(pathname));
const isPostTest = (pathname: string) => {
  const normalized = normalizePath(pathname);
  return normalized === '/post-test' || normalized === '/assessment/final';
};
const isReport = (pathname: string) => normalizePath(pathname) === '/report';

export const mainNavigation: NavItem[] = [
  { label: '首页', to: '/', icon: 'home', isActive: isHome },
  { label: '开始学习', to: '/start', icon: 'start', isActive: isStart },
  { label: '学习路径', to: '/path', icon: 'path', isActive: isLearningPath },
  { label: '知识课堂', to: '/learn/k1', icon: 'lesson', isActive: isLesson },
  { label: '题目练习', to: '/practice', icon: 'practice', isActive: isPractice },
  { label: '学后测试', to: '/post-test', icon: 'lab', isActive: isPostTest },
  { label: '学习报告', to: '/report', icon: 'report', isActive: isReport },
];

export const utilityNavigation: NavItem[] = [];
