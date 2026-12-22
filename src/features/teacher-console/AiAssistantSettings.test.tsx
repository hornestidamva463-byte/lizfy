import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AiAssistantSettings } from './AiAssistantSettings';

describe('教师后台 AI 助教设置云端代理状态展示 (LIZ-MVP-030b)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('当 /api/ai-status 返回已配置时，展示 Cloudflare 云端代理模型名称与加密托管说明', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ configured: true, model: 'deepseek-v4.1-flash-1017' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    render(<AiAssistantSettings />);

    expect(
      await screen.findByText(/☁️ 云端代理已启用 · deepseek-v4\.1-flash-1017/),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Cloudflare 服务端云端代理已生效 · 当前模型：deepseek-v4\.1-flash-1017/),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: '清除本机覆盖（恢复云端代理）' }),
    ).toBeInTheDocument();
  });
});
