import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../../test/renderApp';

describe('教师后台题库管理功能 (LIZ-MVP-026)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  it('解锁教师后台后可切换至题库管理，查看 86 道已分类题库（含 51 道专项导入题与 5 道原卷带图题）', async () => {
    const user = userEvent.setup();
    renderApp('/teacher-console');

    await user.type(screen.getByLabelText('访问口令'), '2026');
    await user.click(screen.getByRole('button', { name: '进入教师后台' }));

    await user.click(screen.getByRole('tab', { name: /题库管理/ }));

    expect(screen.getByText('86 题')).toBeInTheDocument();
    expect(screen.getByText('51 题')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'K1（16）' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'K5（18）' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'K7（16）' })).toBeInTheDocument();

    // 筛选期末专项导入题
    await user.selectOptions(screen.getByLabelText('按来源筛选'), 'IMPORTED');
    expect(screen.getByText('当前筛选共 51 道题')).toBeInTheDocument();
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

    expect(await screen.findByText('87 题')).toBeInTheDocument();
    expect(screen.getByText('下列属于强电解质的是？')).toBeInTheDocument();
  });

  it('题库管理完整还原 5 道原卷带图题（含选项行内图）与 2 道原卷表格题，并支持跨表格/选项搜索', async () => {
    const user = userEvent.setup();
    renderApp('/teacher-console');

    await user.type(screen.getByLabelText('访问口令'), '2026');
    await user.click(screen.getByRole('button', { name: '进入教师后台' }));
    await user.click(screen.getByRole('tab', { name: /题库管理/ }));

    const imgs = document.querySelectorAll('img[src^="/images/questions/"]');
    expect(imgs.length).toBe(6);
    expect(screen.getAllByText(/🖼️ 带图/).length).toBe(5);
    expect(screen.getAllByText('📊 含表格').length).toBe(2);
    expect(document.querySelectorAll('table').length).toBe(2);

    // 搜索表格单元格关键词
    const searchInput = screen.getByLabelText('搜索题库');
    await user.type(searchInput, '冰水混合物');
    expect(screen.getByText('当前筛选共 1 道题')).toBeInTheDocument();
    expect(screen.getByText('Q-IMP-16')).toBeInTheDocument();

    // 清空后搜索选项关键词定位第 86 题
    await user.click(screen.getByRole('button', { name: '清空搜索' }));
    await user.type(searchInput, '水合氯离子');
    expect(screen.getByText('当前筛选共 1 道题')).toBeInTheDocument();
    expect(screen.getByText('Q-IMP-51')).toBeInTheDocument();
  });

  it('编辑带图题（如 Q-IMP-17）时展示配图管理与学生端实时预览窗口，并支持实时调节与保存图片宽度', async () => {
    const user = userEvent.setup();
    renderApp('/teacher-console');

    await user.type(screen.getByLabelText('访问口令'), '2026');
    await user.click(screen.getByRole('button', { name: '进入教师后台' }));
    await user.click(screen.getByRole('tab', { name: /题库管理/ }));

    // 搜索定位 Q-IMP-17 并点击编辑
    const searchInput = screen.getByLabelText('搜索题库');
    await user.type(searchInput, 'Q-IMP-17');
    await user.click(screen.getByRole('button', { name: '编辑' }));

    // 验证编辑弹窗直接弹出，且配图管理与实时预览窗口均已呈现
    expect(screen.getByRole('dialog', { name: '编辑题目：Q-IMP-17' })).toBeInTheDocument();
    expect(screen.getByLabelText('题目配图管理')).toBeInTheDocument();
    const previewPane = screen.getByLabelText('学生端题目实时预览');
    expect(previewPane).toBeInTheDocument();
    expect(screen.getByLabelText('调节配图 1 宽度')).toBeInTheDocument();

    // 点击预设“大 480px”并验证实时预览窗口图片宽度同步更新
    await user.click(screen.getByRole('button', { name: '大 480px' }));
    const previewImg = previewPane.querySelector(
      'img[src="/images/questions/q-imp-17-conductivity-setup.png"]',
    ) as HTMLImageElement | null;
    expect(previewImg).toBeInTheDocument();
    expect(previewImg?.style.width).toBe('480px');

    // 保存后列表中依然保留调整后的宽度
    await user.click(screen.getByRole('button', { name: '保存题目并同步至学生端' }));
    expect(await screen.findByText(/已保存对「Q-IMP-17」的修改/)).toBeInTheDocument();
    const savedImg = document.querySelector(
      'article img[src="/images/questions/q-imp-17-conductivity-setup.png"]',
    ) as HTMLImageElement | null;
    expect(savedImg?.style.width).toBe('480px');
  });
});
