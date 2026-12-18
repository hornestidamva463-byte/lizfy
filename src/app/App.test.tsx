import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../test/renderApp';
import { mainNavigation } from './navigation';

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
    path: '/practice',
    pageTitle: '题目练习',
    heading: '题目练习',
    marker: '按知识点与难度筛选练习范围',
  },
  {
    path: '/practice/equation-builder',
    pageTitle: '离子方程式构建器',
    heading: '离子方程式构建器',
    marker: '选择构建题',
  },
  {
    path: '/post-test',
    pageTitle: '学后测试',
    heading: '学后测试',
    marker: '学后定向后测',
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
] as const;

describe('页面路由与全部功能页面', () => {
  it.each(implementedFeatureRoutes)(
    '$path 渲染已实现的功能页面与页面标题，不再显示占位提示',
    ({ path, pageTitle, heading, marker }) => {
      renderApp(path);

      expect(screen.getByRole('heading', { level: 1, name: pageTitle })).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 2, name: heading })).toBeInTheDocument();
      expect(
        screen.queryByText('当前为页面框架，具体学习功能将在后续阶段实现。'),
      ).not.toBeInTheDocument();
      expect(screen.getAllByText(new RegExp(marker)).length).toBeGreaterThan(0);
      expect(document.title).toBe(`${pageTitle} | 离析课堂 LixiLab`);
    },
  );

  it('首页显示产品简介与突出的开始学习入口，隐藏核心模块卡片且无记录时不展示虚构学习数据', async () => {
    const user = userEvent.setup();
    renderApp('/');

    expect(screen.getByRole('heading', { level: 1, name: '首页' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: '把宏观现象与微观离子变化连起来' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/本机尚未产生学习记录/)).toBeInTheDocument();

    const main = screen.getByRole('main');
    const startLink = within(main).getByRole('link', { name: '开始学习' });
    expect(startLink).toHaveAttribute('href', '/start');
    expect(
      within(main).queryByRole('heading', { name: '核心学习与练习模块' }),
    ).not.toBeInTheDocument();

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
    expect(document.title).toBe('页面未找到 | 离析课堂 LixiLab');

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
  it('提供全部主导航链接且不在学生端显示本地数据管理', () => {
    renderApp('/');
    const mainNav = screen.getByRole('navigation', { name: '主导航' });

    for (const item of mainNavigation) {
      const link = within(mainNav).getByRole('link', { name: item.label });
      expect(link).toHaveAttribute('href', item.to);
    }

    expect(screen.queryByRole('link', { name: '本地数据管理' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: '互动实验室' })).not.toBeInTheDocument();
  });

  it('直接访问 /settings/data 时安全重定向回首页，防止学生误删数据', () => {
    renderApp('/settings/data');
    expect(screen.getByRole('heading', { level: 1, name: '首页' })).toBeInTheDocument();
    expect(screen.queryByText('清空全部本地学习记录')).not.toBeInTheDocument();
  });

  it.each([
    { path: '/lab/conductivity', closedTitle: '导电性实验室' },
    { path: '/lab/ionic-reaction', closedTitle: '离子反应实验室' },
  ])('直接访问已关闭的 $path 时安全重定向回首页', ({ path, closedTitle }) => {
    renderApp(path);
    expect(screen.getByRole('heading', { level: 1, name: '首页' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 2, name: closedTitle })).not.toBeInTheDocument();
  });

  const activeCases = [
    { path: '/', activeLabel: '首页' },
    { path: '/start', activeLabel: '开始学习' },
    { path: '/path', activeLabel: '学习路径' },
    { path: '/learn/k3', activeLabel: '知识课堂' },
    { path: '/practice', activeLabel: '题目练习' },
    { path: '/practice/equation-builder', activeLabel: '题目练习' },
    { path: '/post-test', activeLabel: '学后测试' },
    { path: '/assessment/final', activeLabel: '学后测试' },
    { path: '/report', activeLabel: '学习报告' },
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
    expect(screen.getByText('请使用电脑端访问离析课堂')).toBeInTheDocument();
    expect(screen.getByText(/暂不提供手机和平板布局/)).toBeInTheDocument();
  });
});
