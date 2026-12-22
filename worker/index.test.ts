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

describe('Cloudflare Worker 静态资源托管与禁用云端 AI 代理 (LIZ-MVP-030c)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('GET /api/ai-status 与 POST /api/ai-chat 均返回 410 且不发起任何上游模型请求', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const env = createMockEnv();

    const statusRes = await worker.fetch(
      new Request('https://lixilab.cciccy.cfd/api/ai-status'),
      env,
    );
    expect(statusRes.status).toBe(410);
    expect(await statusRes.json()).toMatchObject({
      error: 'CLOUD_AI_DISABLED',
      configured: false,
      model: '',
    });

    const chatRes = await worker.fetch(
      new Request('https://lixilab.cciccy.cfd/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [{ role: 'user', content: '电解质怎么判断？' }] }),
      }),
      env,
    );
    expect(chatRes.status).toBe(410);
    expect(await chatRes.json()).toMatchObject({
      error: 'CLOUD_AI_DISABLED',
    });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('非 /api/* 路径委托给 ASSETS 静态资源处理器', async () => {
    const env = createMockEnv();
    const res = await worker.fetch(new Request('https://lixilab.cciccy.cfd/learn/k2'), env);
    expect(res.status).toBe(200);
    expect(await res.text()).toBe('<html>SPA</html>');
    expect(env.ASSETS.fetch).toHaveBeenCalledTimes(1);
  });
});
