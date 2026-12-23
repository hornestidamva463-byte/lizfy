import { afterEach, describe, expect, it, vi } from 'vitest';
import worker, { type KvNamespaceLike, type WorkerEnv } from './index';

function createMemoryKv(): KvNamespaceLike {
  const store = new Map<string, string>();
  return {
    get: async (key: string) => store.get(key) ?? null,
    put: async (key: string, value: string) => {
      store.set(key, value);
    },
    delete: async (key: string) => {
      store.delete(key);
    },
  };
}

function createMockEnv(overrides: Partial<WorkerEnv> = {}): WorkerEnv {
  return {
    ASSETS: {
      fetch: vi.fn(async () => new Response('<html>SPA</html>', { status: 200 })),
    },
    AI_CONFIG_KV: createMemoryKv(),
    AI_CONFIG_SECRET: 'test-encryption-secret-32-chars-minimum',
    ...overrides,
  };
}

describe('Worker 教师后台加密托管 API Key 与代理转发 (LIZ-MVP-031)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('保存 API Key 时 AES-256-GCM 加密写入 KV，绝不在任何接口或存储明文中回显', async () => {
    const kv = createMemoryKv();
    const env = createMockEnv({ AI_CONFIG_KV: kv });

    const saveRes = await worker.fetch(
      new Request('https://lixilab.cciccy.cfd/api/ai-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enabled: true,
          baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1]',
          model: 'deepseek-v4.1-flash-1017',
          apiKey: 'sk-super-secret-teacher-key',
        }),
      }),
      env,
    );

    expect(saveRes.status).toBe(200);
    const saveText = await saveRes.text();
    expect(saveText).not.toContain('sk-super-secret-teacher-key');
    expect(JSON.parse(saveText)).toMatchObject({
      ok: true,
      configured: true,
      enabled: true,
      hasApiKey: true,
      baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
      model: 'deepseek-v4.1-flash-1017',
    });

    // 验证 KV 里存的是密文而非明文
    const rawKvValue = await kv.get('teacher_ai_config_v1');
    expect(rawKvValue).toBeTruthy();
    expect(rawKvValue).not.toContain('sk-super-secret-teacher-key');

    // 验证 /api/ai-status 不泄露密钥
    const statusRes = await worker.fetch(
      new Request('https://lixilab.cciccy.cfd/api/ai-status'),
      env,
    );
    const statusText = await statusRes.text();
    expect(statusText).not.toContain('sk-super-secret-teacher-key');
    expect(JSON.parse(statusText)).toMatchObject({
      storageAvailable: true,
      configured: true,
      hasApiKey: true,
      baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
      model: 'deepseek-v4.1-flash-1017',
    });

    // 留空 apiKey 更新模型名称时，保留已加密密钥
    const updateRes = await worker.fetch(
      new Request('https://lixilab.cciccy.cfd/api/ai-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enabled: true,
          baseUrl: 'https://api.deepseek.com/v1',
          model: 'deepseek-chat',
          apiKey: '',
        }),
      }),
      env,
    );
    expect(updateRes.status).toBe(200);
    expect(await updateRes.json()).toMatchObject({
      configured: true,
      hasApiKey: true,
      baseUrl: 'https://api.deepseek.com/v1',
      model: 'deepseek-chat',
    });

    // 学生端调用 /api/ai-chat 时服务端解密转发，响应不含密钥
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          choices: [{ message: { content: '电解质是在水溶液或熔融状态下能导电的化合物。' } }],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const chatRes = await worker.fetch(
      new Request('https://lixilab.cciccy.cfd/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [{ role: 'user', content: '什么是电解质？' }] }),
      }),
      env,
    );
    const chatText = await chatRes.text();
    expect(chatRes.status).toBe(200);
    expect(chatText).not.toContain('sk-super-secret-teacher-key');
    expect(JSON.parse(chatText)).toEqual({
      reply: '电解质是在水溶液或熔融状态下能导电的化合物。',
      model: 'deepseek-chat',
    });
    expect(fetchSpy).toHaveBeenCalledWith(
      'https://api.deepseek.com/v1/chat/completions',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          Authorization: 'Bearer sk-super-secret-teacher-key',
        }),
      }),
    );

    // 清除配置后立即恢复未配置状态
    const delRes = await worker.fetch(
      new Request('https://lixilab.cciccy.cfd/api/ai-config', { method: 'DELETE' }),
      env,
    );
    expect(delRes.status).toBe(200);
    const chatAfterDel = await worker.fetch(
      new Request('https://lixilab.cciccy.cfd/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [{ role: 'user', content: '什么是电解质？' }] }),
      }),
      env,
    );
    expect(chatAfterDel.status).toBe(503);
  });

  it('未绑定 KV 或密钥时返回 storageAvailable: false 且拒绝保存', async () => {
    const env = createMockEnv({ AI_CONFIG_KV: undefined, AI_CONFIG_SECRET: undefined });
    const statusRes = await worker.fetch(
      new Request('https://lixilab.cciccy.cfd/api/ai-status'),
      env,
    );
    expect(await statusRes.json()).toMatchObject({
      storageAvailable: false,
      configured: false,
    });

    const saveRes = await worker.fetch(
      new Request('https://lixilab.cciccy.cfd/api/ai-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enabled: true,
          baseUrl: 'https://api.deepseek.com/v1',
          model: 'deepseek-chat',
          apiKey: 'sk-test',
        }),
      }),
      env,
    );
    expect(saveRes.status).toBe(503);
  });
});
