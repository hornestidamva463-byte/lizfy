import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../../test/renderApp';

describe('顶部栏帮助入口', () => {
  it('点击帮助按钮打开面板并把焦点移到关闭按钮，按 Esc 关闭后焦点回到帮助按钮', async () => {
    const user = userEvent.setup();
    renderApp('/');

    const helpButton = screen.getByRole('button', { name: '帮助' });
    expect(helpButton).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('dialog', { name: '使用帮助' })).not.toBeInTheDocument();

    await user.click(helpButton);

    expect(helpButton).toHaveAttribute('aria-expanded', 'true');
    const dialog = screen.getByRole('dialog', { name: '使用帮助' });
    expect(dialog).toBeInTheDocument();
    const closeButton = within(dialog).getByRole('button', { name: '关闭' });
    expect(closeButton).toHaveFocus();

    await user.keyboard('{Escape}');

    expect(screen.queryByRole('dialog', { name: '使用帮助' })).not.toBeInTheDocument();
    expect(helpButton).toHaveAttribute('aria-expanded', 'false');
    expect(helpButton).toHaveFocus();
  });

  it('点击关闭按钮可关闭面板并恢复焦点', async () => {
    const user = userEvent.setup();
    renderApp('/');

    const helpButton = screen.getByRole('button', { name: '帮助' });
    await user.click(helpButton);

    const dialog = screen.getByRole('dialog', { name: '使用帮助' });
    await user.click(within(dialog).getByRole('button', { name: '关闭' }));

    expect(screen.queryByRole('dialog', { name: '使用帮助' })).not.toBeInTheDocument();
    expect(helpButton).toHaveFocus();
  });

  it('帮助面板说明系统核心学习模块与本地存储特性', async () => {
    const user = userEvent.setup();
    renderApp('/');

    await user.click(screen.getByRole('button', { name: '帮助' }));
    const dialog = screen.getByRole('dialog', { name: '使用帮助' });
    expect(dialog).toHaveTextContent('高中化学《离子反应》桌面端互动学习系统');
    expect(dialog).toHaveTextContent('所有学习记录均保存在本机浏览器');
  });
});

describe('学生端字体大小调节按钮', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.style.removeProperty('--font-scale');
    delete document.documentElement.dataset.fontScale;
  });

  it('支持增大、减小、恢复默认 100%，并持久化至 localStorage', async () => {
    const user = userEvent.setup();
    renderApp('/');

    const decrease = screen.getByRole('button', { name: '减小字号' });
    const increase = screen.getByRole('button', { name: '增大字号' });

    expect(screen.getByText('100%')).toBeInTheDocument();
    expect(document.documentElement.style.getPropertyValue('--font-scale')).toBe('1');

    // 增大到 112%
    await user.click(increase);
    expect(screen.getByText('112%')).toBeInTheDocument();
    expect(document.documentElement.style.getPropertyValue('--font-scale')).toBe('1.125');
    expect(window.localStorage.getItem('lizfy_font_scale_v1')).toBe('large');

    // 增大到最大 125%，再次增大按钮禁用
    await user.click(increase);
    expect(screen.getByText('125%')).toBeInTheDocument();
    expect(increase).toBeDisabled();

    // 点击百分比恢复默认 100%
    await user.click(screen.getByText('125%'));
    expect(screen.getByText('100%')).toBeInTheDocument();
    expect(document.documentElement.style.getPropertyValue('--font-scale')).toBe('1');

    // 减小到最小 90%，减小按钮禁用
    await user.click(decrease);
    expect(screen.getByText('90%')).toBeInTheDocument();
    expect(decrease).toBeDisabled();
    expect(window.localStorage.getItem('lizfy_font_scale_v1')).toBe('small');
  });
});
