interface AssetFetcher {
  fetch(input: Request | string): Promise<Response>;
}

export interface KvNamespaceLike {
  get(key: string): Promise<string | null>;
  put(key: string, value: string): Promise<void>;
  delete(key: string): Promise<void>;
}

export interface WorkerEnv {
  ASSETS: AssetFetcher;
  AI_CONFIG_KV?: KvNamespaceLike;
  AI_CONFIG_SECRET?: string;
}

interface StoredAiConfig {
  enabled: boolean;
  baseUrl: string;
  model: string;
  apiKeyEncrypted: string;
  updatedAt: string;
}

interface ChatMessageInput {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

const KV_KEY = 'teacher_ai_config_v1';
const MAX_MESSAGES = 16;
const MAX_CONTENT_LENGTH = 8000;

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

function sanitizeBaseUrl(raw: string): string {
  return raw
    .trim()
    .replace(/[\]\s"'`]+$/g, '')
    .replace(/\/chat\/completions\/?$/i, '')
    .replace(/\/+$/, '');
}

function isValidHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function deriveAesKey(secret: string): Promise<CryptoKey> {
  const secretBytes = new TextEncoder().encode(secret);
  const hash = await crypto.subtle.digest('SHA-256', secretBytes);
  return crypto.subtle.importKey('raw', hash, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
}

async function encryptApiKey(plainText: string, secret: string): Promise<string> {
  const key = await deriveAesKey(secret);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = new TextEncoder().encode(plainText);
  const cipherBuffer = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, data);
  const cipherBytes = new Uint8Array(cipherBuffer);
  const combined = new Uint8Array(iv.length + cipherBytes.length);
  combined.set(iv, 0);
  combined.set(cipherBytes, iv.length);
  return bytesToBase64(combined);
}

async function decryptApiKey(encoded: string, secret: string): Promise<string> {
  const combined = base64ToBytes(encoded);
  if (combined.length <= 12) {
    throw new Error('INVALID_CIPHERTEXT');
  }
  const iv = combined.slice(0, 12);
  const cipherBytes = combined.slice(12);
  const key = await deriveAesKey(secret);
  const plainBuffer = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, cipherBytes);
  return new TextDecoder().decode(plainBuffer);
}

async function readStoredConfig(env: WorkerEnv): Promise<StoredAiConfig | null> {
  if (!env.AI_CONFIG_KV) return null;
  const raw = await env.AI_CONFIG_KV.get(KV_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<StoredAiConfig>;
    if (
      typeof parsed.baseUrl === 'string' &&
      typeof parsed.model === 'string' &&
      typeof parsed.apiKeyEncrypted === 'string'
    ) {
      return {
        enabled: Boolean(parsed.enabled),
        baseUrl: sanitizeBaseUrl(parsed.baseUrl),
        model: parsed.model.trim(),
        apiKeyEncrypted: parsed.apiKeyEncrypted,
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
      };
    }
    return null;
  } catch {
    return null;
  }
}

function isValidMessage(value: unknown): value is ChatMessageInput {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  const role = candidate.role;
  const content = candidate.content;
  return (
    (role === 'system' || role === 'user' || role === 'assistant') &&
    typeof content === 'string' &&
    content.trim().length > 0 &&
    content.length <= MAX_CONTENT_LENGTH
  );
}

async function handleAiStatus(env: WorkerEnv): Promise<Response> {
  const storageAvailable = Boolean(env.AI_CONFIG_KV && env.AI_CONFIG_SECRET?.trim());
  const stored = await readStoredConfig(env);
  const hasApiKey = Boolean(stored?.apiKeyEncrypted);
  const configured = Boolean(
    storageAvailable && stored?.enabled && hasApiKey && stored?.baseUrl && stored?.model,
  );
  return jsonResponse({
    storageAvailable,
    configured,
    enabled: Boolean(stored?.enabled),
    hasApiKey,
    baseUrl: stored?.baseUrl ?? '',
    model: stored?.model ?? '',
    updatedAt: stored?.updatedAt ?? '',
  });
}

async function handleSaveAiConfig(request: Request, env: WorkerEnv): Promise<Response> {
  const secret = env.AI_CONFIG_SECRET?.trim();
  if (!env.AI_CONFIG_KV || !secret) {
    return jsonResponse(
      {
        error: 'STORAGE_NOT_CONFIGURED',
        message: '服务端尚未绑定 AI_CONFIG_KV 或 AI_CONFIG_SECRET，暂时无法加密托管 API Key。',
      },
      503,
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'INVALID_JSON', message: '请求体必须为合法 JSON。' }, 400);
  }

  const input = body as {
    enabled?: unknown;
    baseUrl?: unknown;
    model?: unknown;
    apiKey?: unknown;
  };

  const enabled = Boolean(input.enabled);
  const baseUrl = sanitizeBaseUrl(typeof input.baseUrl === 'string' ? input.baseUrl : '');
  const model = (typeof input.model === 'string' ? input.model : '').trim();
  const newApiKey = (typeof input.apiKey === 'string' ? input.apiKey : '').trim();

