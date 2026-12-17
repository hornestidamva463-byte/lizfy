import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../../test/renderApp';

describe('教师后台题库管理功能 (LIZ-MVP-026)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  it('解锁教师后台后可切换至题库管理，查看 83 道已分类题库（含 48 道专项导入题）', async () => {
    const user = userEvent.setup();
    renderApp('/teacher-console');

    await user.type(screen.getByLabelText('访问口令'), '2026');
    await user.click(screen.getByRole('button', { name: '进入教师后台' }));

    await user.click(screen.getByRole('tab', { name: /题库管理/ }));

    expect(screen.getByText('83 题')).toBeInTheDocument();
    expect(screen.getByText('48 题')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'K1（14）' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'K5（18）' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'K7（16）' })).toBeInTheDocument();

    // 筛选期末专项导入题
    await user.selectOptions(screen.getByLabelText('按来源筛选'), 'IMPORTED');
    expect(screen.getByText('当前筛选共 48 道题')).toBeInTheDocument();
  });

  it('支持在教师后台新增题目并实时同步至生效总题数', async () => {
    const user = userEvent.setup();
    renderApp('/teacher-console');

    await user.type(screen.getByLabelText('访问口令'), '2026');
    await user.click(screen.getByRole('button', { name: '进入教师后台' }));
    await user.click(screen.getByRole('tab', { name: /题库管理/ }));

    await user.click(screen.getByRole('button', { name: '+ 新增题目' }));

    const textboxes = screen.getAllByRole('textbox');
    // index: 0=id, 1=stem, 2=optA, 3=optB, 4=optC, 5=optD, 6=correctAnswer, 7=explanation
    fireEvent.change(textboxes[1], { target: { value: '下列属于强电解质的是？' } });
    fireEvent.change(textboxes[2], { target: { value: 'NaCl' } });
    fireEvent.change(textboxes[3], { target: { value: 'CH3COOH' } });
    fireEvent.change(textboxes[4], { target: { value: 'NH3·H2O' } });
    fireEvent.change(textboxes[5], { target: { value: 'H2O' } });
    fireEvent.change(textboxes[7], {
      target: { value: 'NaCl 在水溶液中完全电离，属于强电解质。' },
    });

    await user.click(screen.getByRole('button', { name: '保存题目并同步至学生端' }));

    expect(await screen.findByText('84 题')).toBeInTheDocument();
    expect(screen.getByText('下列属于强电解质的是？')).toBeInTheDocument();
  });
});
