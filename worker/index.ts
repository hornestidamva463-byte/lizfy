interface AssetFetcher {
  fetch(input: Request | string): Promise<Response>;
}

export interface WorkerEnv {
  ASSETS: AssetFetcher;
  AI_API_KEY?: string;
  AI_BASE_URL?: string;
  AI_MODEL?: string;
}

interface ChatMessageInput {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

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

async function handleAiChat(request: Request, env: WorkerEnv): Promise<Response> {
  const apiKey = env.AI_API_KEY?.trim();
  const baseUrl = (env.AI_BASE_URL?.trim() || 'https://api.openai.com/v1').replace(/\/$/, '');
  const model = env.AI_MODEL?.trim() || 'gpt-4o-mini';

  if (!apiKey) {
    return jsonResponse(
      { error: 'AI_NOT_CONFIGURED', message: '服务端尚未配置 AI_API_KEY Secret。' },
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

  try {
    const upstream = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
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

    return jsonResponse({ reply, model });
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
      const configured = Boolean(env.AI_API_KEY?.trim());
      const model = configured ? env.AI_MODEL?.trim() || 'gpt-4o-mini' : '';
      return jsonResponse({ configured, model });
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
