import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../../test/renderApp';

describe('全章题目练习中心 (LIZ-MVP-024)', () => {
  it('默认展示 K1—K7 全章题库筛选与 83 道习题，支持按知识点筛选与即时核对', async () => {
    const user = userEvent.setup();
    renderApp('/practice');

    expect(screen.getByRole('heading', { level: 1, name: '题目练习' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: '题目练习' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /全部 K1—K7（83）/ })).toBeInTheDocument();

    // 筛选 K1 知识点
    await user.click(screen.getByRole('button', { name: /K1 物质导电性与电解质概念（14）/ }));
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
});
