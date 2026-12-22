import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AiAssistantSettings } from './AiAssistantSettings';

describe('教师后台 AI 助教设置仅支持手动接入外部大模型 (LIZ-MVP-030c)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('不请求 Cloudflare 云端代理状态，默认离线引擎，且保存外部模型配置后立即切换状态徽标', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const user = userEvent.setup();

    render(<AiAssistantSettings />);

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(screen.getByText('当前模式：内置离线知识库引擎')).toBeInTheDocument();
    expect(screen.queryByText(/Cloudflare 服务端云端代理/)).not.toBeInTheDocument();

    await user.click(screen.getByRole('checkbox'));
    await user.type(screen.getByLabelText(/API Key/), 'sk-manual-key');
    const modelInput = screen.getByLabelText('模型名称');
    await user.clear(modelInput);
    await user.type(modelInput, 'deepseek-v4.1-flash-1017');
    await user.click(screen.getByRole('button', { name: '保存 AI 配置' }));

    expect(screen.getByText('外部大模型已启用 · deepseek-v4.1-flash-1017')).toBeInTheDocument();
    expect(
      screen.getByText(/已保存 AI 助教外部模型配置（deepseek-v4\.1-flash-1017）/),
    ).toBeInTheDocument();
  });
});
