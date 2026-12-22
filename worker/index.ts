interface AssetFetcher {
  fetch(input: Request | string): Promise<Response>;
}

export interface WorkerEnv {
  ASSETS: AssetFetcher;
}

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

const worker = {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/api/ai-status' || url.pathname === '/api/ai-chat') {
      return jsonResponse(
        {
          error: 'CLOUD_AI_DISABLED',
          configured: false,
          model: '',
          message:
            '已关闭 Cloudflare 服务端 AI 代理，请在教师后台「AI 助教设置」中自行接入外部大模型。',
        },
        410,
      );
    }

    return env.ASSETS.fetch(request);
  },
};

export default worker;
