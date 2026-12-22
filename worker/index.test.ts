import { afterEach, describe, expect, it, vi } from 'vitest';
import worker, { type WorkerEnv } from './index';

function createMockEnv(overrides: Partial<WorkerEnv> = {}): WorkerEnv {
  return {
    ASSETS: {
      fetch: vi.fn(async () => new Response('<html>SPA</html>', { status: 200 })),
    },
    ...overrides,
  };
}

describe('Cloudflare Worker AI 代理与静态资源托管 (LIZ-MVP-030)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('GET /api/ai-status 正确返回配置状态且绝不泄露 API Key', async () => {
    const unconfiguredEnv = createMockEnv();
    const res1 = await worker.fetch(
      new Request('https://lixilab.cciccy.cfd/api/ai-status'),
      unconfiguredEnv,
    );
    expect(res1.status).toBe(200);
    expect(await res1.json()).toEqual({ configured: false, model: '' });

    const configuredEnv = createMockEnv({
      AI_API_KEY: 'sk-secret-do-not-leak',
      AI_MODEL: 'deepseek-chat',
    });
    const res2 = await worker.fetch(
      new Request('https://lixilab.cciccy.cfd/api/ai-status'),
      configuredEnv,
    );
    const text2 = await res2.text();
    expect(res2.status).toBe(200);
    expect(text2).not.toContain('sk-secret-do-not-leak');
    expect(JSON.parse(text2)).toEqual({ configured: true, model: 'deepseek-chat' });
  });

  it('POST /api/ai-chat 在未配置 Secret 时返回 503，配置后转发上游并返回回答', async () => {
    const res503 = await worker.fetch(
      new Request('https://lixilab.cciccy.cfd/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [{ role: 'user', content: '电解质怎么判断？' }] }),
      }),
      createMockEnv(),
    );
    expect(res503.status).toBe(503);

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          choices: [{ message: { content: '电解质是在水溶液或熔融状态下能导电的化合物。' } }],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const env = createMockEnv({
      AI_API_KEY: 'sk-live-test',
      AI_BASE_URL: 'https://api.example.com/v1/',
      AI_MODEL: 'deepseek-chat',
    });

    const res200 = await worker.fetch(
      new Request('https://lixilab.cciccy.cfd/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [{ role: 'user', content: '电解质怎么判断？' }] }),
      }),
      env,
    );

    expect(res200.status).toBe(200);
    expect(await res200.json()).toEqual({
      reply: '电解质是在水溶液或熔融状态下能导电的化合物。',
      model: 'deepseek-chat',
    });
    expect(fetchSpy).toHaveBeenCalledWith(
      'https://api.example.com/v1/chat/completions',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          Authorization: 'Bearer sk-live-test',
        }),
      }),
    );
  });

  it('非 /api/* 路径委托给 ASSETS 静态资源处理器', async () => {
    const env = createMockEnv();
    const res = await worker.fetch(new Request('https://lixilab.cciccy.cfd/learn/k2'), env);
    expect(res.status).toBe(200);
    expect(await res.text()).toBe('<html>SPA</html>');
    expect(env.ASSETS.fetch).toHaveBeenCalledTimes(1);
  });
});
