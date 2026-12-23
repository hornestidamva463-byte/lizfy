import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AiAssistantSettings } from './AiAssistantSettings';

describe('教师后台 AI 助教 URL 模板与服务端加密托管 API Key (LIZ-MVP-031)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('支持快捷选择平台 URL 模板，移除显示按钮，保存后清空输入框且不写入 localStorage', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            storageAvailable: true,
            configured: false,
            enabled: false,
            hasApiKey: false,
            baseUrl: '',
            model: '',
            updatedAt: '',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            ok: true,
            storageAvailable: true,
            configured: true,
            enabled: true,
            hasApiKey: true,
            baseUrl: 'https://ark.cn-beijing.volces.com/api/v3',
            model: 'doubao-1-5-pro-32k-250115',
            updatedAt: '2026-12-23T06:00:00.000Z',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      );

    const user = userEvent.setup();
    render(<AiAssistantSettings />);

    // 彻底移除「显示」按钮
    expect(screen.queryByRole('button', { name: '显示' })).not.toBeInTheDocument();

    // 点击「豆包（火山方舟）」模板自动填充 URL
    await user.click(screen.getByRole('button', { name: '豆包（火山方舟）' }));
    const baseUrlInput = screen.getByLabelText(/API Base URL/) as HTMLInputElement;
    expect(baseUrlInput.value).toBe('https://ark.cn-beijing.volces.com/api/v3');

    // 勾选启用、输入 API Key 与模型名称并保存
    await user.click(screen.getByRole('checkbox'));
    const apiKeyInput = screen.getByLabelText(/API Key/) as HTMLInputElement;
    await user.type(apiKeyInput, 'sk-never-show-again');
    await user.type(screen.getByLabelText('模型名称'), 'doubao-1-5-pro-32k-250115');
    await user.click(screen.getByRole('button', { name: '保存 AI 配置' }));

    // 保存后输入框立刻清空，localStorage 不保留任何密钥
    expect(
      await screen.findByText(/🔒 外部大模型已加密托管 · doubao-1-5-pro-32k-250115/),
    ).toBeInTheDocument();
    expect(apiKeyInput.value).toBe('');
    expect(window.localStorage.getItem('lizfy_ai_config_v1')).toBeNull();
    expect(screen.getByText(/服务端已加密托管 API Key/)).toBeInTheDocument();

    // 确认 POST /api/ai-config 发送了正确参数
    expect(fetchSpy).toHaveBeenCalledWith(
      '/api/ai-config',
      expect.objectContaining({
        method: 'POST',
      }),
    );
  });
});