  if (!baseUrl || !isValidHttpUrl(baseUrl)) {
    return jsonResponse(
      { error: 'INVALID_BASE_URL', message: 'API Base URL 格式不正确，请以 https:// 开头。' },
      400,
    );
  }

  if (!model) {
    return jsonResponse({ error: 'MODEL_REQUIRED', message: '请填写模型名称。' }, 400);
  }

  const existing = await readStoredConfig(env);
  let apiKeyEncrypted = existing?.apiKeyEncrypted ?? '';

  if (newApiKey) {
    apiKeyEncrypted = await encryptApiKey(newApiKey, secret);
  } else if (enabled && !apiKeyEncrypted) {
    return jsonResponse(
      { error: 'API_KEY_REQUIRED', message: '首次启用外部大模型时，请先粘贴 API Key。' },
      400,
    );
  }

  const record: StoredAiConfig = {
    enabled,
    baseUrl,
    model,
    apiKeyEncrypted,
    updatedAt: new Date().toISOString(),
  };

  await env.AI_CONFIG_KV.put(KV_KEY, JSON.stringify(record));

  const hasApiKey = Boolean(record.apiKeyEncrypted);
  return jsonResponse({
    ok: true,
    storageAvailable: true,
    configured: Boolean(record.enabled && hasApiKey),
    enabled: record.enabled,
    hasApiKey,
    baseUrl: record.baseUrl,
    model: record.model,
    updatedAt: record.updatedAt,
  });
}

async function handleDeleteAiConfig(env: WorkerEnv): Promise<Response> {
  if (!env.AI_CONFIG_KV) {
    return jsonResponse({ error: 'STORAGE_NOT_CONFIGURED' }, 503);
  }
  await env.AI_CONFIG_KV.delete(KV_KEY);
  return jsonResponse({
    ok: true,
    storageAvailable: Boolean(env.AI_CONFIG_SECRET?.trim()),
    configured: false,
    enabled: false,
    hasApiKey: false,
    baseUrl: '',
    model: '',
    updatedAt: '',
  });
}

async function handleAiChat(request: Request, env: WorkerEnv): Promise<Response> {
  const secret = env.AI_CONFIG_SECRET?.trim();
  const stored = await readStoredConfig(env);

  if (!secret || !stored || !stored.enabled || !stored.apiKeyEncrypted) {
    return jsonResponse(
      {
        error: 'AI_NOT_CONFIGURED',
        message: '教师尚未在后台保存并启用外部大模型配置。',
      },
      503,
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'INVALID_JSON', message: '请求体必须为合法 JSON。' }, 400);
  }

  const rawMessages = (body as { messages?: unknown })?.messages;
  if (
    !Array.isArray(rawMessages) ||
    rawMessages.length === 0 ||
    rawMessages.length > MAX_MESSAGES
  ) {
    return jsonResponse(
      { error: 'INVALID_MESSAGES', message: 'messages 必须为 1–16 条非空对话数组。' },
      400,
    );
  }

  if (!rawMessages.every(isValidMessage)) {
    return jsonResponse(
      { error: 'INVALID_MESSAGE_ITEM', message: '消息格式或长度不符合要求。' },
      400,
    );
  }

  let apiKey: string;
  try {
    apiKey = await decryptApiKey(stored.apiKeyEncrypted, secret);
  } catch {
    return jsonResponse(
      { error: 'DECRYPT_FAILED', message: '服务端密钥解密失败，请在教师后台重新粘贴 API Key。' },
      500,
    );
  }

  try {
    const upstream = await fetch(`${stored.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: stored.model,
        temperature: 0.4,
        messages: rawMessages,
      }),
    });

    if (!upstream.ok) {
      return jsonResponse(
        { error: 'UPSTREAM_ERROR', status: upstream.status, message: '上游模型服务暂时不可用。' },
        502,
      );
    }

    const data = (await upstream.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const reply = data.choices?.[0]?.message?.content?.trim();
    if (!reply) {
      return jsonResponse({ error: 'EMPTY_REPLY', message: '上游模型未返回有效回答。' }, 502);
    }

    return jsonResponse({ reply, model: stored.model });
  } catch {
    return jsonResponse({ error: 'UPSTREAM_FETCH_FAILED', message: '连接上游模型服务失败。' }, 502);
  }
}

const worker = {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/api/ai-status') {
      if (request.method !== 'GET') {
        return jsonResponse({ error: 'METHOD_NOT_ALLOWED' }, 405);
      }
      return handleAiStatus(env);
    }

    if (url.pathname === '/api/ai-config') {
      if (request.method === 'POST') {
        return handleSaveAiConfig(request, env);
      }
      if (request.method === 'DELETE') {
        return handleDeleteAiConfig(env);
      }
      return jsonResponse({ error: 'METHOD_NOT_ALLOWED' }, 405);
    }

    if (url.pathname === '/api/ai-chat') {
      if (request.method !== 'POST') {
        return jsonResponse({ error: 'METHOD_NOT_ALLOWED' }, 405);
      }
      return handleAiChat(request, env);
    }

    return env.ASSETS.fetch(request);
  },
};

export default worker;
