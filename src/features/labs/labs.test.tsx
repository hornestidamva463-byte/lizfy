import { screen } from '@testing-library/react';
import { renderApp } from '../../test/renderApp';

describe('已关闭模块安全重定向 (互动实验室与题目练习)', () => {
  it.each([
    { path: '/lab/conductivity', closedTitle: '导电性实验室' },
    { path: '/lab/ionic-reaction', closedTitle: '离子反应实验室' },
    { path: '/practice', closedTitle: '题目练习' },
    { path: '/practice/equation-builder', closedTitle: '离子方程式构建器' },
  ])('访问已关闭的 $path 安全重定向至首页', ({ path, closedTitle }) => {
    renderApp(path);
    expect(screen.getByRole('heading', { level: 1, name: '首页' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 2, name: closedTitle })).not.toBeInTheDocument();
  });
});
