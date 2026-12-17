import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../../test/renderApp';

describe('互动实验室关闭与离子方程式构建器 (LIZ-MVP-021)', () => {
  it.each([
    { path: '/lab/conductivity', closedTitle: '导电性实验室' },
    { path: '/lab/ionic-reaction', closedTitle: '离子反应实验室' },
  ])('LAB01/LAB02 互动实验室已关闭：访问 $path 安全重定向至首页', ({ path, closedTitle }) => {
    renderApp(path);
    expect(screen.getByRole('heading', { level: 1, name: '首页' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 2, name: closedTitle })).not.toBeInTheDocument();
  });

  it('LAB03 离子方程式构建器：完成“写→拆→删→查”四步并拦截错误拆写与漏删', async () => {
    const user = userEvent.setup();
    renderApp('/practice/equation-builder');

    expect(screen.getByRole('heading', { level: 2, name: '离子方程式构建器' })).toBeInTheDocument();

    // Step 1 -> Step 2
    await user.click(screen.getByRole('button', { name: '确认无误，进入第 2 步（拆）' }));

    // 故意把 BaSO4↓ 选成“拆成离子”触发纠错
    const splitButtons = screen.getAllByRole('button', { name: '拆成离子' });
    const keepButtons = screen.getAllByRole('button', { name: '保留化学式' });
    expect(splitButtons).toHaveLength(4);

    // EB-01: Na2SO4(拆), BaCl2(拆), BaSO4↓(先错选拆), 2 NaCl(拆)
    await user.click(splitButtons[0]);
    await user.click(splitButtons[1]);
    await user.click(splitButtons[2]);
    await user.click(splitButtons[3]);
    await user.click(screen.getByRole('button', { name: '核对拆写并进入第 3 步（删）' }));
    expect(screen.getByRole('alert')).toHaveTextContent(/BaSO4↓/);

    // 修正 BaSO4↓ 为保留化学式 -> 进入 Step 3
    await user.click(keepButtons[2]);
    await user.click(screen.getByRole('button', { name: '核对拆写并进入第 3 步（删）' }));
    expect(screen.getByText(/第 3 步（删）/)).toBeInTheDocument();

    // 勾选 2 Na+ 和 2 Cl- 旁观离子 -> 进入 Step 4
    await user.click(screen.getByRole('button', { name: '2 Na+' }));
    await user.click(screen.getByRole('button', { name: '2 Cl-' }));
    await user.click(screen.getByRole('button', { name: '核对删去并进入第 4 步（查）' }));

    expect(screen.getByText(/第 4 步（查）：构建完成/)).toBeInTheDocument();
    expect(
      screen.getByText(
        (_c, el) => el?.tagName === 'SPAN' && el.textContent === 'Ba2+ + SO42- = BaSO4↓',
      ),
    ).toBeInTheDocument();
  });

  it('LAB04 离子方程式构建器：无旁观离子题（H2SO4 + Ba(OH)2）支持零删去直接通过', async () => {
    const user = userEvent.setup();
    renderApp('/practice/equation-builder');

    await user.click(screen.getByRole('button', { name: /稀硫酸与氢氧化钡溶液反应/ }));
    await user.click(screen.getByRole('button', { name: '确认无误，进入第 2 步（拆）' }));

    const splitButtons = screen.getAllByRole('button', { name: '拆成离子' });
    const keepButtons = screen.getAllByRole('button', { name: '保留化学式' });
    // H2SO4(拆), Ba(OH)2(拆), BaSO4↓(保), 2 H2O(保)
    await user.click(splitButtons[0]);
    await user.click(splitButtons[1]);
    await user.click(keepButtons[2]);
    await user.click(keepButtons[3]);
    await user.click(screen.getByRole('button', { name: '核对拆写并进入第 3 步（删）' }));

    // 不勾选任何离子直接核对通过
    await user.click(screen.getByRole('button', { name: '核对删去并进入第 4 步（查）' }));
    expect(
      screen.getByText(
        (_c, el) =>
          el?.tagName === 'SPAN' &&
          el.textContent === 'Ba2+ + 2 OH- + 2 H+ + SO42- = BaSO4↓ + 2 H2O',
      ),
    ).toBeInTheDocument();
  });
});
