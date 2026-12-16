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

  it('帮助面板说明当前版本为页面框架', async () => {
    const user = userEvent.setup();
    renderApp('/');

    await user.click(screen.getByRole('button', { name: '帮助' }));
    const dialog = screen.getByRole('dialog', { name: '使用帮助' });
    expect(dialog).toHaveTextContent('当前版本为 lizfy 桌面端页面框架');
    expect(dialog).toHaveTextContent('具体学习功能将在后续阶段实现');
  });
});
