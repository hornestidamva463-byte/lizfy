import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../../test/renderApp';

describe('三大互动实验室与离子方程式构建器 (LIZ-MVP-004)', () => {
  it('LAB01 导电性实验室：切换 NaCl 固体/水溶液/铜丝并控制电源开关', async () => {
    const user = userEvent.setup();
    renderApp('/lab/conductivity');

    expect(screen.getByRole('heading', { level: 2, name: '导电性实验室' })).toBeInTheDocument();
    expect(screen.getByText(/灯泡不亮（缺乏自由移动的带电粒子）/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /氯化钠水溶液（NaCl\(aq\)）/ }));
    expect(screen.getByText(/灯泡明亮（存在大量自由移动的带电粒子）/)).toBeInTheDocument();
    expect(screen.getByText(/NaCl = Na\+ \+ Cl-/)).toBeInTheDocument();

    // 断开电源后灯泡灭，但提示电离粒子依然存在
    await user.click(screen.getByRole('button', { name: /电源开关：已闭合/ }));
    expect(screen.getByText(/电源已断开（灯泡不亮，但已电离的粒子依然存在）/)).toBeInTheDocument();

    // 切换铜丝并闭合电源，纠正“能导电就是电解质”误区
    await user.click(screen.getByRole('button', { name: /电源开关：已断开/ }));
    await user.click(screen.getByRole('button', { name: /铜丝（Cu\(s\)）/ }));
    expect(screen.getByText(/单质（既不是电解质也不是非电解质）/)).toBeInTheDocument();
  });

  it('LAB02 离子反应实验室：混合试剂观察沉淀/三式对照，以及不反应对照组', async () => {
    const user = userEvent.setup();
    renderApp('/lab/ionic-reaction');

    expect(screen.getByRole('heading', { level: 2, name: '离子反应实验室' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '混合试剂并观察现象' }));
    expect(screen.getByText(/三类方程式结构化对照/)).toBeInTheDocument();
    expect(screen.getByText(/发生离子反应 · 生成难溶性沉淀/)).toBeInTheDocument();

    // 切换到不反应对照组（NaCl + KNO3）
    await user.click(
      screen.getByRole('button', { name: /氯化钠溶液与硝酸钾溶液（对照组：不反应）/ }),
    );
    await user.click(screen.getByRole('button', { name: '混合试剂并观察现象' }));
    expect(screen.getByText(/未发生离子反应 · 离子可大量共存/)).toBeInTheDocument();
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
    expect(screen.getByText('Ba2+ + SO4^2- = BaSO4↓')).toBeInTheDocument();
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
    expect(screen.getByText('Ba2+ + 2 OH- + 2 H+ + SO4^2- = BaSO4↓ + 2 H2O')).toBeInTheDocument();
  });
});
