import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../test/renderApp';
import { mainNavigation, utilityNavigation } from './navigation';

const placeholderRoutes = [
  {
    path: '/lab/conductivity',
    pageTitle: '导电性实验室',
    heading: '导电性实验室',
    note: '暂不提供物质选择',
  },
  {
    path: '/lab/ionic-reaction',
    pageTitle: '离子反应实验室',
    heading: '离子反应实验室',
    note: '暂不提供试剂混合',
  },
  {
    path: '/practice/equation-builder',
    pageTitle: '离子方程式构建器',
    heading: '离子方程式构建器',
    note: '暂不提供题目',
  },
] as const;

const implementedFeatureRoutes = [
  {
    path: '/start',
    pageTitle: '学习入口',
    heading: '学习入口',
    marker: '我已经学过《离子反应》，先做知识诊断',
  },
  {
    path: '/diagnostic',
    pageTitle: '知识诊断',
    heading: '知识诊断',
    marker: '选择诊断范围',
  },
  {
    path: '/path',
    pageTitle: '学习路径',
    heading: '学习路径',
    marker: 'K1',
  },
  {
    path: '/learn/k2',
    pageTitle: '知识课堂',
    heading: '知识课堂',
    marker: '核心概念精讲',
  },
  {
    path: '/assessment/final',
    pageTitle: '章节测试',
    heading: '章节测试',
    marker: '全章综合测试',
  },
  {
    path: '/report',
    pageTitle: '学习报告',
    heading: '学习报告',
    marker: '暂无学习与测评记录',
  },
  {
    path: '/settings/data',
    pageTitle: '本地数据管理',
    heading: '本地数据管理',
    marker: '导出学习记录（JSON）',
  },
] as const;

describe('页面路由与核心功能入口', () => {
  it.each(placeholderRoutes)(
    '$path 渲染实验室占位页面与页面标题',
    ({ path, pageTitle, heading, note }) => {
      renderApp(path);

      expect(screen.getByRole('heading', { level: 1, name: pageTitle })).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 2, name: heading })).toBeInTheDocument();
      expect(
        screen.getByText('当前为页面框架，具体学习功能将在后续阶段实现。'),
      ).toBeInTheDocument();
      expect(screen.getByText(new RegExp(note))).toBeInTheDocument();
      expect(document.title).toBe(`${pageTitle} | lizfy`);
    },
  );

  it.each(implementedFeatureRoutes)(
    '$path 渲染已实现的功能页面与页面标题',
    ({ path, pageTitle, heading, marker }) => {
      renderApp(path);

      expect(screen.getByRole('heading', { level: 1, name: pageTitle })).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 2, name: heading })).toBeInTheDocument();
      expect(
        screen.queryByText('当前为页面框架，具体学习功能将在后续阶段实现。'),
      ).not.toBeInTheDocument();
      expect(screen.getAllByText(new RegExp(marker)).length).toBeGreaterThan(0);
      expect(document.title).toBe(`${pageTitle} | lizfy`);
    },
  );

  it('首页显示产品简介、开始学习入口和版本说明，不展示虚构学习数据', async () => {
    const user = userEvent.setup();
    renderApp('/');

    expect(screen.getByRole('heading', { level: 1, name: '首页' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: '把宏观现象与微观离子变化连起来' }),
    ).toBeInTheDocument();
    expect(screen.getByText('当前为页面框架，具体学习功能将在后续阶段实现。')).toBeInTheDocument();

    const main = screen.getByRole('main');
    const startLink = within(main).getByRole('link', { name: '开始学习' });
    expect(startLink).toHaveAttribute('href', '/start');

    expect(within(main).queryByRole('progressbar')).not.toBeInTheDocument();
    expect(main.textContent ?? '').not.toMatch(/\d+\s*%/);
    expect(main.textContent ?? '').not.toMatch(/掌握率\s*[:：]?\s*\d/);
    expect(main.textContent ?? '').not.toMatch(/正确率\s*[:：]?\s*\d/);

    await user.click(startLink);
    expect(screen.getByRole('heading', { level: 1, name: '学习入口' })).toBeInTheDocument();
  });

  it('未知路由显示友好的 404 页面，并可返回首页', async () => {
    const user = userEvent.setup();
    renderApp('/unknown-route');

    expect(screen.getByRole('heading', { level: 1, name: '页面未找到' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: '没有找到这个页面' })).toBeInTheDocument();
    expect(document.title).toBe('页面未找到 | lizfy');

    await user.click(screen.getByRole('link', { name: '返回首页' }));
    expect(screen.getByRole('heading', { level: 1, name: '首页' })).toBeInTheDocument();
  });

  it('深层路由刷新等价场景下仍匹配对应页面与标题', () => {
    renderApp('/learn/any-topic');
    expect(screen.getByRole('heading', { level: 2, name: '知识课堂' })).toBeInTheDocument();
    expect(screen.getByText(/当前主题标识为「any-topic」/)).toBeInTheDocument();
  });
});

describe('侧边栏导航', () => {
  it('提供全部主导航与辅助导航链接', () => {
    renderApp('/');
    const mainNav = screen.getByRole('navigation', { name: '主导航' });
    const utilityNav = screen.getByRole('navigation', { name: '辅助导航' });

    for (const item of mainNavigation) {
      const link = within(mainNav).getByRole('link', { name: item.label });
      expect(link).toHaveAttribute('href', item.to);
    }

    for (const item of utilityNavigation) {
      const link = within(utilityNav).getByRole('link', { name: item.label });
      expect(link).toHaveAttribute('href', item.to);
    }
  });

  const activeCases = [
    { path: '/', activeLabel: '首页' },
    { path: '/start', activeLabel: '开始学习' },
    { path: '/path', activeLabel: '学习路径' },
    { path: '/learn/k3', activeLabel: '知识课堂' },
    { path: '/lab/conductivity', activeLabel: '互动实验室' },
    { path: '/lab/ionic-reaction', activeLabel: '互动实验室' },
    { path: '/practice/equation-builder', activeLabel: '题目练习' },
    { path: '/report', activeLabel: '学习报告' },
    { path: '/settings/data', activeLabel: '本地数据管理' },
  ] as const;

  it.each(activeCases)('$path 时仅 $activeLabel 处于 active 状态', ({ path, activeLabel }) => {
    renderApp(path);
    const sidebar = screen.getByRole('complementary', { name: '侧边栏' });
    const allNavLinks = within(sidebar).getAllByRole('link');

    for (const link of allNavLinks) {
      if (link.textContent?.trim() === activeLabel) {
        expect(link).toHaveAttribute('aria-current', 'page');
      } else {
        expect(link).not.toHaveAttribute('aria-current');
      }
    }
  });

  it('尾部斜杠不影响 active 状态匹配', () => {
    renderApp('/report/');
    expect(screen.getByRole('link', { name: '学习报告' })).toHaveAttribute('aria-current', 'page');
  });

  it('未知路由不错误高亮任何导航项', () => {
    renderApp('/learn/unknown/extra');
    const sidebar = screen.getByRole('complementary', { name: '侧边栏' });
    for (const link of within(sidebar).getAllByRole('link')) {
      expect(link).not.toHaveAttribute('aria-current');
    }
  });
});

describe('桌面端提示', () => {
  it('提供小于 1024 px 时展示的电脑端访问提示', () => {
    renderApp('/');
    expect(screen.getByText('请使用电脑端访问 lizfy')).toBeInTheDocument();
    expect(screen.getByText(/暂不提供手机和平板布局/)).toBeInTheDocument();
  });
});
