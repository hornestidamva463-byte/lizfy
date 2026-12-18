import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../../test/renderApp';

describe('全章题目练习中心 (LIZ-MVP-024)', () => {
  it('默认展示 K1—K7 全章题库筛选与 86 道习题，支持按知识点筛选与即时核对', async () => {
    const user = userEvent.setup();
    renderApp('/practice');

    expect(screen.getByRole('heading', { level: 1, name: '题目练习' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: '题目练习' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /全部 K1—K7（86）/ })).toBeInTheDocument();

    // 筛选 K1 知识点
    await user.click(screen.getByRole('button', { name: /K1 物质导电性与电解质概念（16）/ }));
    expect(screen.getByText(/下列物质中，属于电解质的是哪一项/)).toBeInTheDocument();

    // 作答第一题并即时核对
    const radios = screen.getAllByRole('radio');
    await user.click(radios[2]); // C. 干燥的氯化钠固体（NaCl）
    const checkButtons = screen.getAllByRole('button', { name: '核对本题' });
    await user.click(checkButtons[0]);
    expect(screen.getByRole('status')).toHaveTextContent(/回答正确/);
  });

  it('支持切换至错题本巩固与内置离子方程式构建器标签', async () => {
    const user = userEvent.setup();
    renderApp('/practice');

    await user.click(screen.getByRole('tab', { name: /错题本巩固/ }));
    expect(screen.getByText('当前错题本暂无待巩固错题')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /离子方程式构建器/ }));
    expect(screen.getByRole('heading', { level: 3, name: '选择构建题' })).toBeInTheDocument();
  });

  it('支持题库关键词搜索、表格题原卷布局渲染与第 86 题选项行内微粒配图还原', async () => {
    const user = userEvent.setup();
    renderApp('/practice');

    const searchInput = screen.getByLabelText('搜索题库题目');
    await user.type(searchInput, 'Q-IMP-51');

    expect(screen.getByText('当前匹配 1 / 86 题')).toBeInTheDocument();
    const stemImg = document.querySelector('img[src="/images/questions/q-imp-51-nacl-micro.png"]');
    const inlineOptImg = document.querySelector(
      'label img[src="/images/questions/q-imp-51-hydrated-cl.png"]',
    );
    expect(stemImg).toBeInTheDocument();
    expect(inlineOptImg).toBeInTheDocument();

    // 清空搜索并筛选表格题
    await user.click(screen.getByRole('button', { name: '清空搜索' }));
    await user.click(screen.getByRole('button', { name: '📊 表格题' }));
    expect(screen.getByText('当前匹配 2 / 86 题')).toBeInTheDocument();
    expect(document.querySelectorAll('table').length).toBe(2);
    expect(screen.getByText('冰水混合物')).toBeInTheDocument();
    expect(screen.getByText('溶液变红')).toBeInTheDocument();
  });
});
