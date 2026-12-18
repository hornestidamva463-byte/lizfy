import { screen } from '@testing-library/react';
import { renderApp } from '../../test/renderApp';

describe('题目练习模块已取消并安全重定向', () => {
  it.each([
    { path: '/practice', closedHeading: '题目练习' },
    { path: '/practice/equation-builder', closedHeading: '离子方程式构建器' },
  ])('访问已取消的 $path 时安全重定向回首页', ({ path, closedHeading }) => {
    renderApp(path);
    expect(screen.getByRole('heading', { level: 1, name: '首页' })).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { level: 2, name: closedHeading }),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: '题目练习' })).not.toBeInTheDocument();
  });
});
